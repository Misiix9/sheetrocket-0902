import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { getTemplateHtml } from '@/lib/services/template.service';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return new NextResponse('Unauthorized', { status: 401 });
    }

    const { id } = await params;
    const html = await getTemplateHtml(id);

    return NextResponse.json({ html });
  } catch (error) {
    console.error('Template fetch error:', error);
    return new NextResponse('Template not found', { status: 404 });
  }
}
