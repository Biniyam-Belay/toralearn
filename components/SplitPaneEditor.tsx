"use client";

import React from 'react';
import { Panel, PanelGroup, PanelResizeHandle } from 'react-resizable-panels';
import { Markdown } from '@/components/Markdown';
import CodeEditor from '@/components/CodeEditor';
import { GripVertical } from 'lucide-react';

interface SplitPaneEditorProps {
    projectId: number;
    lesson: any;
    initialFiles: Record<string, string>;
}

const SplitPaneEditor: React.FC<SplitPaneEditorProps> = ({ projectId, lesson, initialFiles }) => {
    return (
        <div className="h-full w-full">
            <PanelGroup direction="horizontal" autoSaveId="split-pane-layout">
                <Panel defaultSize={30} minSize={20} className="bg-white border-r border-slate-200">
                    <div className="h-full overflow-y-auto p-6 no-scrollbar">
                        <div className="prose prose-slate prose-sm max-w-none 
              prose-headings:font-bold prose-headings:tracking-tight prose-headings:text-slate-900 
              prose-p:text-slate-600 prose-p:leading-relaxed 
              prose-code:text-indigo-600 prose-code:bg-indigo-50 prose-code:px-1 prose-code:rounded
              prose-pre:bg-[#1e1e1e] prose-pre:shadow-sm
            ">
                            <h1 className="text-2xl font-bold text-slate-900 mb-4">{lesson.title}</h1>
                            <Markdown content={lesson.content || lesson.description} variant="lesson" />
                        </div>
                    </div>
                </Panel>

                <PanelResizeHandle className="w-1 bg-slate-100 hover:bg-indigo-500/50 transition-colors flex items-center justify-center group cursor-col-resize">
                    <div className="h-8 w-1 rounded-full bg-slate-300 group-hover:bg-white/50 transition-colors" />
                </PanelResizeHandle>

                <Panel minSize={30}>
                    <div className="h-full flex flex-col">
                        <CodeEditor projectId={projectId} files={initialFiles} />
                    </div>
                </Panel>
            </PanelGroup>
        </div>
    );
};

export default SplitPaneEditor;
