import React from 'react';
import { notFound } from 'next/navigation';
import { getInterviewPlan } from '@/app/actions/interview-generator';
import InterviewPlanDisplay from '@/components/interview/InterviewPlanDisplay';

interface PageProps {
    params: Promise<{
        planId: string;
    }>;
}

export default async function InterviewPlanPage({ params }: PageProps) {
    const { planId } = await params;
    const plan = await getInterviewPlan(parseInt(planId));

    if (!plan) {
        notFound();
    }

    // Adapt the generated plan to the expected InterviewPlanDisplayProps.plan structure
    const displayPlan = {
        id: plan.id,
        targetRole: plan.targetRole,
        experienceLevel: plan.experienceLevel,
        createdAt: plan.createdAt,
        curriculum: plan.curriculum as any, // Cast to any to match structure
    };

    return <InterviewPlanDisplay plan={displayPlan} />;
}