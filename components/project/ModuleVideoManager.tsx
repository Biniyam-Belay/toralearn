'use client';

import { useState, useEffect } from 'react';
import { EditLessonModal } from './EditLessonModal';
import { Settings, Video } from 'lucide-react';
import { createPortal } from 'react-dom';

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
                className="absolute top-3 right-3 p-2.5 rounded-full bg-white/80 backdrop-blur-sm border border-black/[0.04] text-[#111]/40 hover:text-[#111] hover:border-black/[0.1] hover:bg-white shadow-sm transition-all duration-300 z-10 group active:scale-95"
                title="Manage Module Videos"
            >
                <Settings className="w-4 h-4 group-hover:rotate-90 transition-transform duration-500" />
            </button>
        );
    }

    if (!mounted) return null;

    return createPortal(
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/20 backdrop-blur-sm p-4 animate-in fade-in duration-300" onClick={(e) => e.stopPropagation()}>
            <div className="bg-white rounded-[2rem] border border-black/[0.04] shadow-2xl shadow-black/10 w-[90vw] max-w-4xl h-[85vh] overflow-hidden animate-in zoom-in-95 duration-300 relative flex flex-col">

                <div className="flex items-center justify-between p-6 sm:p-8 border-b border-black/[0.04] relative z-10 bg-white shrink-0">
                    <div>
                        <h3 className="font-bold text-[#111] text-xl tracking-tight">Manage Content</h3>
                        <p className="text-[11px] text-[#111]/50 font-bold mt-1 uppercase tracking-widest">{moduleTitle}</p>
                    </div>
                    <button
                        onClick={() => setIsOpen(false)}
                        className="w-10 h-10 rounded-full flex items-center justify-center bg-black/[0.02] hover:bg-black/[0.06] text-[#111]/50 hover:text-[#111] transition-colors"
                    >
                        <span className="sr-only">Close</span>
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
                    </button>
                </div>

                <div className="p-6 sm:p-8 space-y-0 relative z-10 overflow-y-auto flex-1 custom-scrollbar bg-[var(--background)]">
                    {/* Vertical Connecting Line */}
                    <div className="absolute left-[51px] sm:left-[59px] top-8 bottom-8 w-1 bg-black/[0.04] rounded-full" />

                    {lessons.map((lesson, lessonIndex) => (
                        <div key={lessonIndex} className="relative pl-12 sm:pl-16 py-3">
                            {/* Node Dot */}
                            <div className={`
                                absolute left-[21px] sm:left-[29px] top-1/2 -translate-y-1/2 w-4 h-4 rounded-full border-2 z-10 transition-colors
                                ${lesson.videoUrl ? 'bg-[#CCFF00] border-[#111] shadow-sm' : 'bg-white border-black/[0.1]'}
                            `} />

                            <div className="flex items-center justify-between p-4 sm:p-5 rounded-2xl border border-black/[0.04] bg-white hover:border-black/[0.1] hover:shadow-md transition-all group">
                                <div className="flex items-center gap-4">
                                    <div className={`
                                    w-12 h-12 rounded-full flex items-center justify-center border transition-colors
                                    ${lesson.type === 'reading'
                                            ? 'bg-[#111] border-transparent text-[#CCFF00]'
                                            : 'bg-black/[0.02] border-black/[0.04] text-[#111]/40'}
                                `}>
                                        {lesson.type === 'reading' ? <Video className="w-5 h-5" /> : <span className="text-xs font-bold uppercase tracking-widest">{lesson.type[0]}</span>}
                                    </div>
                                    <div>
                                        <p className="text-[15px] font-bold text-[#111] tracking-tight">{lesson.title}</p>
                                        {lesson.videoUrl ? (
                                            <p className="text-[10px] text-emerald-600 flex items-center gap-1.5 mt-1 font-bold uppercase tracking-widest">
                                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-sm" />
                                                Video Active
                                            </p>
                                        ) : (
                                            <p className="text-[10px] text-[#111]/40 mt-1 font-bold uppercase tracking-widest">No content linked</p>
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
                                    <span className="text-[10px] text-[#111]/30 font-bold uppercase tracking-widest px-3 py-1.5 rounded-full bg-black/[0.02]">N/A</span>
                                )}
                            </div>
                        </div>
                    ))}

                    {lessons.length === 0 && (
                        <div className="text-center py-16">
                            <div className="w-16 h-16 rounded-full bg-black/[0.02] flex items-center justify-center mx-auto mb-4 text-[#111]/20">
                                <Settings className="w-8 h-8" />
                            </div>
                            <p className="text-[#111]/50 text-[14px] font-bold">No lessons found in this module.</p>
                        </div>
                    )}
                </div>

                <div className="p-6 sm:p-8 border-t border-black/[0.04] bg-white relative z-10 flex justify-end shrink-0">
                    <button
                        onClick={() => setIsOpen(false)}
                        className="px-8 py-3.5 text-[14px] font-bold bg-[#111] text-white rounded-full hover:bg-[#333] transition-all shadow-lg shadow-black/5 active:scale-95"
                    >
                        Done
                    </button>
                </div>
            </div>
        </div>,
        document.body
    );
}
