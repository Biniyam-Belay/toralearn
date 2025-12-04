'use client';

import { useState } from 'react';
import { EditLessonModal } from './EditLessonModal';
import { Settings, Video } from 'lucide-react';

interface Lesson {
    title: string;
    type: 'reading' | 'quiz' | 'coding' | 'capstone';
    videoUrl?: string;
}

interface ModuleVideoManagerProps {
    projectId: number;
    moduleIndex: number;
    moduleTitle: string;
    lessons: Lesson[];
}

export function ModuleVideoManager({ projectId, moduleIndex, moduleTitle, lessons }: ModuleVideoManagerProps) {
    const [isOpen, setIsOpen] = useState(false);

    if (!isOpen) {
        return (
            <button
                onClick={() => setIsOpen(true)}
                className="absolute top-2 right-2 p-1.5 rounded-full bg-background/80 hover:bg-background border border-border shadow-sm text-muted-foreground hover:text-primary transition-colors z-10"
                title="Manage Module Videos"
            >
                <Settings className="w-3.5 h-3.5" />
            </button>
        );
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in duration-200" onClick={(e) => e.stopPropagation()}>
            <div className="bg-background rounded-xl border border-border shadow-lg w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-200">
                <div className="flex items-center justify-between p-4 border-b border-border">
                    <h3 className="font-medium">Manage Videos: {moduleTitle}</h3>
                    <button onClick={() => setIsOpen(false)} className="text-muted-foreground hover:text-foreground">
                        <span className="sr-only">Close</span>
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
                    </button>
                </div>
                <div className="p-4 space-y-4 max-h-[60vh] overflow-y-auto">
                    {lessons.map((lesson, lessonIndex) => (
                        <div key={lessonIndex} className="flex items-center justify-between p-3 rounded-lg border border-border bg-muted/30">
                            <div className="flex items-center gap-3">
                                <div className={`p-2 rounded-md ${lesson.type === 'reading' ? 'bg-blue-500/10 text-blue-500' : 'bg-muted text-muted-foreground'}`}>
                                    {lesson.type === 'reading' ? <Video className="w-4 h-4" /> : <span className="text-xs font-bold uppercase">{lesson.type[0]}</span>}
                                </div>
                                <div>
                                    <p className="text-sm font-medium">{lesson.title}</p>
                                    {lesson.videoUrl && (
                                        <p className="text-xs text-green-600 flex items-center gap-1">
                                            <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
                                            Video Added
                                        </p>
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
                                <span className="text-xs text-muted-foreground italic px-2">N/A</span>
                            )}
                        </div>
                    ))}

                    {lessons.length === 0 && (
                        <p className="text-center text-muted-foreground py-4">No lessons in this module.</p>
                    )}
                </div>
                <div className="p-4 border-t border-border bg-muted/10 flex justify-end">
                    <button
                        onClick={() => setIsOpen(false)}
                        className="px-4 py-2 text-sm font-medium bg-primary text-primary-foreground rounded-md hover:bg-primary/90"
                    >
                        Done
                    </button>
                </div>
            </div>
        </div>
    );
}
