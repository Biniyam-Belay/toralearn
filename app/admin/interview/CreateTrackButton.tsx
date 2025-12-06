import { Plus } from 'lucide-react';
import { createTrack } from '../interview-actions';

export function CreateTrackButton() {
    return (
        <form action={async () => {
            'use server';
            const id = `track-${Date.now()}`;
            await createTrack({
                id,
                title: 'New Track',
                description: 'Description here...',
                icon: 'Layout',
                order: 99
            });
        }}>
            <button className="px-4 py-2 bg-[#FF4D29] text-white text-sm font-bold rounded-lg hover:bg-[#FF3D19] transition-colors shadow-lg shadow-[#FF4D29]/20 flex items-center gap-2">
                <Plus size={16} />
                Create Track
            </button>
        </form>
    );
}
