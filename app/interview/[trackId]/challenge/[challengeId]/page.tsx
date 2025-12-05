import React from 'react';
import { notFound } from 'next/navigation';
import { INTERVIEW_TRACKS } from '@/lib/interview-data';
import CodingEditorInterface from '@/components/project/CodingEditorInterface';
import QuizInterface from '@/components/interview/QuizInterface';
import { submitInterviewChallenge, getInterviewStatus } from '@/app/actions/interview'; // Interview specific actions

interface PageProps {
    params: Promise<{
        trackId: string;
        challengeId: string;
    }>;
}

export default async function ChallengePage({ params }: PageProps) {
    const { trackId, challengeId } = await params;
    const track = INTERVIEW_TRACKS.find(t => t.id === trackId);

    let challenge;
    if (track) {
        for (const module of track.modules) {
            const found = module.items.find(c => c.id === challengeId);
            if (found) {
                challenge = found;
                break;
            }
        }
    }

    if (!track || !challenge) {
        notFound();
    }

    if (challenge.type === 'quiz') {
        return <QuizInterface challenge={challenge} trackId={trackId} />;
    }

    // Wrap actions to ensure they are treated as server actions when passed to client component
    // Wrap actions to ensure they are treated as server actions when passed to client component
    async function submitChallengeAction(trackId: string, challengeId: string, code: string) {
        'use server';
        return await submitInterviewChallenge(trackId, challengeId, code);
    }

    async function getStatusServerAction(challengeId: string) {
        'use server';
        return await getInterviewStatus(challengeId);
    }

    return (
        <CodingEditorInterface
            challenge={challenge}
            trackId={trackId}
            onSubmitAction={submitChallengeAction}
            getChallengeStatus={getStatusServerAction}
            returnPath={`/interview/${trackId}`}
        />
    );
}
