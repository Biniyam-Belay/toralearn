import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { db } from '@/lib/db';
import { users } from '@/db/schema';
import { eq } from 'drizzle-orm';
import ProfileForm from '@/components/settings/ProfileForm';

export default async function ProfileSettingsPage() {
    const supabase = await createClient();
    const { data: { user: authUser } } = await supabase.auth.getUser();

    if (!authUser) {
        redirect('/login');
    }

    const user = await db.query.users.findFirst({
        where: eq(users.clerkId, authUser.id),
    });

    if (!user) {
        // Handle case where user exists in Auth but not in DB (shouldn't happen ideally)
        return <div>User not found</div>;
    }

    return (
        <div className="space-y-6">
            <div>
                <h3 className="text-lg font-medium">Profile</h3>
                <p className="text-sm text-muted-foreground">
                    This is how others will see you on the site.
                </p>
            </div>
            <div className="h-px bg-border" />
            <ProfileForm user={user} />
        </div>
    );
}
