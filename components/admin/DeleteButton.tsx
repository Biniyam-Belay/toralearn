"use client";

import { Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useConfirm, useToast } from "@/components/providers/UIProvider";

interface DeleteButtonProps {
    id: string | number;
    onDelete: (id: any) => Promise<void>;
    entityName: string;
    warningMessage?: string;
    className?: string;
    iconSize?: number;
}

export default function DeleteButton({
    id,
    onDelete,
    entityName,
    warningMessage = "This action cannot be undone.",
    className = "",
    iconSize = 16
}: DeleteButtonProps) {
    const confirm = useConfirm();
    const toast = useToast();
    const router = useRouter();

    const handleDelete = () => {
        confirm({
            title: `Delete ${entityName}?`,
            description: `Are you sure you want to delete this ${entityName.toLowerCase()}? ${warningMessage}`,
            confirmText: "Delete",
            variant: "danger",
            onConfirm: async () => {
                try {
                    await onDelete(id);
                    toast(`${entityName} deleted successfully`, "success");
                    router.refresh();
                } catch (error) {
                    console.error("Failed to delete:", error);
                    toast("Failed to delete. Please try again.", "error");
                    throw error; // Re-throw to keep modal open if needed, or let it close. 
                    // Actually UIProvider handles error logging but closes modal on success.
                }
            }
        });
    };

    return (
        <button
            onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                handleDelete();
            }}
            className={`text-gray-500 hover:text-red-500 transition-colors ${className}`}
            title={`Delete ${entityName}`}
        >
            <Trash2 size={iconSize} />
        </button>
    );
}
