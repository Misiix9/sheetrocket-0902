export type ErrorCode =
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'VALIDATION_ERROR'
  | 'DUPLICATE_SLUG'
  | 'DUPLICATE_EMAIL'
  | 'INVALID_CREDENTIALS'
  | 'USER_NOT_FOUND'
  | 'PROJECT_NOT_FOUND'
  | 'SHEET_FETCH_ERROR'
  | 'SHEET_NOT_ACCESSIBLE'
  | 'PROJECT_INACTIVE'
  | 'RATE_LIMIT_EXCEEDED'
  | 'GOOGLE_AUTH_ERROR'
  | 'GOOGLE_API_ERROR'
  | 'EMAIL_SEND_ERROR'
  | 'DATABASE_ERROR'
  | 'INVALID_REQUEST'
  | 'CONFLICT'
  | 'INTERNAL_ERROR';

export interface ErrorResponse {
  success: false;
  error: {
    code: ErrorCode;
    message: string;
    details?: Record<string, string | number | boolean>;
  };
}

export interface SuccessResponse<T> {
  success: true;
  data: T;
}

export type ApiResponse<T> = SuccessResponse<T> | ErrorResponse;

export class AppError extends Error {
  constructor(
    public code: ErrorCode,
    message: string,
    public statusCode: number = 500,
    public details?: Record<string, string | number | boolean>
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export function createErrorResponse(
  code: ErrorCode,
  message: string,
  details?: Record<string, string | number | boolean>
): ErrorResponse {
  return {
    success: false,
    error: {
      code,
      message,
      ...(details && { details }),
    },
  };
}

export function createSuccessResponse<T>(data: T): SuccessResponse<T> {
  return {
    success: true,
    data,
  };
}

export function getErrorStatusCode(code: ErrorCode): number {
  const statusMap: Readonly<Record<ErrorCode, number>> = {
    UNAUTHORIZED: 401,
    FORBIDDEN: 403,
    NOT_FOUND: 404,
    VALIDATION_ERROR: 400,
    DUPLICATE_SLUG: 409,
    DUPLICATE_EMAIL: 409,
    INVALID_CREDENTIALS: 401,
    USER_NOT_FOUND: 404,
    PROJECT_NOT_FOUND: 404,
    SHEET_FETCH_ERROR: 502,
    SHEET_NOT_ACCESSIBLE: 403,
    PROJECT_INACTIVE: 403,
    RATE_LIMIT_EXCEEDED: 429,
    GOOGLE_AUTH_ERROR: 401,
    GOOGLE_API_ERROR: 502,
    EMAIL_SEND_ERROR: 500,
    DATABASE_ERROR: 500,
    INVALID_REQUEST: 400,
    CONFLICT: 409,
    INTERNAL_ERROR: 500,
  };

  return statusMap[code] || 500;
}
