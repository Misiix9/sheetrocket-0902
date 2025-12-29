import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { googleSheetsService } from '@/lib/google-sheets';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const sheets = await googleSheetsService.listUserSheets(session.user.id);

    return NextResponse.json({ sheets });
  } catch (error: any) {
    console.error('List sheets error:', error);
    
    if (error.message === 'Google account not connected') {
      return NextResponse.json(
        { error: 'Google account not connected', needsAuth: true },
        { status: 401 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to fetch sheets' },
      { status: 500 }
    );
  }
}
