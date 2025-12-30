import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { googleSheetsService } from '@/lib/google-sheets';
import { AppError } from '@/lib/errors';
import { handleApiError } from '@/lib/api-handler';
import { logError } from '@/lib/logging';

export async function GET() {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      throw new AppError('UNAUTHORIZED', 'You must be logged in', 401);
    }

    const authUrl = googleSheetsService.getAuthUrl(session.user.id);

    return NextResponse.json({
      success: true,
      data: { url: authUrl },
    });
  } catch (error) {
    logError(error);
    return handleApiError(error);
  }
}
