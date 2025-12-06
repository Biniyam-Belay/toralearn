'use client';

import { deleteProject } from '@/app/actions/project-actions';
import { Trash2, LogOut } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useConfirm, useToast } from '@/components/providers/UIProvider';

interface DeleteProjectButtonProps {
    projectId: string;
    projectName: string;
    isCloned?: boolean;
    className?: string;
}

export function DeleteProjectButton({ projectId, projectName, isCloned, className }: DeleteProjectButtonProps) {
    const confirm = useConfirm();
    const toast = useToast();
    const router = useRouter();

    const handleDelete = (e: React.MouseEvent) => {
        e.preventDefault(); // Prevent link navigation
        e.stopPropagation();

        const action = isCloned ? "unenroll from" : "delete";
        const warning = isCloned ? "" : " This action cannot be undone.";

        confirm({
            title: isCloned ? "Unenroll Course?" : "Delete Project?",
            description: `Are you sure you want to ${action} "${projectName}"?${warning}`,
            confirmText: isCloned ? "Unenroll" : "Delete",
            variant: "danger",
            onConfirm: async () => {
                try {
                    await deleteProject(projectId);
                    toast(isCloned ? "Unenrolled successfully" : "Project deleted successfully", "success");
                    router.refresh();
                } catch (error) {
                    console.error('Failed to delete project:', error);
                    toast("Failed to delete. Please try again.", "error");
                    throw error;
                }
            }
        });
    };

    return (
        <button
            onClick={handleDelete}
            className={`p-2 rounded-full transition-colors ${className || 'text-muted-foreground hover:text-destructive hover:bg-destructive/10'}`}
            title={isCloned ? "Unenroll" : "Delete Project"}
        >
            {isCloned ? (
                <LogOut className="w-4 h-4" />
            ) : (
                <Trash2 className="w-4 h-4" />
            )}
        </button>
    );
}
