'use client';

import { useState, useEffect } from 'react';
import { updateLesson } from '@/app/actions/project-actions';
import { X, Loader2, Video, Edit2 } from 'lucide-react';
import { getYoutubeId } from '@/lib/video-utils';
import { createPortal } from 'react-dom';

interface EditLessonModalProps {
    projectId: string;
    moduleIndex: number;
    lessonIndex: number;
    initialVideoUrl?: string;
    lessonType: string;
}

export function EditLessonModal({ projectId, moduleIndex, lessonIndex, initialVideoUrl, lessonType }: EditLessonModalProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [videoUrl, setVideoUrl] = useState(initialVideoUrl || '');
    const [previewError, setPreviewError] = useState(false);
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            await updateLesson(projectId, moduleIndex, lessonIndex, { videoUrl });
            setIsOpen(false);
        } catch (error) {
            console.error(error);
            alert('Failed to update lesson');
        } finally {
            setIsLoading(false);
        }
    };

    const handlePaste = async () => {
        try {
            const text = await navigator.clipboard.readText();
            setVideoUrl(text);
        } catch (err) {
            console.error('Failed to read clipboard', err);
        }
    };

    if (!isOpen) {
        return (
            <button
                onClick={() => setIsOpen(true)}
                className="w-10 h-10 flex items-center justify-center rounded-full text-[#111]/40 hover:text-[#111] hover:bg-black/[0.04] transition-all duration-300 active:scale-95"
                title="Edit Lesson Content"
            >
                <Edit2 className="w-4 h-4" />
            </button>
        );
    }

    if (!mounted) return null;

    return createPortal(
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/20 backdrop-blur-sm p-4 animate-in fade-in duration-300" onClick={(e) => e.stopPropagation()}>
            <div className="bg-white rounded-[2rem] border border-black/[0.04] shadow-2xl shadow-black/[0.05] w-full max-w-2xl overflow-hidden animate-in zoom-in-95 duration-300 relative flex flex-col max-h-[90vh]">

                <div className="flex items-center justify-between p-6 sm:p-8 border-b border-black/[0.04] relative z-10 bg-white">
                    <div>
                        <h3 className="font-bold text-[#111] text-xl tracking-tight">Add Video Content</h3>
                        <p className="text-[11px] text-[#111]/50 font-bold mt-1 uppercase tracking-widest">Enhance this lesson</p>
                    </div>
                    <button onClick={() => setIsOpen(false)} className="w-10 h-10 rounded-full bg-black/[0.02] flex items-center justify-center text-[#111]/50 hover:text-[#111] hover:bg-black/[0.04] transition-colors">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-8 overflow-y-auto relative z-10 custom-scrollbar">
                    {lessonType === 'reading' ? (
                        <div className="space-y-6">
                            <div className="space-y-3">
                                <label className="text-[11px] font-bold text-[#111]/50 uppercase tracking-widest flex items-center gap-2">
                                    <Video className="w-4 h-4 text-[#CCFF00]" />
                                    Video URL
                                </label>
                                <div className="flex gap-3">
                                    <input
                                        type="url"
                                        value={videoUrl}
                                        onChange={(e) => {
                                            setVideoUrl(e.target.value);
                                            setPreviewError(false);
                                        }}
                                        placeholder="https://www.youtube.com/watch?v=..."
                                        className="flex-1 px-5 py-4 rounded-xl border border-black/[0.04] bg-black/[0.02] text-[#111] text-[15px] font-medium focus:outline-none focus:border-[#111] focus:ring-1 focus:ring-[#111]/20 transition-all placeholder:text-[#111]/30"
                                        autoFocus
                                    />
                                    <button
                                        type="button"
                                        onClick={handlePaste}
                                        className="px-6 py-4 text-[13px] font-bold bg-[#111] text-white rounded-xl hover:bg-[#333] transition-colors whitespace-nowrap active:scale-95"
                                    >
                                        Paste
                                    </button>
                                </div>
                                <p className="text-[11px] font-medium text-[#111]/50">
                                    Supports YouTube, Vimeo, and direct video links.
                                </p>
                            </div>

                            {/* Video Preview */}
                            {videoUrl && !previewError && (
                                <div className="rounded-[1.5rem] overflow-hidden border border-black/[0.04] bg-black/[0.02] relative group shadow-sm">
                                    <div className="aspect-video relative">
                                        {getYoutubeId(videoUrl) ? (
                                            <iframe
                                                src={`https://www.youtube.com/embed/${getYoutubeId(videoUrl)}`}
                                                className="w-full h-full absolute inset-0"
                                                frameBorder="0"
                                                allowFullScreen
                                            />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center text-[#111]/40 flex-col gap-3">
                                                <Video className="w-10 h-10 opacity-50" />
                                                <span className="text-[11px] font-bold uppercase tracking-widest">Video Preview</span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="p-5 rounded-xl bg-amber-50 border border-amber-100 text-amber-600 text-[13px] font-bold flex items-start gap-3">
                            <Video className="w-5 h-5 shrink-0" />
                            <p className="mt-0.5">Video content is currently only available for "Reading" (Learning) lessons.</p>
                        </div>
                    )}

                    <div className="flex justify-end gap-3 pt-6 border-t border-black/[0.04]">
                        <button
                            type="button"
                            onClick={() => setIsOpen(false)}
                            className="px-6 py-3.5 text-[14px] font-bold text-[#111]/70 hover:text-[#111] hover:bg-black/[0.02] rounded-full transition-all active:scale-95"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={isLoading || (lessonType !== 'reading')}
                            className="px-8 py-3.5 text-[14px] font-bold bg-[#111] text-white rounded-full hover:bg-[#333] disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 shadow-lg shadow-black/5 transition-all active:scale-95"
                        >
                            {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                            Save Video
                        </button>
                    </div>
                </form>
            </div>
        </div>,
        document.body
    );
}
