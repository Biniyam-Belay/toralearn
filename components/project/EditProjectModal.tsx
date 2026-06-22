'use client';

import { useState } from 'react';
import { updateProject } from '@/app/actions/project-actions';
import { X, Loader2, Edit2 } from 'lucide-react';

interface EditProjectModalProps {
    projectId: string;
    initialName: string;
    initialNorthStar: string;
}

export function EditProjectModal({ projectId, initialName, initialNorthStar }: EditProjectModalProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [name, setName] = useState(initialName);
    const [northStar, setNorthStar] = useState(initialNorthStar);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            await updateProject(projectId, { name, northStar });
            setIsOpen(false);
        } catch (error) {
            console.error(error);
            alert('Failed to update project');
        } finally {
            setIsLoading(false);
        }
    };

    if (!isOpen) {
        return (
            <button
                onClick={(e) => { e.preventDefault(); e.stopPropagation(); setIsOpen(true); }}
                className="p-2 rounded-full text-[#111]/70 hover:text-[#111] hover:bg-black/[0.04] transition-all duration-300"
                title="Edit Project"
            >
                <Edit2 className="w-4 h-4" />
            </button>
        );
    }

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm p-4"
            onClick={(e) => { if (e.target === e.currentTarget) setIsOpen(false); }}
        >
            <div
                className="bg-white rounded-[1.5rem] shadow-2xl shadow-black/10 w-full max-w-md overflow-hidden border border-black/[0.04]"
                style={{ animation: 'fadeInUp 0.3s cubic-bezier(0.23, 1, 0.32, 1)' }}
            >
                <div className="flex items-center justify-between p-6 border-b border-black/[0.04]">
                    <h3 className="font-bold text-[#111] text-lg tracking-tight">Edit Project</h3>
                    <button
                        onClick={() => setIsOpen(false)}
                        className="w-8 h-8 rounded-full flex items-center justify-center text-[#111]/70 hover:bg-black/[0.04] hover:text-[#111] transition-colors"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-5">
                    <div className="space-y-2">
                        <label className="text-[10px] font-bold text-[#111]/70 uppercase tracking-wider">Project Name</label>
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="w-full px-4 py-3 rounded-xl border border-black/[0.06] bg-[var(--background)] text-[#111] text-sm focus:outline-none focus:border-[#111]/20 focus:ring-1 focus:ring-[#111]/10 transition-all placeholder:text-[#111]/20"
                            required
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-[10px] font-bold text-[#111]/70 uppercase tracking-wider">North Star (Goal)</label>
                        <textarea
                            value={northStar}
                            onChange={(e) => setNorthStar(e.target.value)}
                            className="w-full px-4 py-3 rounded-xl border border-black/[0.06] bg-[var(--background)] text-[#111] text-sm focus:outline-none focus:border-[#111]/20 focus:ring-1 focus:ring-[#111]/10 transition-all placeholder:text-[#111]/20 min-h-[120px] resize-none"
                            required
                        />
                    </div>
                    <div className="flex justify-end gap-3 pt-2">
                        <button
                            type="button"
                            onClick={() => setIsOpen(false)}
                            className="px-4 py-2.5 text-sm font-semibold text-[#111]/70 hover:text-[#111] transition-colors rounded-full"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="px-6 py-2.5 text-sm font-bold bg-[#111] text-white rounded-full hover:bg-[#333] disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 transition-all active:scale-95"
                        >
                            {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                            Save Changes
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
