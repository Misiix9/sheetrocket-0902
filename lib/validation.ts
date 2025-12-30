import { z } from 'zod';
import { SheetConnectionType } from '@prisma/client';

export const emailSchema = z
  .string()
  .email('Invalid email address')
  .max(255, 'Email is too long');

export const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
  .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
  .regex(/[0-9]/, 'Password must contain at least one number');

export const usernameSchema = z
  .string()
  .min(3, 'Username must be at least 3 characters')
  .max(20, 'Username must be at most 20 characters')
  .regex(/^[a-z0-9_-]+$/, 'Username must contain only lowercase letters, numbers, underscores, and hyphens');

export const slugSchema = z
  .string()
  .min(1, 'Slug is required')
  .max(50, 'Slug must be at most 50 characters')
  .regex(/^[a-z0-9-]+$/, 'Slug must contain only lowercase letters, numbers, and hyphens');

export const projectNameSchema = z
  .string()
  .min(1, 'Project name is required')
  .max(100, 'Project name must be at most 100 characters');

export const sheetRangeSchema = z
  .string()
  .regex(/^[A-Z]+\d+:[A-Z]+\d+$/, 'Sheet range must be in format like A1:ZZ100')
  .optional();

export const createProjectSchema = z.object({
  name: projectNameSchema,
  slug: slugSchema,
  sheetConnectionType: z.nativeEnum(SheetConnectionType),
  sheetId: z.string().min(1, 'Sheet ID is required'),
  sheetName: z.string().optional(),
  sheetRange: sheetRangeSchema,
  googleAccessToken: z.string().optional(),
  googleRefreshToken: z.string().optional(),
  templateId: z.string().min(1, 'Template ID is required'),
  customization: z.record(z.string(), z.any()).optional(),
});

export const updateProjectSchema = z.object({
  name: projectNameSchema.optional(),
  slug: slugSchema.optional(),
  sheetRange: sheetRangeSchema,
  templateId: z.string().optional(),
  customization: z.record(z.string(), z.any()).optional(),
});

export const signupSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
  name: z.string().min(1, 'Name is required').max(100, 'Name is too long'),
  username: usernameSchema.optional(),
});

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Password is required'),
});

export const forgotPasswordSchema = z.object({
  email: emailSchema,
});

export const resetPasswordSchema = z.object({
  token: z.string().min(1, 'Invalid reset token'),
  password: passwordSchema,
});

export const validateSheetUrlSchema = z.object({
  sheetUrl: z.string().url('Invalid sheet URL'),
  range: sheetRangeSchema,
});

export function validateInput<T>(schema: z.ZodSchema<T>, data: unknown): T {
  const result = schema.safeParse(data);

  if (!result.success) {
    const errors: Record<string, string> = {};
    result.error.issues.forEach((issue) => {
      const path = issue.path.join('.');
      errors[path] = issue.message;
    });

    throw new ValidationError('Invalid input', errors);
  }

  return result.data;
}

export class ValidationError extends Error {
  constructor(
    message: string,
    public errors: Record<string, string>
  ) {
    super(message);
    this.name = 'ValidationError';
  }
}
