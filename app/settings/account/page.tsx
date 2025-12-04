import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { db } from '@/lib/db';
import { users } from '@/db/schema';
import { eq } from 'drizzle-orm';

export default async function AccountSettingsPage() {
    const supabase = await createClient();
    const { data: { user: authUser } } = await supabase.auth.getUser();

    if (!authUser) {
        redirect('/login');
    }

    const user = await db.query.users.findFirst({
        where: eq(users.clerkId, authUser.id),
    });

    if (!user) {
        return <div>User not found</div>;
    }

    return (
        <div className="space-y-6">
            <div>
                <h3 className="text-lg font-medium">Account</h3>
                <p className="text-sm text-muted-foreground">
                    Update your account settings. Set your preferred language and timezone.
                </p>
            </div>
            <div className="h-px bg-border" />

            <div className="space-y-4">
                <div className="grid gap-2">
                    <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                        Email
                    </label>
                    <input
                        className="flex h-10 w-full rounded-md border border-input bg-muted px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                        value={authUser.email}
                        disabled
                    />
                    <p className="text-[0.8rem] text-muted-foreground">
                        Your email address is managed via your login provider.
                    </p>
                </div>

                <div className="pt-6">
                    <h4 className="text-sm font-medium text-destructive mb-2">Danger Zone</h4>
                    <div className="rounded-md border border-destructive/50 p-4 bg-destructive/5">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-destructive">Delete Account</p>
                                <p className="text-xs text-muted-foreground">
                                    Permanently delete your account and all of your content.
                                </p>
                            </div>
                            <button className="inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-destructive text-destructive-foreground hover:bg-destructive/90 h-9 px-4 py-2">
                                Delete Account
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
