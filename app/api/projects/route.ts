import { NextRequest } from 'next/server';
import { auth } from '@/lib/auth';
import { projectService } from '@/lib/services/project.service';
import { createProjectSchema, ValidationError, validateInput } from '@/lib/validation';
import { AppError, createErrorResponse, createSuccessResponse } from '@/lib/errors';
import { handleApiError, createApiResponse } from '@/lib/api-handler';
import { logError } from '@/lib/logging';

export async function GET() {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      throw new AppError('UNAUTHORIZED', 'You must be logged in', 401);
    }

    const projects = await projectService.getProjects(session.user.id);

    return createApiResponse(createSuccessResponse(projects));
  } catch (error) {
    logError(error);
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      throw new AppError('UNAUTHORIZED', 'You must be logged in', 401);
    }

    const body = await request.json();
    const validatedData = validateInput(createProjectSchema, body);

    const project = await projectService.createProject(session.user.id, validatedData);

    return createApiResponse(createSuccessResponse(project), 201);
  } catch (error) {
    if (error instanceof ValidationError) {
      return createApiResponse(
        createErrorResponse('VALIDATION_ERROR', error.message, error.errors),
        400
      );
    }

    if (error instanceof AppError) {
      if (error.message.includes('slug already exists')) {
        return createApiResponse(
          createErrorResponse('DUPLICATE_SLUG', error.message),
          409
        );
      }
    }

    logError(error);
    return handleApiError(error);
  }
}
