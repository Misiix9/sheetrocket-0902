'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { TemplateCustomization, AdvancedCode } from '@/types/template';
import { CustomizationPanel } from '@/components/customization/CustomizationPanel';
import { TemplateSelector } from '@/components/customization/TemplateSelector';
import { CodeEditor } from '@/components/editor/CodeEditor';

interface Project {
  id: string;
  name: string;
  templateId: string;
  customization: TemplateCustomization;
  advancedCode?: string; // Stored as JSON string in DB
}

interface EditorClientProps {
  project: Project;
}

export default function EditorClient({ project }: EditorClientProps) {
  const router = useRouter();
  const [templateId, setTemplateId] = useState<string>(project.templateId);
  const [customization, setCustomization] = useState<TemplateCustomization>(
    project.customization as TemplateCustomization
  );
  const [advancedCode, setAdvancedCode] = useState<AdvancedCode>(() => {
    if (project.advancedCode) {
      try {
        return JSON.parse(project.advancedCode);
      } catch (_e) {
        console.error('Failed to parse advanced code:', _e);
      }
    }
    return { html: '', css: '', js: '' };
  });
  const [editMode, setEditMode] = useState<'visual' | 'code' | 'deployments'>('visual');
  const [isPreviewLoading, setIsPreviewLoading] = useState(false);
  const [viewMode, setViewMode] = useState<'desktop' | 'mobile'>('desktop');
  const [isSaving, setIsSaving] = useState(false);
  const [isDeploying, setIsDeploying] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const updatePreview = useCallback(async () => {
    if (!iframeRef.current) return;
    setIsPreviewLoading(true);

    try {
      const response = await fetch(`/api/projects/${project.id}/preview`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          templateId,
          customization,
          advancedCode: editMode === 'code' ? advancedCode : undefined,
        }),
      });

      if (response.ok) {
        const html = await response.text();
        const doc = iframeRef.current.contentDocument;
        if (doc) {
          doc.open();
          doc.write(html);
          doc.close();
        }
      }
    } catch (error) {
      console.error('Failed to update preview:', error);
    } finally {
      setIsPreviewLoading(false);
    }
  }, [project.id, templateId, customization, advancedCode, editMode]);

  // Debounced preview update
  useEffect(() => {
    const timer = setTimeout(() => {
      updatePreview();
    }, 500);
    return () => clearTimeout(timer);
  }, [updatePreview]);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const response = await fetch(`/api/projects/${project.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          templateId,
          customization,
          advancedCode: editMode === 'code' ? JSON.stringify(advancedCode) : null,
        }),
      });

      if (response.ok) {
        router.refresh();
      } else {
        alert('Failed to save changes');
      }
    } catch (error) {
      console.error('Save error:', error);
      alert('An error occurred while saving');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeploy = async () => {
    if (!confirm('Are you sure you want to deploy these changes to your live site?')) {
      return;
    }

    setIsDeploying(true);
    try {
      // Save changes first
      const saveResponse = await fetch(`/api/projects/${project.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          templateId,
          customization,
          advancedCode: editMode === 'code' ? JSON.stringify(advancedCode) : null,
        }),
      });

      if (!saveResponse.ok) {
        throw new Error('Failed to save changes before deployment');
      }

      const response = await fetch('/api/deploy', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          projectId: project.id,
        }),
      });

      const result = await response.json();

      if (response.ok) {
        alert(`Successfully deployed! Your site is live.`);
        if (result.data?.url) {
          window.open(result.data.url, '_blank');
        }
        router.refresh();
      } else {
        alert(`Deployment failed: ${result.error || 'Unknown error'}`);
      }
    } catch (error: any) {
      console.error('Deployment error:', error);
      alert(error.message || 'An error occurred during deployment');
    } finally {
      setIsDeploying(false);
    }
  };

  const handleResetCode = () => {
    if (confirm('Are you sure you want to reset the code? This will revert to the default template.')) {
      setAdvancedCode({ html: '', css: '', js: '' });
      setEditMode('visual');
    }
  };

  const handleLoadDefault = async () => {
    if (confirm('This will replace your current code with the default template code. Continue?')) {
      try {
        const response = await fetch(`/api/templates/${templateId}`);
        if (response.ok) {
          const data = await response.json();
          setAdvancedCode((prev) => ({
            ...prev,
            html: data.html,
          }));
        }
      } catch (error) {
        console.error('Failed to load default template:', error);
        alert('Failed to load default template');
      }
    }
  };

  return (
    <div className="flex h-full flex-col">
      {/* Top Header */}
      <header className="flex h-16 items-center justify-between border-b border-gray-200 bg-white px-6">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => router.back()}
            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
          </button>
          <h1 className="text-lg font-semibold text-gray-900">{project.name}</h1>
          
          <div className="ml-4 flex rounded-lg border border-gray-200 bg-gray-50 p-1">
            <button
              onClick={() => setEditMode('visual')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-all ${
                editMode === 'visual'
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Visual
            </button>
            <button
              onClick={() => setEditMode('code')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-all ${
                editMode === 'code'
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Code
            </button>
            <button
              onClick={() => setEditMode('deployments')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-all ${
                editMode === 'deployments'
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              History
            </button>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <div className="mr-2 flex rounded-lg border border-gray-200 bg-gray-50 p-1">
            <button
              onClick={() => setViewMode('desktop')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-all ${
                viewMode === 'desktop'
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Desktop
            </button>
            <button
              onClick={() => setViewMode('mobile')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-all ${
                viewMode === 'mobile'
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Mobile
            </button>
          </div>

          <button
            onClick={handleSave}
            disabled={isSaving || isDeploying}
            className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition-all hover:bg-gray-50 disabled:opacity-50"
          >
            {isSaving ? 'Saving...' : 'Save'}
          </button>

          <button
            onClick={handleDeploy}
            disabled={isSaving || isDeploying}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-all hover:bg-blue-700 disabled:opacity-50"
          >
            {isDeploying ? 'Deploying...' : 'Deploy Live'}
          </button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar Controls */}
        <aside className={`${editMode === 'code' ? 'w-[600px]' : 'w-80'} flex flex-col overflow-hidden border-r border-gray-200 bg-gray-50`}>
          <div className="flex-1 overflow-y-auto p-6">
            {editMode === 'visual' ? (
              <div className="space-y-8">
                <section>
                  <h2 className="mb-4 text-sm font-bold uppercase tracking-wider text-gray-400">Template</h2>
                  <div className="space-y-4">
                    <TemplateSelector
                      selectedTemplateId={templateId}
                      onSelect={(id) => setTemplateId(id)}
                    />
                  </div>
                </section>

                <div className="h-px bg-gray-200" />

                <section>
                  <h2 className="mb-4 text-sm font-bold uppercase tracking-wider text-gray-400">Customization</h2>
                  <CustomizationPanel
                    customization={customization}
                    onChange={setCustomization}
                  />
                </section>
              </div>
            ) : (
              <div className="flex h-full flex-col space-y-4">
                <section className="flex-1 overflow-hidden">
                  <h2 className="mb-4 text-sm font-bold uppercase tracking-wider text-gray-400">Advanced Code Editor</h2>
                  <div className="h-[calc(100%-2rem)]">
                    <CodeEditor
                      code={advancedCode}
                      onChange={setAdvancedCode}
                      onReset={handleResetCode}
                      onLoadDefault={handleLoadDefault}
                    />
                  </div>
                </section>
              </div>
            )}
          </div>
        </aside>

        {/* Preview Area */}
        <main className="relative flex-1 bg-gray-100 p-8">
          <div className="flex h-full items-center justify-center">
            <div
              className={`relative h-full w-full overflow-hidden rounded-xl bg-white shadow-2xl transition-all duration-300 ${
                viewMode === 'mobile' ? 'max-w-[375px]' : 'max-w-full'
              }`}
            >
              {isPreviewLoading && (
                <div className="absolute inset-0 z-10 flex items-center justify-center bg-white/50 backdrop-blur-[1px]">
                  <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent"></div>
                </div>
              )}
              <iframe
                ref={iframeRef}
                className="h-full w-full border-none"
                title="Preview"
              />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
