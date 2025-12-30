import { NextRequest } from 'next/server';
import { auth } from '@/lib/auth';
import { deployService } from '@/lib/services/deploy.service';
import { AppError, createSuccessResponse } from '@/lib/errors';
import { handleApiError, createApiResponse } from '@/lib/api-handler';
import { logError } from '@/lib/logging';
import { validateInput } from '@/lib/validation';
import { z } from 'zod';

const deploySchema = z.object({
  projectId: z.string().min(1, 'Project ID is required'),
});

export async function POST(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      throw new AppError('UNAUTHORIZED', 'You must be logged in', 401);
    }

    const body = await request.json();
    const { projectId } = validateInput(deploySchema, body);

    const result = await deployService.deploySite(projectId, session.user.id);

    return createApiResponse(createSuccessResponse(result));
  } catch (error) {
    logError(error);
    return handleApiError(error);
  }
}

export async function GET(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      throw new AppError('UNAUTHORIZED', 'You must be logged in', 401);
    }

    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('projectId');

    if (!projectId) {
      throw new AppError('BAD_REQUEST', 'Project ID is required', 400);
    }

    const history = await deployService.getDeploymentHistory(projectId, session.user.id);

    return createApiResponse(createSuccessResponse(history));
  } catch (error) {
    logError(error);
    return handleApiError(error);
  }
}
