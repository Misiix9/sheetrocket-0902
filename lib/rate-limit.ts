import { prisma } from '@/lib/prisma';
import { getTierLimits, isUnlimited } from '@/lib/config/tiers';
import { Project, User } from '@prisma/client';

export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  current: number;
  remaining: number;
  resetAt: Date;
}

export interface RateLimitCheckResult extends RateLimitResult {
  error?: {
    code: string;
    message: string;
  };
}

export class RateLimiter {
  async checkApiCallLimit(
    project: Project & { user: User }
  ): Promise<RateLimitCheckResult> {
    const tierLimits = getTierLimits(project.user.tier);
    const limit = tierLimits.maxApiCallsPerDay;

    if (isUnlimited(limit)) {
      return {
        allowed: true,
        limit: -1,
        current: project.apiCallsToday,
        remaining: -1,
        resetAt: this.getNextResetDate(project.lastViewReset),
      };
    }

    const current = project.apiCallsToday;
    const remaining = Math.max(0, limit - current);
    const allowed = current < limit;

    const result: RateLimitCheckResult = {
      allowed,
      limit,
      current,
      remaining,
      resetAt: this.getNextResetDate(project.lastViewReset),
    };

    if (!allowed) {
      result.error = {
        code: 'RATE_LIMIT_EXCEEDED',
        message: `API rate limit exceeded. You have used ${current} of ${limit} daily API calls. Limit resets at ${result.resetAt.toISOString()}.`,
      };
    }

    return result;
  }

  async checkViewLimit(
    project: Project & { user: User }
  ): Promise<RateLimitCheckResult> {
    const tierLimits = getTierLimits(project.user.tier);
    const limit = tierLimits.maxViewsPerDay;

    if (isUnlimited(limit)) {
      return {
        allowed: true,
        limit: -1,
        current: project.viewsToday,
        remaining: -1,
        resetAt: this.getNextResetDate(project.lastViewReset),
      };
    }

    const current = project.viewsToday;
    const remaining = Math.max(0, limit - current);
    const allowed = current < limit;

    const result: RateLimitCheckResult = {
      allowed,
      limit,
      current,
      remaining,
      resetAt: this.getNextResetDate(project.lastViewReset),
    };

    if (!allowed) {
      result.error = {
        code: 'RATE_LIMIT_EXCEEDED',
        message: `View rate limit exceeded. You have used ${current} of ${limit} daily views. Limit resets at ${result.resetAt.toISOString()}.`,
      };
    }

    return result;
  }

  async getProjectWithUser(projectId: string) {
    return await prisma.project.findUnique({
      where: { id: projectId },
      include: { user: true },
    });
  }

  private getNextResetDate(lastReset: Date): Date {
    const resetDate = new Date(lastReset);
    resetDate.setDate(resetDate.getDate() + 1);
    resetDate.setHours(0, 0, 0, 0);
    return resetDate;
  }
}

export const rateLimiter = new RateLimiter();
