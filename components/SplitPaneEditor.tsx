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
                <Panel defaultSize={30} minSize={20} className="bg-background border-r border-border">
                    <div className="h-full overflow-y-auto p-6 no-scrollbar">
                        <div className="prose dark:prose-invert prose-sm max-w-none 
              prose-headings:font-bold prose-headings:tracking-tight prose-headings:text-foreground 
              prose-p:text-muted-foreground prose-p:leading-relaxed 
              prose-code:text-primary prose-code:bg-primary/10 prose-code:px-1 prose-code:rounded
              prose-pre:bg-muted prose-pre:shadow-sm
            ">
                            <h1 className="text-2xl font-bold text-foreground mb-4">{lesson.title}</h1>
                            <Markdown content={lesson.content || lesson.description} variant="lesson" />
                        </div>
                    </div>
                </Panel>

                <PanelResizeHandle className="w-1 bg-muted hover:bg-primary/50 transition-colors flex items-center justify-center group cursor-col-resize">
                    <div className="h-8 w-1 rounded-full bg-border group-hover:bg-primary-foreground/50 transition-colors" />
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
