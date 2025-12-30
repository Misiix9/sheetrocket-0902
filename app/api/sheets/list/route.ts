import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { googleSheetsService } from '@/lib/google-sheets';
import { AppError, createSuccessResponse } from '@/lib/errors';
import { handleApiError, createApiResponse } from '@/lib/api-handler';
import { logError } from '@/lib/logging';

export async function GET() {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      throw new AppError('UNAUTHORIZED', 'You must be logged in', 401);
    }

    const sheets = await googleSheetsService.listUserSheets(session.user.id);

    return createApiResponse(createSuccessResponse({ sheets }));
  } catch (error) {
    if (error instanceof AppError && error.code === 'GOOGLE_AUTH_ERROR') {
      return createApiResponse(
        {
          success: false,
          error: {
            code: 'GOOGLE_AUTH_ERROR',
            message: 'Google account not connected',
          },
        },
        401
      );
    }

    logError(error);
    return handleApiError(error);
  }
}
