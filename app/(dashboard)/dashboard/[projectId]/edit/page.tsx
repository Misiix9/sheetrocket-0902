import { auth } from '@/lib/auth';
import { projectService } from '@/lib/services/project.service';
import { redirect, notFound } from 'next/navigation';
import EditorClient from './EditorClient';

export default async function EditorPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const session = await auth();

  if (!session?.user?.id) {
    redirect('/login');
  }

  const { projectId } = await params;

  try {
    const project = await projectService.getProjectById(projectId, session.user.id);

    return (
      <div className="h-full">
        <EditorClient project={JSON.parse(JSON.stringify(project))} />
      </div>
    );
  } catch (error) {
    console.error('Editor page error:', error);
    notFound();
  }
}
