'use client';

import { useState, useTransition } from 'react';
import { postComment } from '@/app/actions/community';
import { MessageSquare, Send } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface Comment {
    id: number;
    content: string;
    userId: string;
    createdAt: Date;
    user?: {
        name: string | null;
        avatarUrl: string | null;
        email: string;
    } | null;
}

interface CommentSectionProps {
    projectId: number;
    moduleIndex: number;
    lessonIndex: number;
    initialComments: Comment[];
    currentUserId: string; // Placeholder for now
}

export function CommentSection({
    projectId,
    moduleIndex,
    lessonIndex,
    initialComments,
    currentUserId,
}: CommentSectionProps) {
    const [comments, setComments] = useState(initialComments);
    const [newComment, setNewComment] = useState('');
    const [isPending, startTransition] = useTransition();

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!newComment.trim()) return;

        const tempComment = {
            id: Date.now(),
            content: newComment,
            userId: currentUserId,
            createdAt: new Date(),
        };

        setComments([tempComment, ...comments]);
        setNewComment('');

        startTransition(async () => {
            await postComment(projectId, moduleIndex, lessonIndex, tempComment.content);
        });
    };

    return (
        <div className="mt-12 border-t border-slate-200 dark:border-slate-800 pt-8">
            <h3 className="text-xl font-semibold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
                <MessageSquare className="w-5 h-5" />
                Discussion
            </h3>

            <form onSubmit={handleSubmit} className="mb-8 relative">
                <textarea
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    placeholder="Ask a question or share your thoughts..."
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 min-h-[100px] focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none transition-all"
                />
                <button
                    type="submit"
                    disabled={!newComment.trim() || isPending}
                    className="absolute bottom-4 right-4 p-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                    <Send className="w-4 h-4" />
                </button>
            </form>

            <div className="space-y-6">
                <AnimatePresence initial={false}>
                    {comments.map((comment) => (
                        <motion.div
                            key={comment.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="flex gap-4"
                        >
                            <div className="w-10 h-10 rounded-full bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-bold flex-shrink-0 overflow-hidden">
                                {comment.user?.avatarUrl ? (
                                    <img src={comment.user.avatarUrl} alt={comment.user.name || 'User'} className="w-full h-full object-cover" />
                                ) : (
                                    (comment.user?.name?.[0] || comment.userId.charAt(0)).toUpperCase()
                                )}
                            </div>
                            <div className="flex-1">
                                <div className="flex items-center gap-2 mb-1">
                                    <span className="font-medium text-slate-900 dark:text-white">
                                        {comment.user?.name || comment.userId}
                                    </span>
                                    <span className="text-xs text-slate-500">
                                        {new Date(comment.createdAt).toLocaleDateString()}
                                    </span>
                                </div>
                                <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                                    {comment.content}
                                </p>
                            </div>
                        </motion.div>
                    ))}
                </AnimatePresence>
                {comments.length === 0 && (
                    <p className="text-slate-500 text-center italic">No comments yet. Be the first to start the discussion!</p>
                )}
            </div>
        </div>
    );
}
