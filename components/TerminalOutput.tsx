'use client';

import React from 'react';
import { Terminal, Loader2, AlertCircle } from 'lucide-react';

interface TerminalOutputProps {
    output: {
        stdout: string;
        stderr: string;
        exitCode: number;
    } | null;
    isRunning: boolean;
    onClear?: () => void;
    showHeader?: boolean;
}

export function TerminalOutput({ output, isRunning, onClear, showHeader = true }: TerminalOutputProps) {
    if (!output && !isRunning) {
        return (
            <div className="h-full flex flex-col items-center justify-center text-muted-foreground p-8 text-center">
                <Terminal className="w-8 h-8 mb-3 opacity-50" />
                <p className="text-sm">Run your code to see output here.</p>
            </div>
        );
    }

    return (
        <div className="h-full flex flex-col bg-slate-950 text-slate-300 font-mono text-sm">
            {showHeader && (
                <div className="flex items-center justify-between px-4 py-2 border-b border-slate-800 bg-slate-900/50">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-2">
                        <Terminal size={12} />
                        Terminal
                    </span>
                    {onClear && (
                        <button
                            onClick={onClear}
                            className="text-xs text-slate-500 hover:text-slate-300 transition-colors"
                        >
                            Clear
                        </button>
                    )}
                </div>
            )}

            <div className="flex-1 overflow-auto p-4 space-y-2 custom-scrollbar">
                {isRunning && (
                    <div className="flex items-center gap-2 text-blue-400">
                        <Loader2 className="w-3 h-3 animate-spin" />
                        <span>Running code...</span>
                    </div>
                )}

                {output && (
                    <>
                        {output.stdout && (
                            <pre className="whitespace-pre-wrap break-all text-slate-300">
                                {output.stdout}
                            </pre>
                        )}

                        {output.stderr && (
                            <div className="mt-2 pt-2 border-t border-slate-800/50">
                                <div className="flex items-center gap-2 text-red-400 mb-1">
                                    <AlertCircle size={12} />
                                    <span className="text-xs font-bold uppercase">Error Output</span>
                                </div>
                                <pre className="whitespace-pre-wrap break-all text-red-300/90">
                                    {output.stderr}
                                </pre>
                            </div>
                        )}

                        {!output.stdout && !output.stderr && !isRunning && (
                            <div className="text-slate-600 italic">
                                Process finished with exit code {output.exitCode} (no output)
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}
