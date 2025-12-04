import Link from 'next/link';
import Navbar from '@/components/Navbar';
import { createClient } from '@/lib/supabase/server';
import { db } from '@/lib/db';
import { users } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { User, Settings, CreditCard, Bell } from 'lucide-react';
import { SidebarNav } from '@/components/settings/SidebarNav';

export default async function SettingsLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    let dbUser = null;
    if (user) {
        // @ts-ignore
        dbUser = await db.query.users.findFirst({
            where: (users, { eq }) => eq(users.clerkId, user.id),
        });
    }

    const sidebarNavItems = [
        { title: "Profile", href: "/settings/profile", icon: <User size={18} /> },
        { title: "Account", href: "/settings/account", icon: <Settings size={18} /> },
        { title: "Billing", href: "/settings/billing", icon: <CreditCard size={18} /> },
        { title: "Notifications", href: "/settings/notifications", icon: <Bell size={18} /> },
    ];

    return (
        <div className="min-h-screen bg-background text-foreground flex flex-col">
            <Navbar user={user} profile={dbUser} />

            <div className="flex-1 max-w-6xl mx-auto w-full px-6 py-12">
                <div className="space-y-0.5 mb-8">
                    <h2 className="text-2xl font-bold tracking-tight">Settings</h2>
                    <p className="text-muted-foreground">
                        Manage your account settings and set e-mail preferences.
                    </p>
                </div>
                <div className="flex flex-col lg:flex-row lg:space-x-12 lg:space-y-0 space-y-8">
                    <aside className="-mx-4 lg:w-1/5">
                        <SidebarNav items={sidebarNavItems} />
                    </aside>
                    <div className="flex-1 lg:max-w-2xl">
                        {children}
                    </div>
                </div>
            </div>
        </div>
    );
}
