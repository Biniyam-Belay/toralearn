import React from 'react';
import { notFound } from 'next/navigation';
import { db } from '@/lib/db';
import { interviewChallenges } from '@/db/schema';
import { eq } from 'drizzle-orm';
import CodingEditorInterface from '@/components/project/CodingEditorInterface';
import QuizInterface from '@/components/interview/QuizInterface';
import { submitInterviewChallenge, getInterviewStatus } from '@/app/actions/interview'; // Interview specific actions

interface PageProps {
    params: Promise<{
        trackId: string;
        challengeId: string;
    }>;
}

import { Challenge } from '@/lib/interview-data';

export default async function ChallengePage({ params }: PageProps) {
    const { trackId, challengeId } = await params;

    const challengeData = await db.query.interviewChallenges.findFirst({
        where: eq(interviewChallenges.id, challengeId),
        with: {
            quizQuestions: {
                orderBy: (questions, { asc }) => [asc(questions.order)],
            }
        }
    });

    if (!challengeData) {
        notFound();
    }

    const challenge = challengeData as unknown as Challenge;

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
