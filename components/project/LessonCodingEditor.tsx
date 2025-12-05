'use client';

import React from 'react';
import { notFound } from 'next/navigation'; // Still keep notFound for truly non-existent lessons
import CodingEditorInterface from './CodingEditorInterface';
import { Curriculum } from '@/lib/project-utils'; // Keep Curriculum import for type
import { Challenge } from '@/lib/interview-data'; // Re-use Challenge interface for structure
import { saveProjectFile, submitChallenge, toggleLessonCompletion } from '@/app/actions/main'; // Project specific actions
import { getLessonCompletionStatus, getLessonStatusForClientComponent } from '@/app/actions/project'; // New Server Action
// Link and Button imports are no longer needed here as the graceful fallback is removed.
// import Link from 'next/link';
// import { Button } from '@/components/ui/button';

interface LessonCodingEditorProps {
    projectId: number;
    moduleIndex: number;
    lessonIndex: number;
    initialCurriculum: Curriculum;
}

export default function LessonCodingEditor({
    projectId,
    moduleIndex,
    lessonIndex,
    initialCurriculum
}: LessonCodingEditorProps) {
    const lesson = initialCurriculum.modules[moduleIndex]?.lessons[lessonIndex];

    if (!lesson) {
        notFound(); // Still 404 if lesson genuinely doesn't exist
    }

    // Now, we assume lesson.type is 'coding' or 'capstone' because NeoLayout enforces it.
    // The previous conditional render for non-coding lessons is removed.

    const lessonCriteria = lesson.description || ''; // Use lesson description as criteria for AI

    // Adapt the lesson structure to the Challenge interface expected by CodingEditorInterface
    // This part might need refinement based on how `lesson.files` is structured
    const challenge: Challenge = {
        id: `${projectId}-${moduleIndex}-${lessonIndex}`, // Unique ID for this lesson
        title: lesson.title,
        description: lesson.description,
        difficulty: 'Medium', // Default for now, could be derived from lesson
        timeLimit: 60, // Default for now
        type: 'javascript', // Default, logic to determine actual type will be below
        starterCode: JSON.stringify(lesson.files || {}), // Assuming lesson.files is a Record<string, string>
        solutionCode: '', // Not used for lessons in this context, or loaded from a solution file
        testCases: '', // Tests are handled by AI in submitChallenge, or explicit test files
    };

    // Heuristic for challenge.type (copying from submitChallenge logic in main.tsx)
    const fileKeys = Object.keys(lesson.files || {});
    const mainFile = fileKeys.find(f =>
        f.endsWith('.js') || f.endsWith('.jsx') || f.endsWith('.ts') || f.endsWith('.tsx') ||
        f.endsWith('.py') || f.endsWith('.java') || f.endsWith('.c++') || f.endsWith('.c') || // Changed cpp to c++
        f.endsWith('.go') || f.endsWith('.rs') || f.endsWith('.vue') || f.endsWith('.svelte')
    ) || fileKeys[0];

    const extension = mainFile?.split('.').pop();
    if (extension) {
        switch (extension) {
            case 'py': challenge.type = 'python'; break;
            case 'ts': challenge.type = 'javascript'; break; // Treat TS as JS for sandpack template
            case 'java': challenge.type = 'java'; break;
            case 'c++': challenge.type = 'c++'; break;
            case 'c': challenge.type = 'c'; break;
            case 'go': challenge.type = 'go'; break;
            case 'rs': challenge.type = 'rust'; break;
            case 'vue': challenge.type = 'javascript'; break; // Treat Vue as JS
            case 'svelte': challenge.type = 'javascript'; break; // Treat Svelte as JS
            case 'tsx': challenge.type = 'react'; break; // Specific for React
            case 'jsx': challenge.type = 'react'; break; // Specific for React
            default: challenge.type = 'javascript'; // Default
        }
    }


    const handleLessonSubmit = async (pTrackId: string, pChallengeId: string, code: string) => {
        // Here, pTrackId is actually projectId (string) and pChallengeId is lessonId (string)
        // We need to pass projectId, moduleIndex, lessonIndex, fileContents, lessonCriteria
        const result = await submitChallenge(projectId, moduleIndex, lessonIndex, code, lessonCriteria);
        return result;
    };

    // Memoize this function so it's stable across renders
    const memoizedGetLessonStatus = React.useCallback(async (challengeId: string) => {
        // Use the new Server Action to get lesson completion status
        const statusResult = await getLessonCompletionStatus(projectId, moduleIndex, lessonIndex);
        return { status: statusResult.status };
    }, [projectId, moduleIndex, lessonIndex]);

    // returnPath to the project lesson page
    const returnPath = `/project/${projectId}`;

    return (
        <CodingEditorInterface
            challenge={challenge}
            trackId={String(projectId)} // Project ID acts as trackId
            onSubmitAction={handleLessonSubmit}
            // Pass the Server Action directly
            getChallengeStatus={(challengeId: string) => getLessonStatusForClientComponent(projectId, moduleIndex, lessonIndex, challengeId)}
            returnPath={returnPath}
        />
    );
}
