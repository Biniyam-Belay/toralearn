'use server';

import { db } from '@/lib/db';
import { projects } from '@/db/schema';
import { eq, desc, and, sql } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

export async function toggleProjectVisibility(projectId: number, isPublic: boolean) {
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
        with: {
            // In a real app we'd join with users to get author name
        }
    });
}

export async function cloneProject(sourceProjectId: number) {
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

    const [newProject] = await db.insert(projects).values({
        userId,
        name: `${sourceProject.name} (Copy)`,
        northStar: sourceProject.northStar,
        curriculum: sourceProject.curriculum, // Copy the JSON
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
