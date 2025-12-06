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
                onClick={() => setIsOpen(true)}
                className="p-2.5 rounded-xl text-gray-400 hover:text-white hover:bg-white/5 border border-transparent hover:border-white/10 transition-all duration-300"
                title="Edit Project"
            >
                <Edit2 className="w-4 h-4" />
            </button>
        );
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-300">
            <div className="bg-[#0A0A0A] rounded-2xl border border-white/10 shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-300 relative">
                {/* Noise Texture */}
                <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-5 pointer-events-none mix-blend-overlay" />

                <div className="flex items-center justify-between p-6 border-b border-white/5 relative z-10">
                    <h3 className="font-bold text-white text-lg tracking-tight">Edit Project</h3>
                    <button onClick={() => setIsOpen(false)} className="text-gray-400 hover:text-white transition-colors">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-6 relative z-10">
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Project Name</label>
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="w-full px-4 py-3 rounded-xl border border-white/10 bg-white/5 text-white text-sm focus:outline-none focus:border-[#FF4D29]/50 focus:ring-1 focus:ring-[#FF4D29]/50 transition-all placeholder:text-gray-600"
                            required
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">North Star (Goal)</label>
                        <textarea
                            value={northStar}
                            onChange={(e) => setNorthStar(e.target.value)}
                            className="w-full px-4 py-3 rounded-xl border border-white/10 bg-white/5 text-white text-sm focus:outline-none focus:border-[#FF4D29]/50 focus:ring-1 focus:ring-[#FF4D29]/50 transition-all placeholder:text-gray-600 min-h-[120px] resize-none"
                            required
                        />
                    </div>
                    <div className="flex justify-end gap-3 pt-4">
                        <button
                            type="button"
                            onClick={() => setIsOpen(false)}
                            className="px-4 py-2.5 text-sm font-medium text-gray-400 hover:text-white transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="px-6 py-2.5 text-sm font-bold bg-[#FF4D29] text-white rounded-xl hover:bg-[#FF3D19] disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 shadow-lg shadow-[#FF4D29]/20 hover:shadow-[#FF4D29]/40 transition-all active:scale-95"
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
