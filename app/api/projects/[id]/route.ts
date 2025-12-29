import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { projectService, UpdateProjectInput } from '@/lib/services/project.service';
import { z } from 'zod';
import { ProjectStatus } from '@prisma/client';

const updateProjectSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  slug: z
    .string()
    .min(1)
    .max(50)
    .regex(/^[a-z0-9-]+$/, 'Slug must contain only lowercase letters, numbers, and hyphens')
    .optional(),
  status: z.nativeEnum(ProjectStatus).optional(),
  sheetId: z.string().optional(),
  sheetName: z.string().optional(),
  sheetRange: z.string().optional(),
  googleAccessToken: z.string().optional(),
  googleRefreshToken: z.string().optional(),
  templateId: z.string().optional(),
  customization: z.record(z.string(), z.any()).optional(),
  advancedCode: z.string().optional(),
  deployedUrl: z.string().optional(),
  customDomain: z.string().optional(),
  lastDeployedAt: z.string().datetime().optional(),
});

export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: { code: 'UNAUTHORIZED', message: 'You must be logged in' } },
        { status: 401 }
      );
    }

    const { id } = await params;
    const project = await projectService.getProjectById(id, session.user.id);

    return NextResponse.json({
      success: true,
      data: project,
    });
  } catch (error) {
    console.error('Error fetching project:', error);

    if (error instanceof Error && error.message === 'Project not found') {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'NOT_FOUND',
            message: error.message,
          },
        },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to fetch project',
        },
      },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: { code: 'UNAUTHORIZED', message: 'You must be logged in' } },
        { status: 401 }
      );
    }

    const { id } = await params;
    const body = await request.json();
    const validationResult = updateProjectSchema.safeParse(body);

    if (!validationResult.success) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid input',
            details: validationResult.error.issues,
          },
        },
        { status: 400 }
      );
    }

    const { lastDeployedAt, ...rest } = validationResult.data;
    const updateData: UpdateProjectInput = {
      ...rest,
      ...(lastDeployedAt ? { lastDeployedAt: new Date(lastDeployedAt) } : {}),
    };

    const project = await projectService.updateProject(id, session.user.id, updateData);

    return NextResponse.json({
      success: true,
      data: project,
    });
  } catch (error) {
    console.error('Error updating project:', error);

    if (error instanceof Error && error.message === 'Project not found') {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'NOT_FOUND',
            message: error.message,
          },
        },
        { status: 404 }
      );
    }

    if (error instanceof Error && error.message === 'A project with this slug already exists') {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'DUPLICATE_SLUG',
            message: error.message,
          },
        },
        { status: 409 }
      );
    }

    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to update project',
        },
      },
      { status: 500 }
    );
  }
}

export async function DELETE(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: { code: 'UNAUTHORIZED', message: 'You must be logged in' } },
        { status: 401 }
      );
    }

    const { id } = await params;
    await projectService.deleteProject(id, session.user.id);

    return NextResponse.json({
      success: true,
      data: { message: 'Project deleted successfully' },
    });
  } catch (error) {
    console.error('Error deleting project:', error);

    if (error instanceof Error && error.message === 'Project not found') {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'NOT_FOUND',
            message: error.message,
          },
        },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to delete project',
        },
      },
      { status: 500 }
    );
  }
}
