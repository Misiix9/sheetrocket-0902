import { NextRequest } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { googleSheetsService } from '@/lib/google-sheets';
import { AppError } from '@/lib/errors';
import { handleApiError } from '@/lib/api-handler';
import { logError } from '@/lib/logging';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      throw new AppError('UNAUTHORIZED', 'You must be logged in', 401);
    }

    const body = await request.json();
    const { url } = body;

    if (!url || typeof url !== 'string') {
      throw new AppError('INVALID_REQUEST', 'Sheet URL is required', 400);
    }

    const spreadsheetId = googleSheetsService.parseSheetUrl(url);

    if (!spreadsheetId) {
      throw new AppError(
        'INVALID_REQUEST',
        'Invalid Google Sheets URL. Please provide a valid Google Sheets link.',
        400
      );
    }

    const data = await googleSheetsService.getPublicSheetData(spreadsheetId);

    return NextResponse.json({
      success: true,
      data: {
        valid: true,
        spreadsheetId,
        preview: {
          headers: data.headers,
          rowCount: data.rows.length,
          sampleRows: data.rows.slice(0, 5),
        },
      },
    });
  } catch (error) {
    logError(error);
    return handleApiError(error);
  }
}
