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
import { runCode } from '@/app/actions'; // Keep for "Run" button

import { TerminalOutput } from '@/components/TerminalOutput';
import { Panel, PanelGroup, PanelResizeHandle } from 'react-resizable-panels';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import Confetti from '@/components/gen-ui/Confetti';

// --- Theme Configuration ---
const darkTheme = {
    colors: {
        surface1: '#050505',
        surface2: '#111',
        surface3: '#222',
        clickable: '#999',
        base: '#fff',
        disabled: '#444',
        hover: '#333',
        accent: '#FF4D29',
        error: '#ff453a',
        errorSurface: '#2c0b0e',
    },
    syntax: {
        plain: '#fff',
        comment: { color: '#666', fontStyle: 'italic' as const },
        keyword: '#FF4D29',
        tag: '#FF4D29',
        punctuation: '#888',
        definition: '#fff',
        property: '#4ade80',
        static: '#FF4D29',
        string: '#fbbf24',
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
            flex items-center gap-2 px-4 py-2 rounded-lg font-semibold text-sm transition-all
            ${isRunning
                ? 'bg-white/5 text-white/50 cursor-not-allowed'
                : 'bg-[#222] text-white hover:bg-[#333]'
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
            flex items-center gap-2 px-4 py-2 rounded-lg font-semibold text-sm transition-all ml-2
            ${isSubmitting
                ? 'bg-[#FF4D29]/50 text-white/50 cursor-not-allowed'
                : 'bg-[#FF4D29] text-white hover:bg-[#FF3D19] hover:shadow-lg hover:shadow-[#FF4D29]/20'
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
            <div className="flex flex-col items-center justify-center h-full text-gray-600 gap-3">
                <div className="w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center border border-white/5">
                    <Terminal size={20} />
                </div>
                <p className="text-xs font-medium uppercase tracking-widest">Ready to Execute</p>
            </div>
        );
    }

    return (
        <div className="h-full flex flex-col bg-[#050505]">
            <div className="flex items-center justify-between px-4 py-2 border-b border-white/10 bg-[#0A0A0A]">
                <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 flex items-center gap-2">
                    <Terminal size={12} /> Output
                </span>
                <button onClick={onClear} className="text-[10px] font-medium text-gray-500 hover:text-white transition-colors">Clear</button>
            </div>
            <div className="flex-1 overflow-hidden p-0 relative">
                <TerminalOutput output={output} isRunning={isRunning} onClear={onClear} showHeader={false} />
            </div>
        </div>
    );
};

interface CodingEditorInterfaceProps {
    challenge: Challenge;
    trackId: string; // Used for back link
    onSubmitAction: (trackId: string, challengeId: string, code: string) => Promise<{ passed: boolean; feedback: string; }>; // Generic submit action
    getChallengeStatus: (challengeId: string) => Promise<{ status: string | null }>; // Generic status getter
    returnPath: string; // The path to return to (e.g., /interview/frontend-master or /project/123)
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
            // For web challenges, we send ALL files so the AI can see components/styles.
            // For Python, we usually just one file, but sending JSON is fine.
            const payload = JSON.stringify(sandpack.files);
            await onSubmit(payload);
        } catch (error) {
            console.error("Submission failed:", error);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="h-14 border-t border-white/10 bg-[#0A0A0A] px-4 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2">
                <button
                    onClick={() => sandpack.resetFile(sandpack.activeFile)}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium text-gray-400 hover:text-white hover:bg-white/5 transition-colors"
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

// --- Main Component ---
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

    // Modal State
    const [showSuccessModal, setShowSuccessModal] = useState(false);
    const [showFailModal, setShowFailModal] = useState(false);
    const [feedback, setFeedback] = useState("");

    useEffect(() => {
        // Check status on load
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
                            // Handle cases where AI might wrap code in { content: "..." } or similar
                            safeFiles[key] = 'content' in value
                                ? String((value as any).content)
                                : JSON.stringify(value, null, 2);
                        } else {
                            safeFiles[key] = String(value);
                        }
                    }
                    // Ensure at least one file exists
                    if (Object.keys(safeFiles).length === 0) {
                        return { '/App.tsx': '// No code generated' };
                    }
                    return safeFiles;
                }
            } catch (e) {
                // Fallback to single file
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
            const result = await onSubmitAction(trackId, challenge.id, code); // Use generic action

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
        <div className="h-screen flex flex-col bg-[#050505] text-white overflow-hidden font-sans selection:bg-[#FF4D29]/30">
            {/* Top Bar */}
            <header className="h-12 border-b border-white/5 bg-[#0A0A0A] flex items-center px-4 shrink-0 z-50">
                <Link href={returnPath} className="flex items-center gap-2 text-xs font-medium text-gray-500 hover:text-white transition-colors group">
                    <div className="w-6 h-6 rounded bg-white/5 flex items-center justify-center group-hover:bg-white/10 transition-colors">
                        <ChevronLeft size={14} />
                    </div>
                    <span>Back</span>
                </Link>
                <div className="mx-4 w-px h-4 bg-white/10" />
                <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-gray-200">{challenge.title}</span>
                    {status === 'completed' && (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 text-[10px] font-bold border border-emerald-500/20 flex items-center gap-1">
                            <CheckCircle2 size={10} /> COMPLETED
                        </span>
                    )}
                </div>
            </header>

            {/* 3-Column Resizable Layout */}
            <div className="flex-1 min-h-0 relative">
                <SandpackProvider
                    template={template}
                    files={files}
                    theme={darkTheme}
                    options={options}
                    className="h-full w-full block"
                    style={{ height: '100%' }}
                >
                    <PanelGroup direction="horizontal" autoSaveId="challenge-layout-v3" className="h-full w-full">

                        {/* Col 1: Challenge Details */}
                        <Panel defaultSize={25} minSize={20} maxSize={40} className="flex flex-col bg-[#0A0A0A] border-r border-white/5 h-full overflow-hidden">
                            <div className="h-full overflow-y-auto custom-scrollbar">
                                {/* Hero Header */}
                                <div className="p-6 border-b border-white/5 bg-gradient-to-b from-white/5 to-transparent sticky top-0 z-10 bg-[#0A0A0A]">
                                    <div className="flex items-center gap-2 mb-4 flex-wrap">
                                        <span className={`
                                            px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide border
                                            ${challenge.difficulty === 'Easy' ? 'bg-emerald-500/5 text-emerald-500 border-emerald-500/20' :
                                                challenge.difficulty === 'Medium' ? 'bg-yellow-500/5 text-yellow-500 border-yellow-500/20' :
                                                    'bg-red-500/5 text-red-500 border-red-500/20'}
                                        `}>
                                            {challenge.difficulty}
                                        </span>
                                        <span className="text-[10px] font-medium text-gray-500 flex items-center gap-1 bg-white/5 px-2 py-0.5 rounded border border-white/5">
                                            <Clock size={10} /> {challenge.timeLimit} mins
                                        </span>
                                        {challenge.tags && challenge.tags.map(tag => (
                                            <span key={tag} className="text-[10px] font-medium text-gray-400 bg-white/5 px-2 py-0.5 rounded border border-white/5">
                                                {tag}
                                            </span>
                                        ))}
                                    </div>
                                    <h1 className="text-2xl font-bold text-white mb-2 tracking-tight">{challenge.title}</h1>
                                    <div className="flex items-center gap-4 text-xs text-gray-400">
                                        <span className="flex items-center gap-1.5"><Trophy size={12} className="text-[#FF4D29]" /> {challenge.xp || 50} XP</span>
                                        <span className="flex items-center gap-1.5"><Zap size={12} className="text-yellow-400" /> Interview Ready</span>
                                    </div>
                                </div>

                                {/* Description */}
                                <div className="p-6">
                                    <div className="flex items-center gap-2 mb-4 text-xs font-bold uppercase tracking-widest text-gray-500">
                                        <LayoutTemplate size={14} />
                                        Description
                                    </div>
                                    <div className="prose prose-invert prose-sm max-w-none prose-headings:font-bold prose-p:text-gray-400 prose-p:leading-relaxed prose-code:text-[#FF4D29] prose-code:bg-[#FF4D29]/10 prose-code:px-1 prose-code:rounded prose-strong:text-white prose-ul:text-gray-400">
                                        <Markdown content={challenge.description} />
                                    </div>

                                    {/* Hints Section */}
                                    {challenge.hints && challenge.hints.length > 0 && (
                                        <div className="mt-8">
                                            <div className="flex items-center gap-2 mb-4 text-xs font-bold uppercase tracking-widest text-gray-500">
                                                <Zap size={14} /> Hints
                                            </div>
                                            <div className="space-y-2">
                                                {challenge.hints.map((hint, i) => (
                                                    <details key={i} className="group bg-[#111] border border-white/5 rounded-lg overflow-hidden">
                                                        <summary className="flex items-center justify-between px-4 py-3 cursor-pointer hover:bg-white/5 transition-colors text-sm font-medium text-gray-300 select-none">
                                                            <span>Hint {i + 1}</span>
                                                            <ChevronLeft size={14} className="group-open:-rotate-90 transition-transform text-gray-500" />
                                                        </summary>
                                                        <div className="px-4 py-3 border-t border-white/5 text-sm text-gray-400 leading-relaxed bg-[#0A0A0A]">
                                                            {hint}
                                                        </div>
                                                    </details>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {/* Solution Section */}
                                    <div className="mt-10 pt-8 border-t border-white/5">
                                        <button
                                            onClick={() => setShowAnswer(!showAnswer)}
                                            className="w-full flex items-center justify-between group"
                                        >
                                            <span className="text-xs font-bold uppercase tracking-widest text-gray-500 group-hover:text-white transition-colors">Solution Reference</span>
                                            <div className="flex items-center gap-2 text-xs font-medium text-[#FF4D29] group-hover:underline">
                                                {showAnswer ? <EyeOff size={14} /> : <Eye size={14} />}
                                                {showAnswer ? 'Hide Code' : 'Reveal Code'}
                                            </div>
                                        </button>

                                        {showAnswer ? (
                                            <div className="mt-4 bg-[#111] rounded-lg border border-white/10 overflow-hidden">
                                                <div className="px-3 py-2 bg-white/5 border-b border-white/5 text-[10px] font-mono text-gray-500">Solution.tsx</div>
                                                <pre className="p-3 text-xs font-mono text-gray-300 overflow-x-auto custom-scrollbar">
                                                    <code>{challenge.solutionCode}</code>
                                                </pre>
                                            </div>
                                        ) : (
                                            <div className="mt-4 p-6 bg-[#111] rounded-lg border border-dashed border-white/10 flex flex-col items-center justify-center text-center">
                                                <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center mb-2">
                                                    <Code2 size={16} className="text-gray-600" />
                                                </div>
                                                <p className="text-xs text-gray-500">Reveal the solution if you get stuck.</p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </Panel>

                        <PanelResizeHandle className="w-px bg-white/10 hover:bg-[#FF4D29] transition-colors z-50" />

                        {/* Col 2: Code Editor */}
                        <Panel defaultSize={45} className="flex flex-col bg-[#050505] relative min-w-[300px] h-full overflow-hidden">
                            <div className="flex items-center justify-between px-4 py-2 bg-[#0A0A0A] border-b border-white/10">
                                <div className="flex items-center gap-2">
                                    {isWeb && (
                                        <button
                                            onClick={() => setShowFileExplorer(!showFileExplorer)}
                                            className={`p-1.5 rounded hover:bg-white/10 transition-colors ${showFileExplorer ? 'text-[#FF4D29] bg-white/5' : 'text-gray-500'}`}
                                            title="Toggle File Explorer"
                                        >
                                            <FolderOpen size={14} />
                                        </button>
                                    )}
                                    <div className="flex items-center gap-2 px-3 py-1 bg-[#111] border border-white/5 rounded-md relative z-10 text-xs font-medium text-gray-200">
                                        <Code2 size={12} className="text-[#FF4D29]" />
                                        <span>Editor</span>
                                    </div>
                                </div>
                            </div>

                            <div className="flex-1 relative min-h-0">
                                <SandpackLayout className="!h-full !rounded-none !border-0 !bg-[#050505] flex">
                                    {isWeb && showFileExplorer && (
                                        <div className="h-full border-r border-white/10 w-[180px] shrink-0">
                                            <SandpackFileExplorer style={{ height: '100%' }} />
                                        </div>
                                    )}
                                    <div className="flex-1 h-full">
                                        <SandpackCodeEditor
                                            showTabs={true}
                                            showLineNumbers={true}
                                            showInlineErrors={true}
                                            wrapContent={true}
                                            style={{ height: '100%', fontFamily: '"JetBrains Mono", monospace', fontSize: '13px' }}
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
                        <PanelResizeHandle className="w-px bg-white/10 hover:bg-[#FF4D29] transition-colors z-50" />

                        {/* Col 3: Preview / Output */}
                        <Panel defaultSize={30} minSize={20} className="flex flex-col bg-[#080808] h-full overflow-hidden">
                            <div className="flex items-center px-4 py-2 bg-[#0A0A0A] border-b border-white/10">
                                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-gray-400">
                                    <MonitorPlay size={12} />
                                    {isWeb ? 'Preview' : 'Terminal'}
                                </div>
                            </div>

                            {isWeb ? (
                                <div className="h-full flex flex-col">
                                    <div className="flex-1 border-b border-white/5 relative bg-white">
                                        <SandpackPreview
                                            style={{ height: '100%' }}
                                            showOpenInCodeSandbox={false}
                                            showRefreshButton={false}
                                        />
                                    </div>
                                    <div className="h-1/3 bg-[#111] relative border-t border-white/10">
                                        <div className="absolute top-0 left-0 right-0 px-2 py-1 bg-[#050505] border-b border-white/5 text-[10px] font-mono text-gray-500">Console</div>
                                        <SandpackConsole style={{ height: '100%', paddingTop: '20px' }} />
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
                <DialogContent className="bg-[#0A0A0A] border-white/10 text-white sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2 text-xl font-bold text-white">
                            <Trophy className="text-[#FF4D29]" /> Challenge Complete!
                        </DialogTitle>
                        <DialogDescription className="text-gray-400">
                            Great job! You've successfully passed all test cases and earned <span className="text-white font-bold">50 XP</span>.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="py-4">
                        <Confetti />
                        <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-lg p-4 text-emerald-500 text-sm">
                            {feedback}
                        </div>
                    </div>
                    <DialogFooter>
                        <Link href={returnPath} passHref>
                            <Button variant="default" className="w-full bg-[#FF4D29] hover:bg-[#FF3D19]">
                                Back to Challenges
                            </Button>
                        </Link>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Fail Dialog */}
            <Dialog open={showFailModal} onOpenChange={setShowFailModal}>
                <DialogContent className="bg-[#0A0A0A] border-white/10 text-white sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2 text-xl font-bold text-white">
                            <XCircle className="text-red-500" /> Checks Failed
                        </DialogTitle>
                        <DialogDescription className="text-gray-400">
                            Your solution didn't pass the verification checks.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="py-4 max-h-[60vh] overflow-y-auto custom-scrollbar">
                        <div className="prose prose-invert prose-sm max-w-none">
                            <Markdown content={feedback} />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="secondary" onClick={() => setShowFailModal(false)} className="w-full">
                            Try Again
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div >
    );
}