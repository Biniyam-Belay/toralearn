'use client';

import { useState } from 'react';
import { RefreshCw, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { syncProjectContent } from '@/app/actions/public-projects';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';

interface SyncButtonProps {
    projectId: string;
    clonedFromId: string | null;
}

export function SyncButton({ projectId, clonedFromId }: SyncButtonProps) {
    const [isSyncing, setIsSyncing] = useState(false);
    const router = useRouter();

    if (!clonedFromId) return null;

    const handleSync = async () => {
        setIsSyncing(true);
        try {
            await syncProjectContent(projectId);
            toast.success("Project synced successfully! Content updated.");
            router.refresh();
        } catch (error: any) {
            toast.error("Failed to sync project: " + error.message);
        } finally {
            setIsSyncing(false);
        }
    };

    return (
        <Button
            variant="outline"
            size="sm"
            onClick={handleSync}
            disabled={isSyncing}
            className={`
                bg-white border-black/[0.04] text-[#111]/70 hover:text-[#111] hover:bg-black/[0.02] text-[11px] font-bold uppercase tracking-widest gap-2 transition-all duration-300 rounded-full h-auto py-2 px-4 shadow-sm
                ${isSyncing ? "opacity-80" : "active:scale-95"}
            `}
        >
            <RefreshCw size={14} className={`transition-transform duration-700 ${isSyncing ? "animate-spin" : ""}`} />
            {isSyncing ? "Syncing..." : "Sync Updates"}
        </Button>
    );
}
