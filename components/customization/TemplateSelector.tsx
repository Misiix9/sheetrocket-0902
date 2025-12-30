'use client';

import { getAllTemplates } from '@/lib/config/templates';

interface TemplateSelectorProps {
  selectedTemplateId: string;
  onSelect: (templateId: string) => void;
}

export const TemplateSelector = ({ selectedTemplateId, onSelect }: TemplateSelectorProps) => {
  const templates = getAllTemplates();

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {templates.map((template) => {
        const isSelected = selectedTemplateId === template.id;
        return (
          <button
            key={template.id}
            onClick={() => onSelect(template.id)}
            className={`flex flex-col overflow-hidden rounded-xl border-2 text-left transition-all ${
              isSelected
                ? 'border-blue-600 ring-2 ring-blue-600/20'
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <div className="aspect-video bg-gray-100 p-4">
              <div className="flex h-full w-full items-center justify-center rounded border-2 border-dashed border-gray-300 bg-white">
                <span className="text-xs text-gray-400">Preview: {template.name}</span>
              </div>
            </div>
            <div className="p-4">
              <h4 className="font-semibold text-gray-900">{template.name}</h4>
              <p className="mt-1 text-xs text-gray-500 line-clamp-2">
                {template.description}
              </p>
            </div>
          </button>
        );
      })}
    </div>
  );
};
