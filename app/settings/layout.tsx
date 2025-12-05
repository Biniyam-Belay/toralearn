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
        <div className="min-h-screen bg-[#0A0A0A] text-white flex flex-col relative overflow-hidden font-sans selection:bg-[#FF4D29]/30 selection:text-[#FF4D29]">
            {/* Noise Texture Overlay */}
            <div className="fixed inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 pointer-events-none mix-blend-overlay z-0" />

            {/* Ambient Background Glow */}
            <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[600px] bg-[#FF4D29]/5 rounded-full blur-[120px] pointer-events-none z-0" />

            <div className="relative z-10 flex-1 flex flex-col">
                <Navbar user={user} profile={dbUser} />

                <div className="flex-1 max-w-7xl mx-auto w-full px-6 py-12 pt-32">
                    <div className="space-y-2 mb-12">
                        <h2 className="text-3xl font-bold tracking-tight text-white">Settings</h2>
                        <p className="text-white/60 text-lg">
                            Manage your account settings and preferences.
                        </p>
                    </div>

                    <div className="flex flex-col lg:flex-row lg:space-x-12 lg:space-y-0 space-y-8">
                        <aside className="lg:w-1/5">
                            <SidebarNav items={sidebarNavItems} />
                        </aside>
                        <div className="flex-1 lg:max-w-4xl">
                            <div className="bg-[#111]/40 backdrop-blur-xl border border-white/5 rounded-3xl p-8 shadow-2xl relative overflow-hidden">
                                <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent pointer-events-none" />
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
