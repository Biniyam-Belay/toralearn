'use client';

import { useState, useEffect } from 'react';
import { updateLesson } from '@/app/actions/project-actions';
import { X, Loader2, Video, Edit2 } from 'lucide-react';
import { getYoutubeId } from '@/lib/video-utils';

interface EditLessonModalProps {
    projectId: string;
    moduleIndex: number;
    lessonIndex: number;
    initialVideoUrl?: string;
    lessonType: string;
}

import { createPortal } from 'react-dom';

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
                className="p-2.5 rounded-xl text-gray-400 hover:text-white hover:bg-white/5 border border-transparent hover:border-white/10 transition-all duration-300"
                title="Edit Lesson Content"
            >
                <Edit2 className="w-4 h-4" />
            </button>
        );
    }

    if (!mounted) return null;

    return createPortal(
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-300" onClick={(e) => e.stopPropagation()}>
            <div className="bg-[#0A0A0A] rounded-2xl border border-white/10 shadow-2xl w-full max-w-2xl overflow-hidden animate-in zoom-in-95 duration-300 relative flex flex-col max-h-[90vh]">
                {/* Noise Texture */}
                <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-5 pointer-events-none mix-blend-overlay" />

                <div className="flex items-center justify-between p-6 border-b border-white/5 relative z-10 bg-[#0A0A0A]">
                    <div>
                        <h3 className="font-bold text-white text-lg tracking-tight">Add Video Content</h3>
                        <p className="text-xs text-gray-500 font-mono mt-1 uppercase tracking-widest">Enhance this lesson</p>
                    </div>
                    <button onClick={() => setIsOpen(false)} className="text-gray-400 hover:text-white transition-colors">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-6 overflow-y-auto relative z-10">
                    {lessonType === 'reading' ? (
                        <div className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-2">
                                    <Video className="w-3 h-3 text-[#FF4D29]" />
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
                                        className="flex-1 px-4 py-3 rounded-xl border border-white/10 bg-white/5 text-white text-sm focus:outline-none focus:border-[#FF4D29]/50 focus:ring-1 focus:ring-[#FF4D29]/50 transition-all placeholder:text-gray-600"
                                        autoFocus
                                    />
                                    <button
                                        type="button"
                                        onClick={handlePaste}
                                        className="px-4 py-3 text-xs font-bold bg-white/5 text-white rounded-xl hover:bg-white/10 border border-white/10 transition-colors whitespace-nowrap uppercase tracking-wider"
                                    >
                                        Paste
                                    </button>
                                </div>
                                <p className="text-[10px] text-gray-500 font-mono">
                                    Supports YouTube, Vimeo, and direct video links.
                                </p>
                            </div>

                            {/* Video Preview */}
                            {videoUrl && !previewError && (
                                <div className="rounded-xl overflow-hidden border border-white/10 bg-black relative group shadow-2xl">
                                    <div className="aspect-video relative">
                                        {getYoutubeId(videoUrl) ? (
                                            <iframe
                                                src={`https://www.youtube.com/embed/${getYoutubeId(videoUrl)}`}
                                                className="w-full h-full absolute inset-0"
                                                frameBorder="0"
                                                allowFullScreen
                                            />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center bg-white/5 text-gray-500 flex-col gap-3">
                                                <Video className="w-10 h-10 opacity-20" />
                                                <span className="text-xs font-mono uppercase tracking-widest">Video Preview</span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="p-4 rounded-xl bg-yellow-500/10 border border-yellow-500/20 text-yellow-500 text-sm flex items-start gap-3">
                            <Video className="w-5 h-5 shrink-0" />
                            <p>Video content is currently only available for "Reading" (Learning) lessons.</p>
                        </div>
                    )}

                    <div className="flex justify-end gap-3 pt-4 border-t border-white/5">
                        <button
                            type="button"
                            onClick={() => setIsOpen(false)}
                            className="px-4 py-2.5 text-sm font-medium text-gray-400 hover:text-white transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={isLoading || (lessonType !== 'reading')}
                            className="px-6 py-2.5 text-sm font-bold bg-[#FF4D29] text-white rounded-xl hover:bg-[#FF3D19] disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 shadow-lg shadow-[#FF4D29]/20 hover:shadow-[#FF4D29]/40 transition-all active:scale-95"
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
