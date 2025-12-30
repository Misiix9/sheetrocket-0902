import { NextRequest, NextResponse } from 'next/server';
import { AppError, createErrorResponse } from '@/lib/errors';
import { ValidationError } from '@/lib/validation';
import { logError, logRequest } from '@/lib/logging';

export interface ApiHandlerOptions {
  corsEnabled?: boolean;
}

const defaultCorsHeaders: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};

export function createApiResponse<T>(
  data: T,
  statusCode: number = 200,
  corsEnabled: boolean = false
) {
  const headers: Record<string, string> = corsEnabled ? defaultCorsHeaders : {};
  return NextResponse.json(data, { status: statusCode, headers });
}

export async function handleApiError(
  error: unknown,
  corsEnabled: boolean = false
): Promise<NextResponse> {
  const headers: Record<string, string> = corsEnabled ? defaultCorsHeaders : {};

  if (error instanceof AppError) {
    logError(error, { error: error.message });
    return NextResponse.json(
      createErrorResponse(error.code, error.message, error.details),
      { status: error.statusCode, headers }
    );
  }

  if (error instanceof ValidationError) {
    return NextResponse.json(
      createErrorResponse('VALIDATION_ERROR', error.message, error.errors),
      { status: 400, headers }
    );
  }

  const message = error instanceof Error ? error.message : 'An unexpected error occurred';
  logError(error, { error: message });

  return NextResponse.json(
    createErrorResponse('INTERNAL_ERROR', 'An unexpected error occurred'),
    { status: 500, headers }
  );
}

export function wrapApiHandler(
  handler: (...args: unknown[]) => Promise<NextResponse>,
  options: ApiHandlerOptions = {}
) {
  return async (...args: unknown[]): Promise<NextResponse> => {
    const startTime = Date.now();

    try {
      const response = await handler(...args);
      const duration = Date.now() - startTime;

      if (args[1] && typeof args[1] === 'object' && 'params' in args[1]) {
        const request = args[0] as NextRequest;
        const pathname = new URL(request.url).pathname;
        const status = response.status;
        logRequest({
          method: request.method,
          path: pathname,
          statusCode: status,
          duration,
        });
      }

      return response;
    } catch (error) {
      const duration = Date.now() - startTime;
      logError(error, { duration });
      return handleApiError(error, options.corsEnabled);
    }
  };
}
