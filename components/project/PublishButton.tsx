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
        flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium transition-all
        ${isPublic
                    ? 'bg-green-100 text-green-700 hover:bg-green-200 dark:bg-green-900/30 dark:text-green-400'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-400'
                }
      `}
            title={isPublic ? "Public: Visible to everyone" : "Private: Only visible to you"}
        >
            {loading ? (
                <Loader2 className="w-3 h-3 animate-spin" />
            ) : isPublic ? (
                <Globe className="w-3 h-3" />
            ) : (
                <Lock className="w-3 h-3" />
            )}
            <span>{isPublic ? 'Public' : 'Private'}</span>
        </button>
    );
}
