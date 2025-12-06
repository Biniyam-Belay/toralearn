
import { createClient } from '@/lib/supabase/server';
import { db } from '@/lib/db';
import { users } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { redirect } from 'next/navigation';

export async function requireAdmin() {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        redirect('/login');
    }

    // Failsafe: Check environment variable
    if (process.env.SUPER_ADMIN_EMAIL && user.email === process.env.SUPER_ADMIN_EMAIL) {
        return user;
    }

    const dbUser = await db.query.users.findFirst({
        where: eq(users.clerkId, user.id),
        columns: { role: true }
    });

    if (!dbUser || dbUser.role !== 'admin') {
        redirect('/dashboard');
    }

    return user;
}

export async function checkAdminApi() {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        return { authorized: false, status: 401, error: 'Unauthorized' };
    }

    // Failsafe: Check environment variable
    if (process.env.SUPER_ADMIN_EMAIL && user.email === process.env.SUPER_ADMIN_EMAIL) {
        return { authorized: true, user };
    }

    const dbUser = await db.query.users.findFirst({
        where: eq(users.clerkId, user.id),
        columns: { role: true }
    });

    if (!dbUser || dbUser.role !== 'admin') {
        return { authorized: false, status: 403, error: 'Forbidden: Admins only' };
    }

    return { authorized: true, user };
}
