import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { googleSheetsService } from '@/lib/google-sheets';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { url } = body;

    if (!url) {
      return NextResponse.json(
        { error: 'Sheet URL is required' },
        { status: 400 }
      );
    }

    const spreadsheetId = googleSheetsService.parseSheetUrl(url);

    if (!spreadsheetId) {
      return NextResponse.json(
        { error: 'Invalid Google Sheets URL' },
        { status: 400 }
      );
    }

    const data = await googleSheetsService.getPublicSheetData(spreadsheetId);

    return NextResponse.json({
      valid: true,
      spreadsheetId,
      preview: {
        headers: data.headers,
        rowCount: data.rows.length,
        sampleRows: data.rows.slice(0, 5),
      },
    });
  } catch (error: any) {
    console.error('Validate sheet error:', error);

    if (error.message === 'Sheet is not publicly accessible') {
      return NextResponse.json(
        { error: 'Sheet is not publicly accessible', valid: false },
        { status: 403 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to validate sheet', valid: false },
      { status: 500 }
    );
  }
}
