import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { googleSheetsService } from '@/lib/google-sheets';
import { projectService } from '@/lib/services/project.service';
import { rateLimiter } from '@/lib/rate-limit';
import { ProjectStatus, SheetConnectionType } from '@prisma/client';
import { AppError } from '@/lib/errors';
import { handleApiError } from '@/lib/api-handler';
import { logError } from '@/lib/logging';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ username: string; slug: string }> }
) {
  const { username, slug } = await params;
  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  };

  try {

    const user = await prisma.user.findUnique({
      where: { username },
    });

    if (!user) {
      throw new AppError('USER_NOT_FOUND', 'User not found', 404);
    }

    const project = await prisma.project.findUnique({
      where: {
        userId_slug: {
          userId: user.id,
          slug: slug,
        },
      },
      include: {
        user: true,
      },
    });

    if (!project) {
      throw new AppError('PROJECT_NOT_FOUND', 'Project not found', 404);
    }

    if (project.status !== ProjectStatus.ACTIVE) {
      throw new AppError(
        'PROJECT_INACTIVE',
        'This project is not currently active',
        403
      );
    }

    const rateLimitCheck = await rateLimiter.checkApiCallLimit(project);

    if (!rateLimitCheck.allowed) {
      const retryAfter = Math.ceil(
        (rateLimitCheck.resetAt.getTime() - Date.now()) / 1000
      );
      return NextResponse.json(
        {
          success: false,
          error: rateLimitCheck.error,
          rateLimit: {
            limit: rateLimitCheck.limit,
            current: rateLimitCheck.current,
            remaining: rateLimitCheck.remaining,
            resetAt: rateLimitCheck.resetAt.toISOString(),
          },
        },
        {
          status: 429,
          headers: {
            ...corsHeaders,
            'X-RateLimit-Limit': rateLimitCheck.limit.toString(),
            'X-RateLimit-Remaining': rateLimitCheck.remaining.toString(),
            'X-RateLimit-Reset': rateLimitCheck.resetAt.toISOString(),
            'Retry-After': retryAfter.toString(),
          },
        }
      );
    }

    let sheetData;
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

    await projectService.incrementApiCalls(project.id);

    const remainingAfterIncrement =
      rateLimitCheck.limit === -1
        ? -1
        : Math.max(0, rateLimitCheck.remaining - 1);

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
          ...corsHeaders,
          'Cache-Control': 'public, s-maxage=0, stale-while-revalidate=60',
          'X-RateLimit-Limit': rateLimitCheck.limit.toString(),
          'X-RateLimit-Remaining': remainingAfterIncrement.toString(),
          'X-RateLimit-Reset': rateLimitCheck.resetAt.toISOString(),
        },
      }
    );
  } catch (error) {
    logError(error);
    return handleApiError(error, true);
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
