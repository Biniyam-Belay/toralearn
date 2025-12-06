'use server'

import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { db } from '@/lib/db'
import { users } from '@/db/schema'
import { eq } from 'drizzle-orm'

export async function signout() {
    try {
        const supabase = await createClient()
        await supabase.auth.signOut()
    } catch (error) {
        console.error("Sign out error:", error)
    }

    revalidatePath('/', 'layout')
    redirect('/login')
}

export async function getUserRole() {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) return null;

    const dbUser = await db.query.users.findFirst({
        where: eq(users.clerkId, user.id),
        columns: { role: true }
    });

    return dbUser?.role || 'user';
}
