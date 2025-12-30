'use client';

import { useState } from 'react';
import Editor from '@monaco-editor/react';
import { AdvancedCode } from '@/types/template';

interface CodeEditorProps {
  code: AdvancedCode;
  onChange: (code: AdvancedCode) => void;
  onReset?: () => void;
  onLoadDefault?: () => void;
}

type Tab = 'html' | 'css' | 'js';

export function CodeEditor({ code, onChange, onReset, onLoadDefault }: CodeEditorProps) {
  const [activeTab, setActiveTab] = useState<Tab>('html');

  const handleEditorChange = (value: string | undefined) => {
    onChange({
      ...code,
      [activeTab]: value || '',
    });
  };

  const getLanguage = (tab: Tab) => {
    switch (tab) {
      case 'html':
        return 'html';
      case 'css':
        return 'css';
      case 'js':
        return 'javascript';
      default:
        return 'html';
    }
  };

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-lg border border-gray-200 bg-white">
      <div className="flex items-center justify-between border-b border-gray-200 bg-gray-50 px-4">
        <div className="flex space-x-1 py-2">
          {(['html', 'css', 'js'] as Tab[]).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium uppercase transition-all ${
                activeTab === tab
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
        
        <div className="flex items-center space-x-4">
          {onLoadDefault && (
            <button
              onClick={onLoadDefault}
              className="text-xs font-medium text-blue-600 hover:text-blue-700"
            >
              Load from Template
            </button>
          )}
          
          {onReset && (
            <button
              onClick={onReset}
              className="text-xs font-medium text-red-600 hover:text-red-700"
            >
              Reset All
            </button>
          )}
        </div>
      </div>

      <div className="flex-1">
        <Editor
          height="100%"
          language={getLanguage(activeTab)}
          value={code[activeTab]}
          onChange={handleEditorChange}
          theme="vs-light"
          options={{
            minimap: { enabled: false },
            fontSize: 14,
            lineNumbers: 'on',
            scrollBeyondLastLine: false,
            automaticLayout: true,
            tabSize: 2,
            wordWrap: 'on',
          }}
        />
      </div>
      
      <div className="border-t border-gray-200 bg-yellow-50 p-3">
        <p className="text-xs text-yellow-800">
          <strong>Warning:</strong> Editing the code directly will override visual customizations for this project.
        </p>
      </div>
    </div>
  );
}
