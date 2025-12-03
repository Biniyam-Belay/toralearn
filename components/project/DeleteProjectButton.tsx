'use client';

import { useState } from 'react';
import { deleteProject } from '@/app/actions/project-actions';
import { Trash2, Loader2, LogOut } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface DeleteProjectButtonProps {
    projectId: number;
    projectName: string;
    isCloned?: boolean;
    className?: string;
}

export function DeleteProjectButton({ projectId, projectName, isCloned, className }: DeleteProjectButtonProps) {
    const [isDeleting, setIsDeleting] = useState(false);
    const router = useRouter();

    const handleDelete = async (e: React.MouseEvent) => {
        e.preventDefault(); // Prevent link navigation
        e.stopPropagation();

        const action = isCloned ? "unenroll from" : "delete";
        const warning = isCloned ? "" : " This action cannot be undone.";

        if (!confirm(`Are you sure you want to ${action} "${projectName}"?${warning}`)) {
            return;
        }

        setIsDeleting(true);
        try {
            await deleteProject(projectId);
            router.refresh();
        } catch (error) {
            console.error('Failed to delete project:', error);
            alert('Failed to delete project. Please try again.');
        } finally {
            setIsDeleting(false);
        }
    };

    return (
        <button
            onClick={handleDelete}
            disabled={isDeleting}
            className={`p-2 rounded-full transition-colors ${className || 'text-muted-foreground hover:text-destructive hover:bg-destructive/10'}`}
            title={isCloned ? "Unenroll" : "Delete Project"}
        >
            {isDeleting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
            ) : isCloned ? (
                <LogOut className="w-4 h-4" />
            ) : (
                <Trash2 className="w-4 h-4" />
            )}
        </button>
    );
}
