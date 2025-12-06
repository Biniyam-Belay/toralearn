'use client';

import { useState, useEffect } from 'react';
import { EditLessonModal } from './EditLessonModal';
import { Settings, Video } from 'lucide-react';

interface Lesson {
    title: string;
    type: 'reading' | 'quiz' | 'coding' | 'capstone';
    videoUrl?: string;
}

interface ModuleVideoManagerProps {
    projectId: string;
    moduleIndex: number;
    moduleTitle: string;
    lessons: Lesson[];
}

import { createPortal } from 'react-dom';

export function ModuleVideoManager({ projectId, moduleIndex, moduleTitle, lessons }: ModuleVideoManagerProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    if (!isOpen) {
        return (
            <button
                onClick={() => setIsOpen(true)}
                className="absolute top-2 right-2 p-2 rounded-lg bg-[#0A0A0A]/80 hover:bg-[#FF4D29]/10 border border-white/10 hover:border-[#FF4D29]/50 text-gray-400 hover:text-[#FF4D29] transition-all duration-300 z-10 backdrop-blur-sm group"
                title="Manage Module Videos"
            >
                <Settings className="w-4 h-4 group-hover:rotate-90 transition-transform duration-500" />
            </button>
        );
    }

    if (!mounted) return null;

    return createPortal(
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-xl p-4 animate-in fade-in duration-300" onClick={(e) => e.stopPropagation()}>
            <div className="bg-[#0A0A0A] rounded-3xl border border-white/10 shadow-2xl w-[90vw] max-w-6xl h-[85vh] overflow-hidden animate-in zoom-in-95 duration-300 relative flex flex-col">
                {/* Noise Texture */}
                <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-5 pointer-events-none mix-blend-overlay" />

                <div className="flex items-center justify-between p-6 border-b border-white/5 relative z-10">
                    <div>
                        <h3 className="font-bold text-white text-lg tracking-tight">Manage Content</h3>
                        <p className="text-xs text-gray-500 font-mono mt-1 uppercase tracking-widest">{moduleTitle}</p>
                    </div>
                    <button
                        onClick={() => setIsOpen(false)}
                        className="p-2 rounded-lg hover:bg-white/5 text-gray-400 hover:text-white transition-colors"
                    >
                        <span className="sr-only">Close</span>
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
                    </button>
                </div>

                <div className="p-6 space-y-0 relative z-10 overflow-y-auto flex-1 no-scrollbar">
                    {/* Vertical Connecting Line */}
                    <div className="absolute left-[43px] top-6 bottom-6 w-0.5 bg-white/5" />

                    {lessons.map((lesson, lessonIndex) => (
                        <div key={lessonIndex} className="relative pl-12 py-2">
                            {/* Node Dot */}
                            <div className={`
                                absolute left-[19px] top-1/2 -translate-y-1/2 w-3 h-3 rounded-full border-2 z-10 transition-colors
                                ${lesson.videoUrl ? 'bg-[#0A0A0A] border-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 'bg-[#0A0A0A] border-white/10'}
                            `} />

                            <div className="flex items-center justify-between p-4 rounded-xl border border-white/5 bg-white/5 hover:bg-white/10 transition-colors group">
                                <div className="flex items-center gap-4">
                                    <div className={`
                                    w-10 h-10 rounded-lg flex items-center justify-center border
                                    ${lesson.type === 'reading'
                                            ? 'bg-[#FF4D29]/10 border-[#FF4D29]/20 text-[#FF4D29]'
                                            : 'bg-white/5 border-white/10 text-gray-500'}
                                `}>
                                        {lesson.type === 'reading' ? <Video className="w-5 h-5" /> : <span className="text-xs font-bold uppercase">{lesson.type[0]}</span>}
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-white group-hover:text-[#FF4D29] transition-colors">{lesson.title}</p>
                                        {lesson.videoUrl ? (
                                            <p className="text-[10px] text-emerald-500 flex items-center gap-1.5 mt-0.5 font-medium uppercase tracking-wide">
                                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                                                Video Active
                                            </p>
                                        ) : (
                                            <p className="text-[10px] text-gray-600 mt-0.5 font-mono">No content linked</p>
                                        )}
                                    </div>
                                </div>

                                {lesson.type === 'reading' ? (
                                    <EditLessonModal
                                        projectId={projectId}
                                        moduleIndex={moduleIndex}
                                        lessonIndex={lessonIndex}
                                        initialVideoUrl={lesson.videoUrl}
                                        lessonType={lesson.type}
                                    />
                                ) : (
                                    <span className="text-[10px] text-gray-600 font-mono px-2 py-1 rounded bg-white/5 border border-white/5">N/A</span>
                                )}
                            </div>
                        </div>
                    ))}

                    {lessons.length === 0 && (
                        <div className="text-center py-12">
                            <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-3 text-gray-600">
                                <Settings className="w-6 h-6" />
                            </div>
                            <p className="text-gray-500 text-sm">No lessons found in this module.</p>
                        </div>
                    )}
                </div>

                <div className="p-6 border-t border-white/5 bg-[#0A0A0A] relative z-10 flex justify-end">
                    <button
                        onClick={() => setIsOpen(false)}
                        className="px-6 py-2.5 text-sm font-bold bg-[#FF4D29] text-white rounded-xl hover:bg-[#FF3D19] transition-all shadow-lg shadow-[#FF4D29]/20 hover:shadow-[#FF4D29]/40 active:scale-95"
                    >
                        Done
                    </button>
                </div>
            </div>
        </div>,
        document.body
    );
}
