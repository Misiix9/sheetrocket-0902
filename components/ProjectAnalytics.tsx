'use client';

import { Project, User } from '@prisma/client';
import { getTierLimits, isUnlimited } from '@/lib/config/tiers';

interface ProjectAnalyticsProps {
  project: Project;
  user: User;
}

export function ProjectAnalytics({ project, user }: ProjectAnalyticsProps) {
  const tierLimits = getTierLimits(user.tier);

  const apiCallLimit = tierLimits.maxApiCallsPerDay;
  const viewLimit = tierLimits.maxViewsPerDay;

  const apiCallPercentage = isUnlimited(apiCallLimit)
    ? 0
    : Math.min(100, (project.apiCallsToday / apiCallLimit) * 100);

  const viewPercentage = isUnlimited(viewLimit)
    ? 0
    : Math.min(100, (project.viewsToday / viewLimit) * 100);

  const getProgressColor = (percentage: number) => {
    if (percentage >= 90) return 'bg-red-500';
    if (percentage >= 70) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  return (
    <div className="space-y-4">
      <div>
        <div className="mb-2 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <svg
              className="h-4 w-4 text-gray-600"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M13 10V3L4 14h7v7l9-11h-7z"
              />
            </svg>
            <span className="text-sm font-medium text-gray-700">
              API Calls Today
            </span>
          </div>
          <span className="text-sm text-gray-600">
            {project.apiCallsToday}
            {!isUnlimited(apiCallLimit) && ` / ${apiCallLimit}`}
            {isUnlimited(apiCallLimit) && ' / ∞'}
          </span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-gray-200">
          <div
            className={`h-full transition-all ${getProgressColor(apiCallPercentage)}`}
            style={{
              width: isUnlimited(apiCallLimit) ? '0%' : `${apiCallPercentage}%`,
            }}
          />
        </div>
        {!isUnlimited(apiCallLimit) && apiCallPercentage >= 80 && (
          <p className="mt-1 text-xs text-yellow-600">
            {apiCallPercentage >= 100
              ? 'API call limit reached'
              : 'Approaching API call limit'}
          </p>
        )}
      </div>

      <div>
        <div className="mb-2 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <svg
              className="h-4 w-4 text-gray-600"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
              />
            </svg>
            <span className="text-sm font-medium text-gray-700">Views Today</span>
          </div>
          <span className="text-sm text-gray-600">
            {project.viewsToday}
            {!isUnlimited(viewLimit) && ` / ${viewLimit}`}
            {isUnlimited(viewLimit) && ' / ∞'}
          </span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-gray-200">
          <div
            className={`h-full transition-all ${getProgressColor(viewPercentage)}`}
            style={{
              width: isUnlimited(viewLimit) ? '0%' : `${viewPercentage}%`,
            }}
          />
        </div>
        {!isUnlimited(viewLimit) && viewPercentage >= 80 && (
          <p className="mt-1 text-xs text-yellow-600">
            {viewPercentage >= 100
              ? 'View limit reached'
              : 'Approaching view limit'}
          </p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4 pt-2">
        <div>
          <p className="text-xs text-gray-500">Total API Calls</p>
          <p className="text-lg font-semibold text-gray-900">
            {project.apiCallsTotal.toLocaleString()}
          </p>
        </div>
        <div>
          <p className="text-xs text-gray-500">Total Views</p>
          <p className="text-lg font-semibold text-gray-900">
            {project.viewsTotal.toLocaleString()}
          </p>
        </div>
      </div>
    </div>
  );
}
