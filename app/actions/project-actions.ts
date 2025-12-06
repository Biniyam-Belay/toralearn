'use server';

import { db } from '@/lib/db';
import { projects, comments, curriculumNodes, chatHistory, geminiCache, projectFiles, spacedRepetitionItems, lessonFeedback } from '@/db/schema';
import { eq, sql } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';

export async function deleteProject(projectId: string) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        throw new Error('Unauthorized');
    }

    // Verify ownership
    const project = await db.query.projects.findFirst({
        where: eq(projects.id, projectId),
    });

    if (!project) {
        throw new Error('Project not found');
    }

    if (project.userId !== user.id) {
        throw new Error('Unauthorized: You do not own this project');
    }

    // Delete related records first to satisfy foreign key constraints
    await db.delete(comments).where(eq(comments.projectId, projectId));
    await db.delete(curriculumNodes).where(eq(curriculumNodes.projectId, projectId));
    await db.delete(chatHistory).where(eq(chatHistory.projectId, projectId));
    await db.delete(geminiCache).where(eq(geminiCache.projectId, projectId));
    await db.delete(projectFiles).where(eq(projectFiles.projectId, projectId));
    await db.delete(spacedRepetitionItems).where(eq(spacedRepetitionItems.projectId, projectId));
    await db.delete(lessonFeedback).where(eq(lessonFeedback.projectId, projectId));

    // Decrement enrollments on source project if this was a clone
    if (project.clonedFromId) {
        await db.update(projects)
            .set({ enrollments: sql`${projects.enrollments} - 1` })
            .where(eq(projects.id, project.clonedFromId));
    }

    // Finally delete the project
    await db.delete(projects).where(eq(projects.id, projectId));

    revalidatePath('/dashboard');
    revalidatePath('/explore');
}

export async function updateProject(projectId: string, data: { name?: string; northStar?: string }) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        throw new Error('Unauthorized');
    }

    // Verify ownership
    const project = await db.query.projects.findFirst({
        where: eq(projects.id, projectId),
    });

    if (!project) {
        throw new Error('Project not found');
    }

    if (project.userId !== user.id) {
        throw new Error('Unauthorized: You do not own this project');
    }

    await db.update(projects)
        .set({
            name: data.name || project.name,
            northStar: data.northStar || project.northStar,
        })
        .where(eq(projects.id, projectId));

    revalidatePath('/dashboard');
    revalidatePath(`/project/${projectId}`);
}

export async function updateLesson(projectId: string, moduleIndex: number, lessonIndex: number, data: { videoUrl?: string }) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        throw new Error('Unauthorized');
    }

    // Verify ownership
    const project = await db.query.projects.findFirst({
        where: eq(projects.id, projectId),
    });

    if (!project) {
        throw new Error('Project not found');
    }

    if (project.userId !== user.id) {
        throw new Error('Unauthorized: You do not own this project');
    }

    const curriculum = project.curriculum as any;
    if (!curriculum || !curriculum.modules || !curriculum.modules[moduleIndex] || !curriculum.modules[moduleIndex].lessons[lessonIndex]) {
        throw new Error('Lesson not found');
    }

    // Update lesson data
    if (data.videoUrl !== undefined) {
        curriculum.modules[moduleIndex].lessons[lessonIndex].videoUrl = data.videoUrl;
    }

    await db.update(projects)
        .set({ curriculum })
        .where(eq(projects.id, projectId));

    revalidatePath(`/project/${projectId}`);
}
