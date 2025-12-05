import React from 'react';
import { notFound } from 'next/navigation';
import { INTERVIEW_TRACKS } from '@/lib/interview-data';
import InterviewPlanDisplay from '@/components/interview/InterviewPlanDisplay';

interface PageProps {
    params: Promise<{
        trackId: string;
    }>;
}

export default async function TrackPage({ params }: PageProps) {
    const { trackId } = await params;
    const track = INTERVIEW_TRACKS.find(t => t.id === trackId);

    if (!track) {
        notFound();
    }

    // Adapt the static track data to the expected InterviewPlanDisplayProps.plan structure
    const displayPlan = {
        id: track.id,
        targetRole: track.title, // Use track title as target role
        experienceLevel: 'Curated', // Default for static tracks
        createdAt: new Date(), // Use current date or a fixed date
        curriculum: {
            modules: track.modules,
        },
    };

    return <InterviewPlanDisplay plan={displayPlan} trackId={trackId} />;
}