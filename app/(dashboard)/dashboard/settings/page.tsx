import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';

export default async function SettingsPage() {
  const session = await auth();

  if (!session?.user) {
    redirect('/login');
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      name: true,
      email: true,
      createdAt: true,
    },
  });

  if (!user) {
    redirect('/login');
  }

  return (
    <div className="p-8">
      <div className="mx-auto max-w-4xl">
        <div className="mb-8">
          <h1 className="mb-2 text-3xl font-bold text-gray-900">Settings</h1>
          <p className="text-gray-600">Manage your account settings and preferences</p>
        </div>

        <div className="space-y-6">
          <div className="glass-card rounded-2xl p-8">
            <h2 className="mb-6 text-xl font-semibold text-gray-900">Profile Information</h2>
            <div className="space-y-6">
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                  Name
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  defaultValue={user.name || ''}
                  className="w-full rounded-lg border border-gray-300 px-4 py-2.5 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  placeholder="Enter your name"
                  disabled
                />
                <p className="mt-2 text-sm text-gray-500">
                  Profile editing coming soon
                </p>
              </div>

              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                  Email
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  defaultValue={user.email || ''}
                  className="w-full rounded-lg border border-gray-300 px-4 py-2.5 bg-gray-50 cursor-not-allowed"
                  disabled
                />
                <p className="mt-2 text-sm text-gray-500">
                  Your email address cannot be changed
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Member Since
                </label>
                <p className="text-gray-900">
                  {new Date(user.createdAt).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </p>
              </div>
            </div>
          </div>

          <div className="glass-card rounded-2xl p-8">
            <h2 className="mb-6 text-xl font-semibold text-gray-900">Password</h2>
            <div className="space-y-4">
              <button className="rounded-lg border border-gray-300 bg-white px-6 py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                disabled
              >
                Change Password
              </button>
              <p className="text-sm text-gray-500">
                Password change functionality coming soon
              </p>
            </div>
          </div>

          <div className="glass-card rounded-2xl p-8 border-red-200">
            <h2 className="mb-6 text-xl font-semibold text-red-900">Danger Zone</h2>
            <div className="space-y-4">
              <p className="text-sm text-gray-600">
                Once you delete your account, there is no going back. Please be certain.
              </p>
              <button className="rounded-lg border border-red-300 bg-white px-6 py-2.5 text-sm font-medium text-red-700 transition-colors hover:bg-red-50 disabled:opacity-50 disabled:cursor-not-allowed"
                disabled
              >
                Delete Account
              </button>
              <p className="text-sm text-gray-500">
                Account deletion coming soon
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
