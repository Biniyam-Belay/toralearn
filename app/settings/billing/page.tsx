import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { db } from '@/lib/db';
import { users } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { Check } from 'lucide-react';

export default async function BillingSettingsPage() {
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

    const isPro = user.tier === 'pro';

    return (
        <div className="space-y-6">
            <div>
                <h3 className="text-lg font-medium">Billing</h3>
                <p className="text-sm text-muted-foreground">
                    Manage your subscription and billing information.
                </p>
            </div>
            <div className="h-px bg-border" />

            <div className="grid gap-6">
                <div className="rounded-xl border border-border bg-card text-card-foreground shadow-sm">
                    <div className="flex flex-col space-y-1.5 p-6">
                        <h3 className="font-semibold leading-none tracking-tight">Subscription Plan</h3>
                        <p className="text-sm text-muted-foreground">
                            You are currently on the <span className="font-bold text-foreground capitalize">{user.tier}</span> plan.
                        </p>
                    </div>
                    <div className="p-6 pt-0">
                        {isPro ? (
                            <div className="space-y-4">
                                <div className="flex items-center gap-2 text-sm text-green-600 dark:text-green-400">
                                    <Check size={16} />
                                    <span>Active Pro Subscription</span>
                                </div>
                                <p className="text-sm text-muted-foreground">
                                    Your subscription renews on {user.stripeCurrentPeriodEnd ? new Date(user.stripeCurrentPeriodEnd).toLocaleDateString() : 'N/A'}.
                                </p>
                                <button className="inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-9 px-4 py-2">
                                    Manage Subscription
                                </button>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                <p className="text-sm text-muted-foreground">
                                    Upgrade to Pro to unlock advanced features, unlimited projects, and priority support.
                                </p>
                                <button className="inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground hover:bg-primary/90 h-9 px-4 py-2">
                                    Upgrade to Pro
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
