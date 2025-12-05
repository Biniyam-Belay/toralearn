'use server';

import { db } from '@/lib/db';
import { users } from '@/db/schema';
import { desc } from 'drizzle-orm';

export async function getLeaderboard() {
    return await db.query.users.findMany({
        orderBy: [desc(users.xp)],
        limit: 10,
        columns: {
            id: true,
            clerkId: true,
            email: true, // We might want to mask this or use a username if available
            name: true,
            avatarUrl: true,
            xp: true,
            tier: true,
        }
    });
}
