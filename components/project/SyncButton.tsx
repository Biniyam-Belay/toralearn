'use client';

import { useState } from 'react';
import { RefreshCw, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { syncProjectContent } from '@/app/actions/public-projects';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';

interface SyncButtonProps {
    projectId: number;
    clonedFromId: number | null;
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
                bg-black/50 border-white/10 hover:bg-white/10 text-xs font-medium gap-2 transition-all duration-300
                ${isSyncing ? "scale-95 opacity-80" : "hover:scale-105 active:scale-95"}
            `}
        >
            <RefreshCw size={14} className={`transition-transform duration-700 ${isSyncing ? "animate-spin" : ""}`} />
            {isSyncing ? "Syncing..." : "Sync Updates"}
        </Button>
    );
}
