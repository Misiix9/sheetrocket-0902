import { NextRequest } from 'next/server';

export interface LogContext {
  method: string;
  path: string;
  userId?: string;
  statusCode?: number;
  duration?: number;
  error?: string;
  [key: string]: string | number | undefined;
}

const isDevelopment = process.env.NODE_ENV === 'development';

function formatLogMessage(context: LogContext): string {
  const timestamp = new Date().toISOString();
  const { method, path, userId, statusCode, duration, error, ...rest } = context;

  const parts = [
    `[${timestamp}]`,
    `${method} ${path}`,
    ...(userId ? [`userId=${userId}`] : []),
    ...(statusCode ? [`status=${statusCode}`] : []),
    ...(duration ? [`duration=${duration}ms`] : []),
    ...(error ? [`error=${error}`] : []),
  ];

  const message = parts.join(' ');

  if (Object.keys(rest).length > 0) {
    return `${message} ${JSON.stringify(rest)}`;
  }

  return message;
}

export function logRequest(context: LogContext): void {
  if (!isDevelopment) return;

  if (context.error) {
    console.error(formatLogMessage(context));
  } else {
    console.log(formatLogMessage(context));
  }
}

export function logApiRequest(request: NextRequest, context?: Partial<LogContext>): void {
  const pathname = new URL(request.url).pathname;
  logRequest({
    method: request.method,
    path: pathname,
    ...context,
  });
}

export function logError(error: unknown, context?: Partial<LogContext>): void {
  const message = error instanceof Error ? error.message : String(error);
  const stack = error instanceof Error ? error.stack : undefined;

  logRequest({
    method: 'ERROR',
    path: context?.path || 'unknown',
    error: message,
    ...context,
    ...(isDevelopment && stack && { stack }),
  });
}
