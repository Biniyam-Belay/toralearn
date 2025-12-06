'use server';

import { db } from '@/lib/db';
import { users, projects, comments, activityLog, lessonFeedback } from '@/db/schema';
import { eq, sql } from 'drizzle-orm';
import { createClient } from '@/lib/supabase/server';


async function recalculateUserXP(userId: string) {
    const userProjects = await db.query.projects.findMany({
        where: eq(projects.userId, userId),
    });

    let totalXP = 0;
    for (const project of userProjects) {
        const curriculum = project.curriculum as any;
        if (curriculum && curriculum.modules) {
            for (const module of curriculum.modules) {
                if (module.lessons) {
                    for (const lesson of module.lessons) {
                        if (lesson.completed) {
                            totalXP += 100;
                        }
                    }
                }
            }
        }
    }

    if (totalXP > 0) {
        console.log(`[recalculateUserXP] Updating user ${userId} XP to ${totalXP}`);
        await db.update(users)
            .set({ xp: totalXP })
            .where(eq(users.clerkId, userId));
    }
}

export async function syncUser(user: { id: string; email?: string; user_metadata?: { full_name?: string; avatar_url?: string } }) {
    if (!user || !user.email) return;

    // Verify the caller is the user they claim to be
    const supabase = await createClient();
    const { data: { user: authUser } } = await supabase.auth.getUser();

    if (!authUser || authUser.id !== user.id) {
        throw new Error("Unauthorized: Cannot sync another user.");
    }

    const existingUser = await db.query.users.findFirst({
        where: eq(users.email, user.email),
    });

    if (!existingUser) {
        console.log(`[syncUser] Creating new user: ${user.email}`);
        await db.insert(users).values({
            clerkId: user.id, // Using clerkId column for Supabase ID
            email: user.email,
            name: user.user_metadata?.full_name || user.email.split('@')[0],
            avatarUrl: user.user_metadata?.avatar_url,
            tier: 'free',
            xp: 0,
        });
    } else {
        // Always update profile info to keep it fresh
        await db.update(users)
            .set({
                clerkId: user.id,
                name: user.user_metadata?.full_name || existingUser.name || user.email.split('@')[0],
                avatarUrl: user.user_metadata?.avatar_url || existingUser.avatarUrl
            })
            .where(eq(users.id, existingUser.id));
    }

    // 1. Check for 'guest_user' record to migrate XP
    const guestUser = await db.query.users.findFirst({
        where: eq(users.clerkId, 'guest_user'),
    });

    if (guestUser) {
        console.log(`[syncUser] Found guest user record. Migrating XP to: ${user.email}`);

        if (guestUser.xp > 0) {
            const targetUserId = existingUser ? existingUser.id : (await db.query.users.findFirst({ where: eq(users.email, user.email) }))?.id;
            if (targetUserId) {
                await db.update(users)
                    .set({ xp: sql`${users.xp} + ${guestUser.xp}` })
                    .where(eq(users.id, targetUserId));
            }
        }

        // Delete the guest user record
        await db.delete(users).where(eq(users.id, guestUser.id));
    }

    // 2. Always migrate any orphaned data (projects, comments, etc.) owned by 'guest_user'
    // This handles cases where the guest user record might be missing but data remains
    const oldId = 'guest_user';
    const newId = user.id;

    const [updatedProjects] = await db.update(projects).set({ userId: newId }).where(eq(projects.userId, oldId)).returning({ id: projects.id });
    if (updatedProjects) console.log(`[syncUser] Migrated project ${updatedProjects.id} from guest to ${newId}`);

    await db.update(comments).set({ userId: newId }).where(eq(comments.userId, oldId));
    await db.update(activityLog).set({ userId: newId }).where(eq(activityLog.userId, oldId));
    await db.update(lessonFeedback).set({ userId: newId }).where(eq(lessonFeedback.userId, oldId));

    // 3. Recalculate XP based on actual completed lessons
    // This ensures that even if the guest user record was lost, we restore XP from the projects
    await recalculateUserXP(user.id);
}

export async function getUserProfile(userId: string) {
    if (!userId) return null;

    const profile = await db.query.users.findFirst({
        where: eq(users.clerkId, userId),
    });

    return profile;
}
