'use client';

import { useState } from 'react';
import { updateLesson } from '@/app/actions/project-actions';
import { X, Loader2, Video, Edit2 } from 'lucide-react';
import { getYoutubeId } from '@/lib/video-utils';

interface EditLessonModalProps {
    projectId: number;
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
                className="p-2 rounded-full text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"
                title="Edit Lesson Content"
            >
                <Edit2 className="w-4 h-4" />
            </button>
        );
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200" onClick={(e) => e.stopPropagation()}>
            <div className="bg-background rounded-xl border border-border shadow-2xl w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-200 flex flex-col max-h-[90vh]">
                <div className="flex items-center justify-between p-6 border-b border-border bg-muted/30">
                    <div>
                        <h3 className="text-lg font-semibold tracking-tight">Add Video Content</h3>
                        <p className="text-sm text-muted-foreground">Enhance this lesson with a video tutorial.</p>
                    </div>
                    <button onClick={() => setIsOpen(false)} className="text-muted-foreground hover:text-foreground p-1 rounded-full hover:bg-muted transition-colors">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-6 overflow-y-auto">
                    {lessonType === 'reading' ? (
                        <div className="space-y-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium flex items-center gap-2 text-foreground">
                                    <Video className="w-4 h-4 text-primary" />
                                    Video URL
                                </label>
                                <div className="flex gap-2">
                                    <input
                                        type="url"
                                        value={videoUrl}
                                        onChange={(e) => {
                                            setVideoUrl(e.target.value);
                                            setPreviewError(false);
                                        }}
                                        placeholder="https://www.youtube.com/watch?v=..."
                                        className="flex-1 px-3 py-2 rounded-md border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-shadow"
                                        autoFocus
                                    />
                                    <button
                                        type="button"
                                        onClick={handlePaste}
                                        className="px-3 py-2 text-xs font-medium bg-secondary text-secondary-foreground rounded-md hover:bg-secondary/80 transition-colors whitespace-nowrap"
                                    >
                                        Paste
                                    </button>
                                </div>
                                <p className="text-[11px] text-muted-foreground">
                                    Supports YouTube, Vimeo, and direct video links.
                                </p>
                            </div>

                            {/* Video Preview */}
                            {videoUrl && !previewError && (
                                <div className="rounded-lg overflow-hidden border border-border bg-black/5 relative group">
                                    <div className="aspect-video relative">
                                        {getYoutubeId(videoUrl) ? (
                                            <iframe
                                                src={`https://www.youtube.com/embed/${getYoutubeId(videoUrl)}`}
                                                className="w-full h-full absolute inset-0"
                                                frameBorder="0"
                                                allowFullScreen
                                            />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center bg-muted text-muted-foreground flex-col gap-2">
                                                <Video className="w-8 h-8 opacity-50" />
                                                <span className="text-xs">Video Preview</span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="p-4 rounded-lg bg-yellow-500/10 border border-yellow-500/20 text-yellow-600 dark:text-yellow-400 text-sm flex items-start gap-3">
                            <Video className="w-5 h-5 shrink-0" />
                            <p>Video content is currently only available for "Reading" (Learning) lessons.</p>
                        </div>
                    )}

                    <div className="flex justify-end gap-3 pt-2">
                        <button
                            type="button"
                            onClick={() => setIsOpen(false)}
                            className="px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted/50 rounded-md transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={isLoading || (lessonType !== 'reading')}
                            className="px-6 py-2 text-sm font-medium bg-primary text-primary-foreground rounded-md hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 shadow-sm transition-all hover:shadow-md"
                        >
                            {isLoading && <Loader2 className="w-3 h-3 animate-spin" />}
                            Save Video
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
