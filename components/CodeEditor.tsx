"use client";

import React, { useState, useEffect, useRef } from 'react';
import { SandpackProvider, SandpackLayout, SandpackCodeEditor, SandpackPreview, SandpackConsole, SandpackFileExplorer, useActiveCode, useSandpack } from '@codesandbox/sandpack-react';
import { saveProjectFile } from '@/app/actions';
import { RefreshCw, Play, Terminal, Sidebar, PanelBottom, Maximize2, Minimize2, FilePlus } from 'lucide-react';
import { useEditorContent } from '@/contexts/EditorContentContext';
import { useTheme } from 'next-themes';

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

const lightTheme = {
  colors: {
    surface1: '#ffffff',
    surface2: '#f8fafc',
    surface3: '#f1f5f9',
    clickable: '#64748b',
    base: '#334155',
    disabled: '#94a3b8',
    hover: '#e2e8f0',
    accent: '#0f172a', // changed to primary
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
};

const darkTheme = {
  colors: {
    surface1: '#020617', // slate-950
    surface2: '#0f172a', // slate-900
    surface3: '#1e293b', // slate-800
    clickable: '#94a3b8', // slate-400
    base: '#f8fafc',     // slate-50
    disabled: '#475569', // slate-600
    hover: '#334155',    // slate-700
    accent: '#f8fafc',   // slate-50 (primary-foreground equivalent or close)
    error: '#ef4444',
    errorSurface: '#450a0a',
  },
  syntax: {
    plain: '#f8fafc',
    comment: { color: '#64748b', fontStyle: 'italic' },
    keyword: '#f472b6',
    tag: '#818cf8',
    punctuation: '#94a3b8',
    definition: '#f8fafc',
    property: '#818cf8',
    static: '#f8fafc',
    string: '#4ade80',
  },
  font: {
    body: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
    mono: '"JetBrains Mono", "Fira Code", monospace',
    size: '14px',
    lineHeight: '1.5',
  },
};

const PreviewHeader = () => {
  const { dispatch } = useSandpack();

  return (
    <div className="h-10 px-4 border-b border-border bg-muted/50 backdrop-blur-sm flex items-center justify-between shrink-0">
      <div className="flex items-center gap-2 text-[11px] font-bold text-muted-foreground uppercase tracking-widest select-none">
        <Terminal size={14} />
        <span>Console / Preview</span>
      </div>
      <div className="flex items-center gap-1">
        <button
          onClick={() => dispatch({ type: 'refresh' })}
          className="flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-semibold text-primary bg-primary/10 hover:bg-primary/20 rounded-md transition-colors border border-primary/10"
        >
          <Play size={10} className="fill-current" />
          RUN
        </button>
        <div className="w-px h-3 bg-border mx-2" />
        <button
          onClick={() => dispatch({ type: 'refresh' })}
          className="p-1.5 text-muted-foreground hover:text-foreground hover:bg-muted rounded-md transition-colors"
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
    body { font-family: sans-serif; padding: 20px; color: #334155; background: #fff; }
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

const FileExplorerToolbar = () => {
  const { sandpack } = useSandpack();
  const [isCreating, setIsCreating] = useState(false);
  const [fileName, setFileName] = useState('');

  const handleCreate = () => {
    if (!fileName.trim()) {
      setIsCreating(false);
      return;
    }

    // Simple validation: ensure it starts with / if not present (Sandpack usually handles relative paths, but root is safe)
    const path = fileName.startsWith('/') ? fileName : `/${fileName}`;

    // Add file with empty content
    sandpack.addFile({
      [path]: {
        code: '',
      }
    });

    // Open the new file
    sandpack.openFile(path);

    setFileName('');
    setIsCreating(false);
  };

  return (
    <div className="flex flex-col border-b border-border bg-muted/30">
      <div className="p-3 flex items-center justify-between group">
        <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest select-none">Explorer</span>
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={() => setIsCreating(true)}
            className="p-1 hover:bg-muted rounded text-muted-foreground hover:text-foreground transition-colors"
            title="New File"
          >
            <FilePlus size={14} />
          </button>
        </div>
      </div>

      {isCreating && (
        <div className="px-3 pb-2 animate-in slide-in-from-top-1 duration-200">
          <div className="flex items-center gap-1 bg-background border border-primary rounded px-2 py-1 shadow-sm">
            <FilePlus size={12} className="text-muted-foreground" />
            <input
              autoFocus
              type="text"
              value={fileName}
              onChange={(e) => setFileName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleCreate();
                if (e.key === 'Escape') setIsCreating(false);
              }}
              onBlur={() => {
                // Optional: Auto-cancel on blur or auto-create. Let's auto-cancel to avoid accidental creations.
                setIsCreating(false);
              }}
              placeholder="filename.js"
              className="w-full text-xs bg-transparent outline-none text-foreground placeholder:text-muted-foreground"
            />
          </div>
        </div>
      )}
    </div>
  );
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

const TEMPLATES = [
  { id: 'vanilla', name: 'Vanilla JS', icon: '⚡️' },
  { id: 'react', name: 'React', icon: '⚛️' },
  { id: 'vue', name: 'Vue', icon: '💚' },
  { id: 'svelte', name: 'Svelte', icon: '🔥' },
  { id: 'angular', name: 'Angular', icon: '🅰️' },
  { id: 'node', name: 'Node.js', icon: '🟢' },
  { id: 'vanilla-ts', name: 'TypeScript', icon: '📘' }
];

const CodeEditor: React.FC<CodeEditorProps> = ({ files, projectId }) => {
  const { lessonFiles } = useEditorContent() as any;
  const effectiveFiles = files || lessonFiles || {};
  const { theme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  // Initial detection
  const detectTemplate = () => {
    if (Object.keys(effectiveFiles).some(f => f.endsWith('.py'))) return 'vanilla';
    if (Object.keys(effectiveFiles).some(f => f.endsWith('.tsx') || f.endsWith('.jsx'))) return 'react';
    if (Object.keys(effectiveFiles).some(f => f.endsWith('.vue'))) return 'vue';
    if (Object.keys(effectiveFiles).some(f => f.endsWith('.svelte'))) return 'svelte';
    if (Object.keys(effectiveFiles).some(f => f.endsWith('.ts'))) return 'vanilla-ts';
    return 'vanilla';
  };

  const [activeTemplate, setActiveTemplate] = useState<any>(detectTemplate());

  // Update template if files change externally (e.g. new lesson loaded)
  useEffect(() => {
    setActiveTemplate(detectTemplate());
  }, [effectiveFiles]);

  // Default boilerplates for manual switching
  const DEFAULT_FILES: Record<string, any> = {
    react: {
      '/App.tsx': {
        code: `export default function App() {
  return (
    <div style={{ fontFamily: "system-ui, sans-serif", padding: "20px" }}>
      <h1>Hello React</h1>
      <p>Start editing to see some magic happen!</p>
    </div>
  );
}`,
      },
    },
    svelte: {
      '/App.svelte': {
        code: `<script>
  let name = 'world';
</script>

<h1>Hello {name}!</h1>

<style>
  h1 {
    color: #ff3e00;
  }
</style>`,
      },
    },
    vue: {
      '/App.vue': {
        code: `<template>
  <h1>Hello Vue!</h1>
</template>

<script>
export default {
  name: 'App',
};
</script>

<style>
  h1 {
    font-family: sans-serif;
  }
</style>`,
      },
    },
    angular: {
      '/src/app/app.component.ts': {
        code: `import { Component } from "@angular/core";

@Component({
  selector: "app-root",
  template: "<h1>Hello Angular!</h1>",
  styles: []
})
export class AppComponent {}`,
      },
    },
  };

  const isPython = Object.keys(effectiveFiles).some(file => file.endsWith('.py'));

  // Smart merge: If we are in a specific template but don't have matching files, use defaults.
  let mergedFiles = isPython ? { ...PYTHON_HIDDEN_FILES, ...effectiveFiles } : { ...effectiveFiles };

  // If manual switch to React/Svelte/Vue/Angular and no relevant files exist, load defaults
  if (activeTemplate === 'react' && !Object.keys(effectiveFiles).some(f => f.endsWith('.tsx') || f.endsWith('.jsx'))) {
    mergedFiles = DEFAULT_FILES.react;
  } else if (activeTemplate === 'svelte' && !Object.keys(effectiveFiles).some(f => f.endsWith('.svelte'))) {
    mergedFiles = DEFAULT_FILES.svelte;
  } else if (activeTemplate === 'vue' && !Object.keys(effectiveFiles).some(f => f.endsWith('.vue'))) {
    mergedFiles = DEFAULT_FILES.vue;
  } else if (activeTemplate === 'angular' && !Object.keys(effectiveFiles).some(f => f.endsWith('.ts'))) {
    mergedFiles = DEFAULT_FILES.angular;
  }

  const [isFullScreen, setIsFullScreen] = useState(false);
  const [showFileExplorer, setShowFileExplorer] = useState(true);
  const [showPreview, setShowPreview] = useState(true);

  // Toggle Full Screen
  const toggleFullScreen = () => setIsFullScreen(!isFullScreen);

  const currentTheme = mounted && theme === 'dark' ? darkTheme : lightTheme;

  return (
    <SandpackProvider
      key={activeTemplate}
      template={activeTemplate}
      files={mergedFiles}
      theme={currentTheme}
    >
      <div className={isFullScreen ? "fixed inset-0 z-[100] bg-background flex flex-col" : "h-full flex flex-col relative"}>
        <SandpackLayout className="!flex !flex-col !w-full !h-full !rounded-none !border-0 bg-background">
          {/* Toolbar */}
          <div className="h-10 border-b border-border flex items-center justify-between px-4 bg-background shrink-0">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Env:</span>
                <select
                  value={activeTemplate}
                  onChange={(e) => setActiveTemplate(e.target.value)}
                  className="text-xs font-medium text-foreground bg-muted/30 border border-border rounded-md px-2 py-1 outline-none focus:border-primary focus:ring-1 focus:ring-primary cursor-pointer"
                >
                  {TEMPLATES.map(t => (
                    <option key={t.id} value={t.id}>{t.icon} {t.name}</option>
                  ))}
                </select>
              </div>

              <div className="w-px h-4 bg-border" />

              <button
                onClick={() => setShowFileExplorer(!showFileExplorer)}
                className={`p-1.5 rounded-md transition-colors ${showFileExplorer ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'}`}
                title="Toggle File Explorer"
              >
                <Sidebar size={14} />
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowPreview(!showPreview)}
                className={`p-1.5 rounded-md transition-colors ${showPreview ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'}`}
                title="Toggle Preview/Console"
              >
                <PanelBottom size={14} />
              </button>
              <div className="w-px h-4 bg-border" />
              <button
                onClick={toggleFullScreen}
                className="p-1.5 text-muted-foreground hover:text-foreground hover:bg-muted/50 rounded-md transition-colors"
                title={isFullScreen ? "Exit Full Screen" : "Full Screen"}
              >
                {isFullScreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
              </button>
            </div>
          </div>

          <div className="relative flex-1 flex overflow-hidden">
            {showFileExplorer && (
              <div className="w-[220px] border-r border-border bg-muted/10 flex flex-col shrink-0 transition-all duration-300">
                <FileExplorerToolbar />
                <div className="flex-1 overflow-y-auto">
                  <SandpackFileExplorer autoHiddenFiles={true} />
                </div>
              </div>
            )}
            <div className="flex-1 overflow-hidden relative h-full flex flex-col">
              <SandpackCodeEditor style={{ height: '100%', flex: 1 }} showTabs={true} closableTabs={true} />
            </div>
          </div>

          {projectId && <AutoSave projectId={projectId} />}

          {showPreview && (
            <div className="h-[300px] bg-background border-t border-border flex flex-col shrink-0 z-10 shadow-[0_-4px_20px_rgba(0,0,0,0.02)] transition-all duration-300">
              <PreviewHeader />
              <div className="flex-1 relative flex">
                <div className="flex-1 border-r border-border relative">
                  <SandpackPreview
                    style={{ height: '100%' }}
                    showOpenInCodeSandbox={false}
                    showRefreshButton={false}
                    showNavigator={true}
                  />
                </div>
                <div className="flex-1 relative bg-muted/10">
                  <SandpackConsole style={{ height: '100%' }} />
                </div>
              </div>
            </div>
          )}
        </SandpackLayout>
      </div>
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