'use server';

import { db } from '@/lib/db';
import { projects } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { Curriculum } from '@/lib/project-utils';
import { createClient } from '@/lib/supabase/server';

export async function getLessonCompletionStatus(projectId: string, moduleIndex: number, lessonIndex: number) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        return { status: null }; // Not logged in, assume not completed
    }

    const project = await db.query.projects.findFirst({
        where: eq(projects.id, projectId),
    });

    if (!project) {
        return { status: null }; // Project not found
    }

    const curriculum = project.curriculum as unknown as Curriculum;
    const lesson = curriculum.modules[moduleIndex]?.lessons[lessonIndex];

    return { status: lesson?.completed ? 'completed' : null };
}

export async function getLessonStatusForClientComponent(projectId: string, moduleIndex: number, lessonIndex: number, challengeId: string) {
    // The challengeId is received from CodingEditorInterface but not used here directly
    // as projectId, moduleIndex, lessonIndex already identify the lesson.
    return getLessonCompletionStatus(projectId, moduleIndex, lessonIndex);
}
