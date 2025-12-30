import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { ProjectCard } from '@/components/ProjectCard';
import Link from 'next/link';
import { getTierLimits } from '@/lib/config/tiers';

export default async function DashboardPage() {
  const session = await auth();

  if (!session?.user) {
    redirect('/login');
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
  });

  if (!user) {
    redirect('/login');
  }

  const projects = await prisma.project.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: 'desc' },
  });

  const tierLimits = getTierLimits(user.tier);
  const canCreateMore =
    tierLimits.maxProjects === -1 || projects.length < tierLimits.maxProjects;

  return (
    <div className="p-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="mb-2 text-3xl font-bold text-gray-900">
              Welcome to SheetRocket!
            </h1>
            <p className="text-gray-600">
              Hello, {session.user.name || session.user.email}
            </p>
          </div>
          {canCreateMore && (
            <Link href="/dashboard/new" className="btn-primary">
              Create New Project
            </Link>
          )}
        </div>

        <div className="mb-6">
          <div className="glass-card rounded-xl p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Current Plan</p>
                <p className="text-xl font-semibold text-gray-900">
                  {tierLimits.displayName}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Projects</p>
                <p className="text-xl font-semibold text-gray-900">
                  {projects.length}
                  {tierLimits.maxProjects !== -1 && ` / ${tierLimits.maxProjects}`}
                  {tierLimits.maxProjects === -1 && ' / ∞'}
                </p>
              </div>
              {user.tier === 'free' && (
                <Link
                  href="/pricing"
                  className="rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 px-6 py-2 text-sm font-medium text-white transition hover:from-blue-700 hover:to-purple-700"
                >
                  Upgrade to Pro
                </Link>
              )}
            </div>
          </div>
        </div>

        <div className="glass-card rounded-2xl p-8">
          <h2 className="mb-6 text-xl font-semibold text-gray-900">
            Your Projects
          </h2>
          {projects.length === 0 ? (
            <div className="rounded-lg border border-dashed border-gray-300 p-12 text-center">
              <svg
                className="mx-auto mb-4 h-12 w-12 text-gray-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
              <h3 className="mb-2 text-lg font-medium text-gray-900">
                No projects yet
              </h3>
              <p className="mb-6 text-gray-600">
                Get started by creating your first project
              </p>
              <Link href="/dashboard/new" className="btn-primary">
                Create Your First Project
              </Link>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {projects.map((project) => (
                <ProjectCard key={project.id} project={project} user={user} />
              ))}
            </div>
          )}
        </div>

        {!canCreateMore && (
          <div className="mt-6 rounded-lg border border-yellow-200 bg-yellow-50 p-4">
            <div className="flex items-start">
              <svg
                className="mr-3 mt-0.5 h-5 w-5 text-yellow-600"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                />
              </svg>
              <div>
                <h3 className="text-sm font-medium text-yellow-800">
                  Project limit reached
                </h3>
                <p className="mt-1 text-sm text-yellow-700">
                  You&apos;ve reached the maximum number of projects for the{' '}
                  {tierLimits.displayName} tier. Upgrade to Pro for unlimited
                  projects.
                </p>
                <Link
                  href="/pricing"
                  className="mt-2 inline-block text-sm font-medium text-yellow-800 underline hover:text-yellow-900"
                >
                  View pricing
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
