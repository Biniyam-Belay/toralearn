import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';

export default async function NotificationsSettingsPage() {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        redirect('/login');
    }

    return (
        <div className="space-y-6">
            <div>
                <h3 className="text-lg font-medium">Notifications</h3>
                <p className="text-sm text-muted-foreground">
                    Configure how you receive notifications.
                </p>
            </div>
            <div className="h-px bg-border" />

            <div className="space-y-4">
                <div className="flex items-center justify-between rounded-lg border border-border p-4">
                    <div className="space-y-0.5">
                        <label className="text-base font-medium">Communication emails</label>
                        <p className="text-sm text-muted-foreground">
                            Receive emails about your account activity.
                        </p>
                    </div>
                    <div className="flex items-center space-x-2">
                        {/* Toggle Switch Placeholder */}
                        <div className="h-6 w-11 rounded-full bg-primary/20 p-1 cursor-pointer">
                            <div className="h-4 w-4 rounded-full bg-primary shadow-sm translate-x-5 transition-transform" />
                        </div>
                    </div>
                </div>

                <div className="flex items-center justify-between rounded-lg border border-border p-4">
                    <div className="space-y-0.5">
                        <label className="text-base font-medium">Marketing emails</label>
                        <p className="text-sm text-muted-foreground">
                            Receive emails about new products, features, and more.
                        </p>
                    </div>
                    <div className="flex items-center space-x-2">
                        {/* Toggle Switch Placeholder */}
                        <div className="h-6 w-11 rounded-full bg-muted p-1 cursor-pointer">
                            <div className="h-4 w-4 rounded-full bg-white shadow-sm translate-x-0 transition-transform" />
                        </div>
                    </div>
                </div>

                <div className="flex items-center justify-between rounded-lg border border-border p-4">
                    <div className="space-y-0.5">
                        <label className="text-base font-medium">Social emails</label>
                        <p className="text-sm text-muted-foreground">
                            Receive emails for friend requests, follows, and more.
                        </p>
                    </div>
                    <div className="flex items-center space-x-2">
                        {/* Toggle Switch Placeholder */}
                        <div className="h-6 w-11 rounded-full bg-primary/20 p-1 cursor-pointer">
                            <div className="h-4 w-4 rounded-full bg-primary shadow-sm translate-x-5 transition-transform" />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
