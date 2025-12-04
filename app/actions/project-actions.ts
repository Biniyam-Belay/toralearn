'use server';

import { db } from '@/lib/db';
import { projects } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';

export async function deleteProject(projectId: number) {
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

    await db.delete(projects).where(eq(projects.id, projectId));

    revalidatePath('/dashboard');
}

export async function updateProject(projectId: number, data: { name?: string; northStar?: string }) {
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

export async function updateLesson(projectId: number, moduleIndex: number, lessonIndex: number, data: { videoUrl?: string }) {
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
