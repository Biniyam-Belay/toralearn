'use client';

import { useState } from 'react';
import { toggleProjectVisibility } from '@/app/actions/public-projects';
import { Globe, Lock, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';

interface PublishButtonProps {
    projectId: string;
    initialIsPublic: boolean;
    clonedFromId?: string | null;
}

export function PublishButton({ projectId, initialIsPublic, clonedFromId }: PublishButtonProps) {
    if (clonedFromId) return null; // Cannot publish cloned projects
    const [isPublic, setIsPublic] = useState(initialIsPublic);
    const [loading, setLoading] = useState(false);

    const handleToggle = async () => {
        setLoading(true);
        const newState = !isPublic;
        try {
            await toggleProjectVisibility(projectId, newState);
            setIsPublic(newState);
        } catch (error) {
            console.error('Failed to toggle visibility:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <button
            onClick={handleToggle}
            disabled={loading}
            className={`
        flex items-center gap-2 px-4 py-2 rounded-full text-[11px] font-bold uppercase tracking-widest transition-all active:scale-95 shadow-sm border
        ${isPublic
                    ? 'bg-[#111] text-[#CCFF00] border-[#111] hover:bg-[#333]'
                    : 'bg-white border-black/[0.04] text-[#111]/50 hover:bg-black/[0.02] hover:text-[#111]'
                }
      `}
            title={isPublic ? "Public: Visible to everyone" : "Private: Only visible to you"}
        >
            {loading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : isPublic ? (
                <Globe className="w-3.5 h-3.5" />
            ) : (
                <Lock className="w-3.5 h-3.5" />
            )}
            <span>{isPublic ? 'Public' : 'Private'}</span>
        </button>
    );
}
