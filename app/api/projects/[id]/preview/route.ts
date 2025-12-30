import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { projectService } from '@/lib/services/project.service';
import { googleSheetsService } from '@/lib/google-sheets';
import { renderTemplateWithData } from '@/lib/services/template.service';
import { SheetConnectionType } from '@prisma/client';
import { TemplateCustomization } from '@/types/template';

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
    const project = await projectService.getProjectById(id, session.user.id);

    let sheetData;
    if (project.sheetConnectionType === SheetConnectionType.PUBLIC) {
      sheetData = await googleSheetsService.getPublicSheetData(
        project.sheetId,
        project.sheetRange || 'A1:ZZ'
      );
    } else {
      sheetData = await googleSheetsService.getSheetData(
        session.user.id,
        project.sheetId,
        project.sheetRange || 'A1:ZZ'
      );
    }

    const html = await renderTemplateWithData(
      project.templateId,
      sheetData.rows,
      project.customization as unknown as TemplateCustomization,
      project.advancedCode || undefined
    );

    return new NextResponse(html, {
      headers: {
        'Content-Type': 'text/html',
      },
    });
  } catch (error) {
    console.error('Preview error:', error);
    return new NextResponse('Error generating preview', { status: 500 });
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return new NextResponse('Unauthorized', { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();
    const { templateId, customization, advancedCode } = body;

    const project = await projectService.getProjectById(id, session.user.id);

    let sheetData;
    if (project.sheetConnectionType === SheetConnectionType.PUBLIC) {
      sheetData = await googleSheetsService.getPublicSheetData(
        project.sheetId,
        project.sheetRange || 'A1:ZZ'
      );
    } else {
      sheetData = await googleSheetsService.getSheetData(
        session.user.id,
        project.sheetId,
        project.sheetRange || 'A1:ZZ'
      );
    }

    const html = await renderTemplateWithData(
      templateId || project.templateId,
      sheetData.rows,
      customization || (project.customization as unknown as TemplateCustomization),
      advancedCode !== undefined ? advancedCode : (project.advancedCode || undefined)
    );

    return new NextResponse(html, {
      headers: {
        'Content-Type': 'text/html',
      },
    });
  } catch (error) {
    console.error('Preview error:', error);
    return new NextResponse('Error generating preview', { status: 500 });
  }
}
