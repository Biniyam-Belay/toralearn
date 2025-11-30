"use client";

import React, { useState, useEffect, useRef } from 'react';
import { SandpackProvider, SandpackLayout, SandpackCodeEditor, SandpackPreview, useActiveCode, useSandpack } from '@codesandbox/sandpack-react';
import { saveProjectFile } from '@/app/actions';
import { RefreshCw, Play, Terminal } from 'lucide-react';
import { useEditorContent } from '@/contexts/EditorContentContext';

interface CodeEditorProps {
  files?: { [key: string]: string };
  projectId?: number;
}

function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}

const PreviewHeader = () => {
  const { dispatch } = useSandpack();

  return (
    <div className="h-10 px-4 border-b border-slate-200 bg-slate-50/50 backdrop-blur-sm flex items-center justify-between shrink-0">
      <div className="flex items-center gap-2 text-[11px] font-bold text-slate-400 uppercase tracking-widest select-none">
        <Terminal size={14} />
        <span>Console / Preview</span>
      </div>
      <div className="flex items-center gap-1">
        <button
          onClick={() => dispatch({ type: 'refresh' })}
          className="flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-semibold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-md transition-colors border border-indigo-100"
        >
          <Play size={10} className="fill-current" />
          RUN
        </button>
        <div className="w-px h-3 bg-slate-200 mx-2" />
        <button
          onClick={() => dispatch({ type: 'refresh' })}
          className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-md transition-colors"
          title="Refresh"
        >
          <RefreshCw size={12} />
        </button>
      </div>
    </div>
  );
};

const PYTHON_HIDDEN_FILES = {
  '/index.html': {
    code: `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: sans-serif; padding: 20px; color: #334155; }
    h1 { font-size: 1.2rem; color: #475569; }
    p { font-size: 0.9rem; }
  </style>
</head>
<body>
  <div id="app"></div>
  <h1>Python Environment</h1>
  <p>This is a Python coding exercise. The code editor on the left contains your Python files.</p>
  <p><em>Note: Browser-based Python execution is simulated. Check the "Output / Preview" console for results.</em></p>
</body>
</html>
    `,
    hidden: true,
  },
  '/index.js': {
    code: `// This file is hidden and does nothing to prevent errors in the vanilla template.`,
    hidden: true,
  }
};

const JS_HIDDEN_FILES = {
  '/index.html': {
    code: `
<!DOCTYPE html>
<html>
<head>
  <title>Parcel Sandbox</title>
  <meta charset="UTF-8" />
  <script>
    // Shim window.print to prevent browser print dialog
    window.print = (...args) => {
      console.log('[Print Output]:', ...args);
    };
  </script>
  <style>
    body { font-family: sans-serif; padding: 20px; }
  </style>
</head>
<body>
  <div id="app"></div>
  <script src="index.js"></script>
</body>
</html>
    `,
    hidden: true,
  },
  '/index.js': {
    code: `console.log("Ready to code!");`,
    hidden: true,
  }
};

const CodeEditor: React.FC<CodeEditorProps> = ({ files, projectId }) => {
  const { lessonFiles } = useEditorContent() as any;
  const effectiveFiles = files || lessonFiles || {};

  const isPython = Object.keys(effectiveFiles).some(file => file.endsWith('.py'));
  const mergedFiles = isPython ? { ...PYTHON_HIDDEN_FILES, ...effectiveFiles } : { ...JS_HIDDEN_FILES, ...effectiveFiles };

  return (
    <SandpackProvider
      template="vanilla"
      files={mergedFiles}
      theme={{
        colors: {
          surface1: '#ffffff',
          surface2: '#f8fafc',
          surface3: '#f1f5f9',
          clickable: '#64748b',
          base: '#334155',
          disabled: '#94a3b8',
          hover: '#e2e8f0',
          accent: '#4f46e5',
          error: '#ef4444',
          errorSurface: '#fef2f2',
        },
        syntax: {
          plain: '#334155',
          comment: { color: '#94a3b8', fontStyle: 'italic' },
          keyword: '#db2777',
          tag: '#4f46e5',
          punctuation: '#64748b',
          definition: '#0f172a',
          property: '#4f46e5',
          static: '#0f172a',
          string: '#16a34a',
        },
        font: {
          body: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
          mono: '"JetBrains Mono", "Fira Code", monospace',
          size: '14px',
          lineHeight: '1.5',
        },
      }}
    >
      <SandpackLayout className="!flex !flex-col !w-full !rounded-none !border-0 bg-white">
        <div className="relative">
          <SandpackCodeEditor style={{ height: 'auto', minHeight: '60vh' }} showTabs />
        </div>
        {projectId && <AutoSave projectId={projectId} />}
        <div className="h-[300px] bg-white border-t border-slate-200 flex flex-col shrink-0 z-10 shadow-[0_-4px_20px_rgba(0,0,0,0.02)]">
          <PreviewHeader />
          <SandpackPreview
            style={{ height: '100%', flex: 1 }}
            showOpenInCodeSandbox={false}
            showRefreshButton={false}
          />
        </div>
      </SandpackLayout>
    </SandpackProvider>
  );
};

const AutoSave: React.FC<{ projectId: number }> = ({ projectId }) => {
  const { sandpack } = useSandpack();
  const { files } = sandpack;
  const { setFileContents } = useEditorContent();

  useEffect(() => {
    const contentOnly = Object.entries(files).reduce((acc, [path, file]) => {
      acc[path] = file.code;
      return acc;
    }, {} as Record<string, string>);
    setFileContents(JSON.stringify(contentOnly));
  }, [files, setFileContents]);

  const activeState: any = useActiveCode();
  const code = activeState?.code ?? '';
  const activeFile = activeState?.activeFile ?? activeState?.sandpack?.activeFile ?? null;

  const debouncedCode = useDebounce(code, 1000);
  const debouncedActiveFile = useDebounce(activeFile, 1000);

  useEffect(() => {
    if (projectId && debouncedActiveFile && debouncedCode) {
      console.log(`[AutoSave] Debounced save triggered for Project: ${projectId}, File: ${debouncedActiveFile}`);
      saveProjectFile(projectId, debouncedActiveFile, debouncedCode);
    }
  }, [projectId, debouncedActiveFile, debouncedCode]);

  return null;
};

export default CodeEditor;
