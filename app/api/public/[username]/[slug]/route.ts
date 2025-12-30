import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { googleSheetsService } from '@/lib/google-sheets';
import { projectService } from '@/lib/services/project.service';
import { ProjectStatus, SheetConnectionType } from '@prisma/client';

export async function GET(
  _request: NextRequest,
  { params }: { params: { username: string; slug: string } }
) {
  try {
    const { username, slug } = params;

    const user = await prisma.user.findUnique({
      where: { username },
    });

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'USER_NOT_FOUND',
            message: 'User not found',
          },
        },
        { 
          status: 404,
          headers: {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type',
          },
        }
      );
    }

    const project = await prisma.project.findUnique({
      where: {
        userId_slug: {
          userId: user.id,
          slug: slug,
        },
      },
    });

    if (!project) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'PROJECT_NOT_FOUND',
            message: 'Project not found',
          },
        },
        { 
          status: 404,
          headers: {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type',
          },
        }
      );
    }

    if (project.status !== ProjectStatus.ACTIVE) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'PROJECT_INACTIVE',
            message: 'This project is not currently active',
          },
        },
        { 
          status: 403,
          headers: {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type',
          },
        }
      );
    }

    let sheetData;
    try {
      if (project.sheetConnectionType === SheetConnectionType.PUBLIC) {
        sheetData = await googleSheetsService.getPublicSheetData(
          project.sheetId,
          project.sheetRange || 'A1:ZZ'
        );
      } else {
        sheetData = await googleSheetsService.getSheetData(
          user.id,
          project.sheetId,
          project.sheetRange || 'A1:ZZ'
        );
      }
    } catch (error: unknown) {
      console.error('Error fetching sheet data:', error);
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'SHEET_FETCH_ERROR',
            message: 'Failed to fetch sheet data',
            details: error instanceof Error ? error.message : 'Unknown error',
          },
        },
        { 
          status: 500,
          headers: {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type',
          },
        }
      );
    }

    await projectService.incrementApiCalls(project.id);

    return NextResponse.json(
      {
        success: true,
        data: sheetData.rows,
        metadata: {
          lastUpdated: new Date().toISOString(),
          recordCount: sheetData.rows.length,
          columns: sheetData.headers,
        },
      },
      {
        status: 200,
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'GET, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type',
          'Cache-Control': 'public, s-maxage=0, stale-while-revalidate=60',
        },
      }
    );
  } catch (error: unknown) {
    console.error('Public API error:', error);
    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'An unexpected error occurred',
        },
      },
      { 
        status: 500,
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'GET, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type',
        },
      }
    );
  }
}

export async function OPTIONS() {
  return NextResponse.json(
    {},
    {
      status: 200,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
      },
    }
  );
}
