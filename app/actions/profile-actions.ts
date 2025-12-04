'use server';

import { createClient } from '@/lib/supabase/server';
import { db } from '@/lib/db';
import { users } from '@/db/schema';
import { eq, ne, and } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';

export async function updateProfile(formData: FormData) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        return { error: 'Unauthorized' };
    }

    const username = formData.get('username') as string;
    const name = formData.get('name') as string;
    const bio = formData.get('bio') as string;
    const website = formData.get('website') as string;
    const twitterHandle = formData.get('twitterHandle') as string;
    const githubHandle = formData.get('githubHandle') as string;

    // Validate username
    if (!username || username.length < 3) {
        return { error: 'Username must be at least 3 characters long' };
    }

    if (!/^[a-zA-Z0-9_]+$/.test(username)) {
        return { error: 'Username can only contain letters, numbers, and underscores' };
    }

    // Check if username is taken by another user
    const existingUser = await db.query.users.findFirst({
        where: and(
            eq(users.username, username),
            ne(users.clerkId, user.id)
        ),
    });

    if (existingUser) {
        return { error: 'Username is already taken' };
    }

    try {
        await db.update(users)
            .set({
                username,
                name,
                bio,
                website,
                twitterHandle,
                githubHandle,
            })
            .where(eq(users.clerkId, user.id));

        revalidatePath('/settings/profile');
        revalidatePath(`/u/${username}`);

        return { success: true };
    } catch (error) {
        console.error('Failed to update profile:', error);
        return { error: 'Failed to update profile' };
    }
}
