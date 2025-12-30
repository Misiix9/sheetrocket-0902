import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { projectService } from '@/lib/services/project.service';
import { storageService } from '@/lib/storage';
import { rateLimiter } from '@/lib/rate-limit';
import { ProjectStatus } from '@prisma/client';
import { logError } from '@/lib/logging';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ username: string; slug: string }> }
) {
  const { username, slug } = await params;

  try {
    // 1. Find the user
    const user = await prisma.user.findUnique({
      where: { username },
    });

    if (!user) {
      return new NextResponse('User not found', { status: 404 });
    }

    // 2. Find the project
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
      return new NextResponse('Project not found', { status: 404 });
    }

    // 3. Check project status
    if (project.status !== ProjectStatus.ACTIVE) {
      return new NextResponse('This project is not currently active', { status: 403 });
    }

    // 4. Check if project is deployed
    if (!project.deployedUrl) {
      return new NextResponse('Project has not been deployed yet', { status: 404 });
    }

    // 5. Check rate limit for views
    const rateLimitCheck = await rateLimiter.checkViewLimit(project);

    if (!rateLimitCheck.allowed) {
      return new NextResponse('Rate limit exceeded', { status: 429 });
    }

    // 6. Fetch the deployed HTML from storage
    const html = await storageService.getFileContent(project.deployedUrl);

    // 7. Increment view count
    // We do this in the background to not block the response
    projectService.incrementViews(project.id).catch(err => {
      logError(err);
    });

    // 8. Return the HTML content
    return new Response(html, {
      headers: {
        'Content-Type': 'text/html',
        'Cache-Control': 'public, s-maxage=0, stale-while-revalidate=60',
      },
    });
  } catch (error) {
    logError(error);
    return new NextResponse('An error occurred while loading the site', { status: 500 });
  }
}
