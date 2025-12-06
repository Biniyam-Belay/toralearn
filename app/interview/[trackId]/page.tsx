import React from 'react';
import { notFound } from 'next/navigation';
import InterviewPlanDisplay from '@/components/interview/InterviewPlanDisplay';
import { db } from '@/lib/db';
import { interviewTracks } from '@/db/schema';
import { eq } from 'drizzle-orm';

interface PageProps {
    params: Promise<{
        trackId: string;
    }>;
}

export default async function TrackPage({ params }: PageProps) {
    const { trackId } = await params;

    const track = await db.query.interviewTracks.findFirst({
        where: eq(interviewTracks.id, trackId),
        with: {
            modules: {
                orderBy: (modules, { asc }) => [asc(modules.order)],
                with: {
                    challenges: {
                        orderBy: (challenges, { asc }) => [asc(challenges.order)],
                    }
                }
            }
        }
    });

    if (!track) {
        notFound();
    }

    // Adapt the DB data to the expected InterviewPlanDisplayProps.plan structure
    // We map 'challenges' to 'items' to match the component's expectation
    const adaptedModules = track.modules.map(mod => ({
        ...mod,
        items: mod.challenges.map(chal => ({
            ...chal,
            difficulty: chal.difficulty as "Easy" | "Medium" | "Hard",
            type: chal.type as "quiz" | "javascript" | "react" | "behavioral",
            starterCode: chal.starterCode || undefined,
            solutionCode: chal.solutionCode || undefined,
            testCases: chal.testCases || undefined,
            behavioralPrompt: chal.behavioralPrompt || undefined,
            tags: chal.tags || undefined,
            hints: chal.hints || undefined,
            xp: chal.xp || undefined,
        }))
    }));

    const displayPlan = {
        id: track.id,
        targetRole: track.title,
        experienceLevel: 'Curated',
        createdAt: new Date(),
        curriculum: {
            modules: adaptedModules,
        },
    };

    return <InterviewPlanDisplay plan={displayPlan} trackId={trackId} />;
}