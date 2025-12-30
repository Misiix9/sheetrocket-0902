import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { hashPassword, generateToken, generateTokenExpiry } from '@/lib/auth-utils';
import { sendVerificationEmail } from '@/lib/email';
import { signupSchema, ValidationError, validateInput } from '@/lib/validation';
import { AppError, createErrorResponse, createSuccessResponse } from '@/lib/errors';
import { handleApiError, createApiResponse } from '@/lib/api-handler';
import { logError } from '@/lib/logging';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validatedData = validateInput(signupSchema, body);

    const existingUser = await prisma.user.findUnique({
      where: { email: validatedData.email },
    });

    if (existingUser) {
      throw new AppError(
        'DUPLICATE_EMAIL',
        'A user with this email address already exists',
        409
      );
    }

    let username = validatedData.username;
    if (!username) {
      const baseUsername = validatedData.email
        .split('@')[0]
        .toLowerCase()
        .replace(/[^a-z0-9_-]/g, '');
      username = baseUsername;
      let counter = 1;

      while (await prisma.user.findUnique({ where: { username } })) {
        username = `${baseUsername}${counter}`;
        counter++;
      }
    } else {
      const existingUsername = await prisma.user.findUnique({
        where: { username },
      });

      if (existingUsername) {
        throw new AppError(
          'CONFLICT',
          'Username is already taken. Please choose a different username.',
          409
        );
      }
    }

    const hashedPassword = await hashPassword(validatedData.password);

    const user = await prisma.user.create({
      data: {
        name: validatedData.name,
        username,
        email: validatedData.email,
        password: hashedPassword,
        tier: 'free',
      },
    });

    const token = generateToken();
    await prisma.verificationToken.create({
      data: {
        identifier: validatedData.email,
        token,
        expires: generateTokenExpiry(24),
        userId: user.id,
      },
    });

    await sendVerificationEmail(validatedData.email, token);

    return NextResponse.json(
      createSuccessResponse({
        message: 'User created successfully. Please check your email to verify your account.',
        userId: user.id,
      }),
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof ValidationError) {
      return createApiResponse(
        createErrorResponse('VALIDATION_ERROR', error.message, error.errors),
        400
      );
    }

    logError(error);
    return handleApiError(error);
  }
}
