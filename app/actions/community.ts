'use server';

import { db } from '@/lib/db';
import { comments, users } from '@/db/schema';
import { eq, and, desc } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';

export async function getComments(projectId: number, moduleIndex: number, lessonIndex: number) {
    const result = await db.select({
        id: comments.id,
        content: comments.content,
        userId: comments.userId,
        createdAt: comments.createdAt,
        user: {
            name: users.name,
            avatarUrl: users.avatarUrl,
            email: users.email
        }
    })
        .from(comments)
        .leftJoin(users, eq(comments.userId, users.clerkId)) // Join on clerkId (Supabase ID)
        .where(and(
            eq(comments.projectId, projectId),
            eq(comments.moduleIndex, moduleIndex),
            eq(comments.lessonIndex, lessonIndex)
        ))
        .orderBy(desc(comments.createdAt));

    return result;
}

export async function postComment(
    projectId: number,
    moduleIndex: number,
    lessonIndex: number,
    content: string
) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    const userId = user ? user.id : 'guest_user';

    await db.insert(comments).values({
        projectId,
        moduleIndex,
        lessonIndex,
        userId,
        content,
    });

    revalidatePath(`/project/${projectId}`);
}
