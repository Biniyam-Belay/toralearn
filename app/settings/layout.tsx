import Link from 'next/link';
import Navbar from '@/components/Navbar';
import { createClient } from '@/lib/supabase/server';
import { db } from '@/lib/db';
import { users } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { User, Settings, CreditCard, Bell } from 'lucide-react';
import { SidebarNav } from '@/components/settings/SidebarNav';
import Footer from '@/components/Footer';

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
        <div className="min-h-screen bg-[var(--background)] text-[#111] flex flex-col relative overflow-hidden font-sans selection:bg-[#CCFF00]/40 selection:text-[#111]">
            <div className="relative z-10 flex-1 flex flex-col">
                <Navbar user={user} profile={dbUser} />

                <div className="flex-1 max-w-7xl mx-auto w-full px-6 py-12 pt-32">
                    <div className="space-y-2 mb-12">
                        <h2 className="text-4xl font-bold tracking-tight text-[#111]">Settings</h2>
                        <p className="text-[#111]/60 text-lg font-medium">
                            Manage your account settings and preferences.
                        </p>
                    </div>

                    <div className="flex flex-col lg:flex-row lg:space-x-12 lg:space-y-0 space-y-8">
                        <aside className="lg:w-1/5">
                            <SidebarNav items={sidebarNavItems} />
                        </aside>
                        <div className="flex-1 lg:max-w-4xl">
                            <div className="bg-white border border-black/[0.04] rounded-[2rem] p-10 shadow-xl shadow-black/5 relative overflow-hidden">
                                <div className="relative z-10">
                                    {children}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="relative z-10 mt-auto">
                <Footer />
            </div>
        </div>
    );
}
