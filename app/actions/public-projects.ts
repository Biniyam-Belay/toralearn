'use server';

import { db } from '@/lib/db';
import { projects } from '@/db/schema';
import { eq, desc, and, sql } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

export async function toggleProjectVisibility(projectId: string, isPublic: boolean) {
    await db.update(projects)
        .set({ isPublic })
        .where(eq(projects.id, projectId));

    revalidatePath(`/project/${projectId}`);
    revalidatePath('/explore');
}

export async function getPublicProjects() {
    return await db.query.projects.findMany({
        where: eq(projects.isPublic, true),
        orderBy: [desc(projects.enrollments), desc(projects.createdAt)],
    });
}

export async function getFeaturedProjects() {
    return await db.query.projects.findMany({
        where: eq(projects.isPublic, true),
        orderBy: [desc(projects.enrollments)],
        limit: 3,
    });
}

import { Curriculum } from '@/lib/project-utils';

export async function cloneProject(sourceProjectId: string) {
    // 1. Fetch source project
    const sourceProject = await db.query.projects.findFirst({
        where: eq(projects.id, sourceProjectId),
    });

    if (!sourceProject) {
        throw new Error('Project not found');
    }

    // 2. Create new project for current user
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    const userId = user ? user.id : 'guest_user';

    if (sourceProject.userId === userId) {
        throw new Error("You cannot enroll in your own project.");
    }

    // Sanitize curriculum: Reset progress
    const curriculum = sourceProject.curriculum as unknown as Curriculum;
    const sanitizedCurriculum = {
        ...curriculum,
        modules: curriculum.modules.map(mod => ({
            ...mod,
            lessons: mod.lessons.map(lesson => ({
                ...lesson,
                completed: false // Reset progress
            }))
        }))
    };

    const [newProject] = await db.insert(projects).values({
        userId,
        name: sourceProject.name, // Use exact name (Enrollment style)
        northStar: sourceProject.northStar,
        curriculum: sanitizedCurriculum,
        clonedFromId: sourceProjectId,
        createdAt: new Date(),
    }).returning();

    // 3. Increment enrollments on source
    await db.update(projects)
        .set({ enrollments: sql`${projects.enrollments} + 1` })
        .where(eq(projects.id, sourceProjectId));

    revalidatePath('/explore');
    return newProject.id;
}

export async function syncProjectContent(projectId: string) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) throw new Error("Unauthorized");

    // 1. Fetch user project
    const userProject = await db.query.projects.findFirst({
        where: and(eq(projects.id, projectId), eq(projects.userId, user.id)),
    });

    if (!userProject || !userProject.clonedFromId) {
        throw new Error("Project not found or not linked to a source.");
    }

    // 2. Fetch source project
    const sourceProject = await db.query.projects.findFirst({
        where: eq(projects.id, userProject.clonedFromId),
    });

    if (!sourceProject) {
        throw new Error("Source project no longer exists.");
    }

    // 3. Merge Logic: Update content but preserve progress
    const oldCurriculum = userProject.curriculum as unknown as Curriculum;
    const newCurriculum = sourceProject.curriculum as unknown as Curriculum;

    // Create a map of completed lessons: "ModuleIndex-LessonIndex" -> true
    // We use indices as the primary key for progress for now.
    // Ideally we'd use stable IDs, but we don't have them on lessons yet.
    const completedMap = new Set<string>();
    oldCurriculum.modules.forEach((mod, mIdx) => {
        mod.lessons.forEach((lesson, lIdx) => {
            if (lesson.completed) {
                completedMap.add(`${mIdx}-${lIdx}`);
            }
        });
    });

    // Apply progress to new curriculum
    const mergedCurriculum = {
        ...newCurriculum,
        modules: newCurriculum.modules.map((mod, mIdx) => ({
            ...mod,
            lessons: mod.lessons.map((lesson, lIdx) => ({
                ...lesson,
                completed: completedMap.has(`${mIdx}-${lIdx}`)
            }))
        }))
    };

    // 4. Update user project
    await db.update(projects)
        .set({
            curriculum: mergedCurriculum,
            name: sourceProject.name, // Keep name in sync
            northStar: sourceProject.northStar // Update metadata
        })
        .where(eq(projects.id, projectId));

    revalidatePath(`/project/${projectId}`);
    return { success: true };
}
