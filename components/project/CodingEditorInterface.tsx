'use client';

import React, { useState, useEffect } from 'react';
import {
    SandpackProvider,
    SandpackLayout,
    SandpackCodeEditor,
    SandpackPreview,
    SandpackConsole,
    useActiveCode,
    useSandpack,
    SandpackFileExplorer
} from '@codesandbox/sandpack-react';
import {
    Play,
    RotateCcw,
    Eye,
    EyeOff,
    Clock,
    ChevronLeft,
    Terminal,
    Loader2,
    Trophy,
    Zap,
    LayoutTemplate,
    Code2,
    MonitorPlay,
    CheckCircle2,
    XCircle,
    FolderOpen
} from 'lucide-react';
import Link from 'next/link';
import { Challenge } from '@/lib/interview-data';
import { Markdown } from '@/components/Markdown';
import { runCode } from '@/app/actions';

import { TerminalOutput } from '@/components/TerminalOutput';
import { Panel, PanelGroup, PanelResizeHandle } from 'react-resizable-panels';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import Confetti from '@/components/gen-ui/Confetti';

// --- Theme Configuration ---
const lightTheme = {
    colors: {
        surface1: '#ffffff',
        surface2: '#f5f5f5',
        surface3: '#ebebeb',
        clickable: '#111111',
        base: '#111111',
        disabled: '#999999',
        hover: '#f0f0f0',
        accent: '#CCFF00',
        error: '#ff453a',
        errorSurface: '#ffeeee',
    },
    syntax: {
        plain: '#111111',
        comment: { color: '#888888', fontStyle: 'italic' as const },
        keyword: '#0055cc',
        tag: '#0055cc',
        punctuation: '#333333',
        definition: '#111111',
        property: '#008800',
        static: '#0055cc',
        string: '#aa5500',
    },
    font: {
        body: 'Inter, sans-serif',
        mono: '"JetBrains Mono", monospace',
        size: '14px',
        lineHeight: '1.5',
    },
};

// --- Sub-Components ---

const RunButton = ({ isRunning, onClick, isWeb }: { isRunning: boolean, onClick: () => void, isWeb: boolean }) => (
    <button
        onClick={onClick}
        disabled={isRunning}
        className={`
            flex items-center gap-2 px-4 py-2 rounded-full font-bold text-sm transition-all shadow-sm active:scale-95
            ${isRunning
                ? 'bg-black/[0.04] text-[#111]/40 cursor-not-allowed'
                : 'bg-white border border-black/[0.04] text-[#111] hover:bg-black/[0.02]'
            }
        `}
    >
        {isRunning ? <Loader2 size={14} className="animate-spin" /> : <Play size={14} fill="currentColor" />}
        <span>{isRunning ? 'Running...' : isWeb ? 'Refresh Preview' : 'Run Code'}</span>
    </button>
);

const SubmitButton = ({ isSubmitting, onClick }: { isSubmitting: boolean, onClick: () => void }) => (
    <button
        onClick={onClick}
        disabled={isSubmitting}
        className={`
            flex items-center gap-2 px-6 py-2.5 rounded-full font-bold text-[13px] tracking-wide transition-all ml-2 shadow-sm active:scale-95
            ${isSubmitting
                ? 'bg-[#111]/50 text-white/50 cursor-not-allowed'
                : 'bg-[#111] text-white hover:bg-[#333]'
            }
        `}
    >
        {isSubmitting ? <Loader2 size={14} className="animate-spin" /> : <CheckCircle2 size={14} />}
        <span>{isSubmitting ? 'Verifying...' : 'Submit Solution'}</span>
    </button>
);

const TerminalPanel = ({ output, isRunning, onClear }: { output: any, isRunning: boolean, onClear: () => void }) => {
    if (!output && !isRunning) {
        return (
            <div className="flex flex-col items-center justify-center h-full text-[#111]/30 gap-3 bg-white">
                <div className="w-12 h-12 rounded-full bg-black/[0.02] flex items-center justify-center border border-black/[0.04]">
                    <Terminal size={20} />
                </div>
                <p className="text-[11px] font-bold uppercase tracking-widest text-[#111]/40">Ready to Execute</p>
            </div>
        );
    }

    return (
        <div className="h-full flex flex-col bg-white">
            <div className="flex items-center justify-between px-4 py-3 border-b border-black/[0.04] bg-black/[0.02]">
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#111]/40 flex items-center gap-2">
                    <Terminal size={12} /> Output
                </span>
                <button onClick={onClear} className="text-[10px] font-bold uppercase tracking-widest text-[#111]/40 hover:text-[#111] transition-colors">Clear</button>
            </div>
            <div className="flex-1 overflow-hidden p-0 relative">
                <TerminalOutput output={output} isRunning={isRunning} onClear={onClear} showHeader={false} />
            </div>
        </div>
    );
};

interface CodingEditorInterfaceProps {
    challenge: Challenge;
    trackId: string;
    onSubmitAction: (trackId: string, challengeId: string, code: string) => Promise<{ passed: boolean; feedback: string; }>;
    getChallengeStatus: (challengeId: string) => Promise<{ status: string | null }>;
    returnPath: string;
}

const EditorControls = ({
    challenge,
    trackId,
    isWeb,
    onResult,
    onRunning,
    isRunning,
    onSubmit
}: {
    challenge: Challenge,
    trackId: string,
    isWeb: boolean,
    onResult: (res: any) => void,
    onRunning: (val: boolean) => void,
    isRunning: boolean,
    onSubmit: (code: string) => void
}) => {
    const { sandpack } = useSandpack();
    const { code } = useActiveCode();
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleRun = async () => {
        if (isWeb) {
            sandpack.runSandpack();
            return;
        }

        onRunning(true);
        onResult(null);
        try {
            const result = await runCode(challenge.type, code);
            onResult(result);
        } catch (e: any) {
            onResult({ stdout: '', stderr: e.message, exitCode: 1 });
        } finally {
            onRunning(false);
        }
    };

    const handleSubmit = async () => {
        setIsSubmitting(true);
        try {
            const payload = JSON.stringify(sandpack.files);
            await onSubmit(payload);
        } catch (error) {
            console.error("Submission failed:", error);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="h-16 border-t border-black/[0.04] bg-white px-4 flex items-center justify-between shrink-0 shadow-[0_-4px_10px_rgba(0,0,0,0.02)] relative z-10">
            <div className="flex items-center gap-2">
                <button
                    onClick={() => sandpack.resetFile(sandpack.activeFile)}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold text-[#111]/50 hover:text-[#111] hover:bg-black/[0.04] transition-colors"
                    title="Reset Code"
                >
                    <RotateCcw size={14} />
                    <span>Reset</span>
                </button>
            </div>

            <div className="flex items-center">
                <RunButton isRunning={isRunning} onClick={handleRun} isWeb={isWeb} />
                <SubmitButton isSubmitting={isSubmitting} onClick={handleSubmit} />
            </div>
        </div>
    );
};

export default function CodingEditorInterface({
    challenge,
    trackId,
    onSubmitAction,
    getChallengeStatus,
    returnPath
}: CodingEditorInterfaceProps) {
    const [showAnswer, setShowAnswer] = useState(false);
    const [isRunning, setIsRunning] = useState(false);
    const [executionResult, setExecutionResult] = useState<any>(null);
    const [status, setStatus] = useState<string | null>(null);
    const [showFileExplorer, setShowFileExplorer] = useState(true);

    const [showSuccessModal, setShowSuccessModal] = useState(false);
    const [showFailModal, setShowFailModal] = useState(false);
    const [feedback, setFeedback] = useState("");

    useEffect(() => {
        getChallengeStatus(challenge.id).then(res => {
            if (res.status) setStatus(res.status);
        });
    }, [challenge.id, getChallengeStatus]);

    const isWeb = challenge.type === 'react' || challenge.type === 'javascript';
    const template = challenge.type === 'react' ? 'react-ts' : 'vanilla';

    const files = React.useMemo(() => {
        if (challenge.type === 'react') {
            try {
                const parsed = JSON.parse(challenge.starterCode || '{}');
                if (typeof parsed === 'object' && parsed !== null) {
                    const safeFiles: Record<string, string> = {};
                    for (const [key, value] of Object.entries(parsed)) {
                        if (typeof value === 'string') {
                            safeFiles[key] = value;
                        } else if (typeof value === 'object' && value !== null) {
                            safeFiles[key] = 'content' in value
                                ? String((value as any).content)
                                : JSON.stringify(value, null, 2);
                        } else {
                            safeFiles[key] = String(value);
                        }
                    }
                    if (Object.keys(safeFiles).length === 0) {
                        return { '/App.tsx': '// No code generated' };
                    }
                    return safeFiles;
                }
            } catch (e) {
                // Fallback
            }
            return {
                '/App.tsx': challenge.starterCode || '',
            };
        } else {
            return {
                '/main.py': challenge.starterCode || '',
            };
        }
    }, [challenge.type, challenge.starterCode]);

    const options = React.useMemo(() => ({
        visibleFiles: challenge.type === 'react'
            ? Object.keys(files)
            : ['/main.py'],
        activeFile: challenge.type === 'react' ? '/App.tsx' : '/main.py',
    }), [challenge.type, files]);

    const handleSubmit = async (code: string) => {
        try {
            const result = await onSubmitAction(trackId, challenge.id, code);

            setFeedback(result.feedback);

            if (result.passed) {
                setStatus('completed');
                setShowSuccessModal(true);
            } else {
                setShowFailModal(true);
            }
        } catch (error: any) {
            console.error("Action failed:", error);
            setFeedback(error.message || "An unexpected error occurred. Please try again.");
            setShowFailModal(true);
        }
    };

    return (
        <div className="h-screen flex flex-col bg-[var(--background)] text-[#111] overflow-hidden font-sans selection:bg-[#CCFF00]/30">
            {/* Top Bar */}
            <header className="h-14 border-b border-black/[0.04] bg-white flex items-center px-4 shrink-0 z-50">
                <Link href={returnPath} className="flex items-center gap-2 text-[13px] font-bold text-[#111]/50 hover:text-[#111] transition-colors group">
                    <div className="w-7 h-7 rounded-full bg-black/[0.02] flex items-center justify-center group-hover:bg-black/[0.04] transition-colors">
                        <ChevronLeft size={14} />
                    </div>
                    <span>Back</span>
                </Link>
                <div className="mx-4 w-px h-4 bg-black/[0.04]" />
                <div className="flex items-center gap-2">
                    <span className="text-[15px] font-bold text-[#111] tracking-tight">{challenge.title}</span>
                    {status === 'completed' && (
                        <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-600 text-[10px] font-bold border border-emerald-100 flex items-center gap-1 uppercase tracking-widest">
                            <CheckCircle2 size={12} /> COMPLETED
                        </span>
                    )}
                </div>
            </header>

            {/* 3-Column Resizable Layout */}
            <div className="flex-1 min-h-0 relative">
                <SandpackProvider
                    template={template}
                    files={files}
                    theme={lightTheme}
                    options={options}
                    className="h-full w-full block"
                    style={{ height: '100%' }}
                >
                    <PanelGroup direction="horizontal" autoSaveId="challenge-layout-v3" className="h-full w-full">

                        {/* Col 1: Challenge Details */}
                        <Panel defaultSize={25} minSize={20} maxSize={40} className="flex flex-col bg-white border-r border-black/[0.04] h-full overflow-hidden">
                            <div className="h-full overflow-y-auto custom-scrollbar">
                                {/* Hero Header */}
                                <div className="p-6 border-b border-black/[0.04] sticky top-0 z-10 bg-white">
                                    <div className="flex items-center gap-2 mb-4 flex-wrap">
                                        <span className={`
                                            px-2.5 py-1 rounded-sm text-[10px] font-bold uppercase tracking-widest border
                                            ${challenge.difficulty === 'Easy' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' :
                                                challenge.difficulty === 'Medium' ? 'bg-yellow-50 text-yellow-600 border-yellow-100' :
                                                    'bg-rose-50 text-rose-600 border-rose-100'}
                                        `}>
                                            {challenge.difficulty}
                                        </span>
                                        <span className="text-[10px] font-bold uppercase tracking-widest text-[#111]/50 flex items-center gap-1 bg-black/[0.02] px-2.5 py-1 rounded-sm border border-black/[0.04]">
                                            <Clock size={12} /> {challenge.timeLimit} mins
                                        </span>
                                        {challenge.tags && challenge.tags.map(tag => (
                                            <span key={tag} className="text-[10px] font-bold uppercase tracking-widest text-[#111]/50 bg-black/[0.02] px-2.5 py-1 rounded-sm border border-black/[0.04]">
                                                {tag}
                                            </span>
                                        ))}
                                    </div>
                                    <h1 className="text-2xl font-bold text-[#111] mb-2 tracking-tight leading-tight">{challenge.title}</h1>
                                    <div className="flex items-center gap-4 text-[12px] font-bold text-[#111]/60 mt-4">
                                        <span className="flex items-center gap-1.5"><Trophy size={14} className="text-[#111]" /> {challenge.xp || 50} XP</span>
                                        <span className="flex items-center gap-1.5"><Zap size={14} className="text-[#CCFF00]" /> Interview Ready</span>
                                    </div>
                                </div>

                                {/* Description */}
                                <div className="p-6">
                                    <div className="flex items-center gap-2 mb-4 text-[11px] font-bold uppercase tracking-widest text-[#111]/40">
                                        <LayoutTemplate size={14} />
                                        Description
                                    </div>
                                    <div className="prose prose-sm max-w-none prose-headings:font-bold prose-headings:text-[#111] prose-p:text-[#111]/70 prose-p:leading-relaxed prose-code:text-[#111] prose-code:bg-black/[0.04] prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-code:before:content-none prose-code:after:content-none prose-strong:text-[#111]">
                                        <Markdown content={challenge.description} />
                                    </div>

                                    {/* Hints Section */}
                                    {challenge.hints && challenge.hints.length > 0 && (
                                        <div className="mt-10">
                                            <div className="flex items-center gap-2 mb-4 text-[11px] font-bold uppercase tracking-widest text-[#111]/40">
                                                <Zap size={14} className="text-[#CCFF00]" /> Hints
                                            </div>
                                            <div className="space-y-2">
                                                {challenge.hints.map((hint, i) => (
                                                    <details key={i} className="group bg-white border border-black/[0.04] rounded-xl overflow-hidden shadow-sm">
                                                        <summary className="flex items-center justify-between px-4 py-3.5 cursor-pointer hover:bg-black/[0.02] transition-colors text-[13px] font-bold text-[#111]/70 select-none">
                                                            <span>Hint {i + 1}</span>
                                                            <ChevronLeft size={14} className="group-open:-rotate-90 transition-transform text-[#111]/40" />
                                                        </summary>
                                                        <div className="px-4 py-4 border-t border-black/[0.04] text-[13px] font-medium text-[#111]/60 leading-relaxed bg-black/[0.01]">
                                                            {hint}
                                                        </div>
                                                    </details>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {/* Solution Section */}
                                    <div className="mt-10 pt-8 border-t border-black/[0.04]">
                                        <button
                                            onClick={() => setShowAnswer(!showAnswer)}
                                            className="w-full flex items-center justify-between group"
                                        >
                                            <span className="text-[11px] font-bold uppercase tracking-widest text-[#111]/40 group-hover:text-[#111] transition-colors">Solution Reference</span>
                                            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-[#111] group-hover:underline">
                                                {showAnswer ? <EyeOff size={14} /> : <Eye size={14} />}
                                                {showAnswer ? 'Hide Code' : 'Reveal Code'}
                                            </div>
                                        </button>

                                        {showAnswer ? (
                                            <div className="mt-4 bg-white rounded-2xl border border-black/[0.04] overflow-hidden shadow-xl shadow-black/5">
                                                <div className="px-4 py-2.5 bg-black/[0.04] border-b border-black/[0.04] text-[10px] font-bold uppercase tracking-widest text-[#111]/40">Solution.tsx</div>
                                                <pre className="p-4 text-[13px] font-mono text-[#111]/80 overflow-x-auto custom-scrollbar bg-black/[0.02]">
                                                    <code>{challenge.solutionCode}</code>
                                                </pre>
                                            </div>
                                        ) : (
                                            <div className="mt-4 p-8 bg-black/[0.02] rounded-2xl border border-dashed border-black/[0.08] flex flex-col items-center justify-center text-center">
                                                <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center mb-3 shadow-sm border border-black/[0.04]">
                                                    <Code2 size={16} className="text-[#111]/40" />
                                                </div>
                                                <p className="text-[12px] font-bold text-[#111]/40">Reveal the solution if you get stuck.</p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </Panel>

                        <PanelResizeHandle className="w-1.5 bg-black/[0.02] hover:bg-black/[0.06] transition-colors z-50 cursor-col-resize" />

                        {/* Col 2: Code Editor */}
                        <Panel defaultSize={45} className="flex flex-col bg-white relative min-w-[300px] h-full overflow-hidden border-r border-black/[0.04]">
                            <div className="flex items-center justify-between px-4 py-2.5 bg-white border-b border-black/[0.04]">
                                <div className="flex items-center gap-2">
                                    {isWeb && (
                                        <button
                                            onClick={() => setShowFileExplorer(!showFileExplorer)}
                                            className={`p-2 rounded-lg hover:bg-black/[0.04] transition-colors ${showFileExplorer ? 'text-[#111] bg-black/[0.02]' : 'text-[#111]/40'}`}
                                            title="Toggle File Explorer"
                                        >
                                            <FolderOpen size={14} />
                                        </button>
                                    )}
                                    <div className="flex items-center gap-2 px-3 py-1.5 bg-black/[0.02] border border-black/[0.04] rounded-lg relative z-10 text-[11px] font-bold uppercase tracking-widest text-[#111]">
                                        <Code2 size={14} className="text-[#111]" />
                                        <span>Editor</span>
                                    </div>
                                </div>
                            </div>

                            <div className="flex-1 relative min-h-0 bg-white">
                                <SandpackLayout className="!h-full !rounded-none !border-0 !bg-white flex">
                                    {isWeb && showFileExplorer && (
                                        <div className="h-full border-r border-black/[0.04] w-[180px] shrink-0 bg-black/[0.01]">
                                            <SandpackFileExplorer style={{ height: '100%' }} />
                                        </div>
                                    )}
                                    <div className="flex-1 h-full">
                                        <SandpackCodeEditor
                                            showTabs={true}
                                            showLineNumbers={true}
                                            showInlineErrors={true}
                                            wrapContent={true}
                                            style={{ height: '100%', fontFamily: '"JetBrains Mono", monospace', fontSize: '14px' }}
                                        />
                                    </div>
                                </SandpackLayout>
                            </div>

                            <EditorControls
                                challenge={challenge}
                                trackId={trackId}
                                isWeb={isWeb}
                                onResult={setExecutionResult}
                                onRunning={setIsRunning}
                                isRunning={isRunning}
                                onSubmit={handleSubmit}
                            />
                        </Panel>
                        <PanelResizeHandle className="w-1.5 bg-black/[0.02] hover:bg-black/[0.06] transition-colors z-50 cursor-col-resize" />

                        {/* Col 3: Preview / Output */}
                        <Panel defaultSize={30} minSize={20} className="flex flex-col bg-white h-full overflow-hidden">
                            <div className="flex items-center px-4 py-3 border-b border-black/[0.04] bg-white shrink-0">
                                <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-[#111]/40">
                                    <MonitorPlay size={12} />
                                    {isWeb ? 'Preview' : 'Terminal'}
                                </div>
                            </div>

                            {isWeb ? (
                                <div className="h-full flex flex-col">
                                    <div className="flex-1 border-b border-black/[0.04] relative bg-white">
                                        <SandpackPreview
                                            style={{ height: '100%' }}
                                            showOpenInCodeSandbox={false}
                                            showRefreshButton={false}
                                        />
                                    </div>
                                    <div className="h-1/3 bg-white relative">
                                        <div className="absolute top-0 left-0 right-0 px-4 py-2 bg-black/[0.02] border-b border-black/[0.04] text-[10px] font-bold uppercase tracking-widest text-[#111]/40 z-10">Console</div>
                                        <SandpackConsole style={{ height: '100%', paddingTop: '32px', background: 'white' }} />
                                    </div>
                                </div>
                            ) : (
                                <TerminalPanel output={executionResult} isRunning={isRunning} onClear={() => setExecutionResult(null)} />
                            )}
                        </Panel>

                    </PanelGroup>
                </SandpackProvider>
            </div>

            {/* Success Dialog */}
            <Dialog open={showSuccessModal} onOpenChange={setShowSuccessModal}>
                <DialogContent className="bg-white border-black/[0.04] text-[#111] sm:max-w-md rounded-[2rem] p-8 shadow-2xl shadow-black/10">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-3 text-2xl font-bold text-[#111] tracking-tight">
                            <div className="w-10 h-10 rounded-full bg-[#CCFF00] flex items-center justify-center">
                                <Trophy className="text-[#111] w-5 h-5" />
                            </div>
                            Challenge Complete!
                        </DialogTitle>
                        <DialogDescription className="text-[#111]/60 font-medium text-[15px] pt-2">
                            Great job! You've successfully passed all test cases and earned <span className="text-[#111] font-bold">50 XP</span>.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="py-4">
                        <Confetti />
                        <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-4 text-emerald-700 text-[14px] font-bold">
                            {feedback}
                        </div>
                    </div>
                    <DialogFooter>
                        <Link href={returnPath} passHref className="w-full">
                            <Button variant="default" className="w-full bg-[#111] hover:bg-[#333] text-white rounded-full py-6 text-[15px] font-bold tracking-wide shadow-lg shadow-black/5 active:scale-95 transition-all">
                                Back to Challenges
                            </Button>
                        </Link>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Fail Dialog */}
            <Dialog open={showFailModal} onOpenChange={setShowFailModal}>
                <DialogContent className="bg-white border-black/[0.04] text-[#111] sm:max-w-md rounded-[2rem] p-8 shadow-2xl shadow-black/10">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-3 text-2xl font-bold text-[#111] tracking-tight">
                            <div className="w-10 h-10 rounded-full bg-rose-100 flex items-center justify-center">
                                <XCircle className="text-rose-500 w-5 h-5" />
                            </div>
                            Checks Failed
                        </DialogTitle>
                        <DialogDescription className="text-[#111]/60 font-medium text-[15px] pt-2">
                            Your solution didn't pass the verification checks.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="py-4 max-h-[50vh] overflow-y-auto custom-scrollbar">
                        <div className="prose prose-sm max-w-none text-[#111]/70 font-medium prose-code:bg-rose-50 prose-code:text-rose-700">
                            <Markdown content={feedback} />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="secondary" onClick={() => setShowFailModal(false)} className="w-full rounded-full py-6 text-[15px] font-bold bg-black/[0.04] hover:bg-black/[0.08] text-[#111] transition-all">
                            Try Again
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div >
    );
}