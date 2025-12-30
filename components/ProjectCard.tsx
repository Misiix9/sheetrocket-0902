'use client';

import { Project, User } from '@prisma/client';
import { ProjectAnalytics } from './ProjectAnalytics';
import Link from 'next/link';

interface ProjectCardProps {
  project: Project;
  user: User;
}

export function ProjectCard({ project, user }: ProjectCardProps) {
  const apiUrl = `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/public/${user.username}/${project.slug}`;
  const siteUrl = `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/sites/${user.username}/${project.slug}`;

  const statusColors = {
    ACTIVE: 'bg-green-100 text-green-800',
    PAUSED: 'bg-yellow-100 text-yellow-800',
    DRAFT: 'bg-gray-100 text-gray-800',
  };

  return (
    <div className="glass-card rounded-xl p-6">
      <div className="mb-4 flex items-start justify-between">
        <div className="flex-1">
          <div className="mb-1 flex items-center gap-2">
            <h3 className="text-xl font-semibold text-gray-900">
              {project.name}
            </h3>
            <span
              className={`rounded-full px-2 py-1 text-xs font-medium ${statusColors[project.status]}`}
            >
              {project.status}
            </span>
          </div>
          <p className="text-sm text-gray-600">/{project.slug}</p>
        </div>
      </div>

      <div className="mb-4 space-y-2">
        <div>
          <p className="mb-1 text-xs font-medium text-gray-500">API Endpoint</p>
          <code className="block rounded bg-gray-100 px-2 py-1 text-xs text-gray-800">
            {apiUrl}
          </code>
        </div>
        {project.deployedUrl && (
          <div>
            <p className="mb-1 text-xs font-medium text-gray-500">Website URL</p>
            <code className="block rounded bg-gray-100 px-2 py-1 text-xs text-gray-800">
              {siteUrl}
            </code>
          </div>
        )}
      </div>

      <div className="mb-4">
        <ProjectAnalytics project={project} user={user} />
      </div>

      <div className="flex gap-2">
        <a
          href={apiUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-center text-sm font-medium text-gray-700 transition hover:bg-gray-50"
        >
          View API
        </a>
        {project.deployedUrl && (
          <a
            href={siteUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-center text-sm font-medium text-gray-700 transition hover:bg-gray-50"
          >
            View Site
          </a>
        )}
        <Link
          href={`/dashboard/${project.id}/settings`}
          className="flex-1 rounded-lg bg-blue-600 px-3 py-2 text-center text-sm font-medium text-white transition hover:bg-blue-700"
        >
          Settings
        </Link>
      </div>
    </div>
  );
}
