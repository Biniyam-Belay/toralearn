"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { useEffect, useState } from 'react';
import { LogOut, Menu, ArrowRight, User, X } from 'lucide-react';
import { signout } from '@/app/actions/auth';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';

export default function Navbar({ user: initialUser, profile: initialProfile }: any) {
    const [user, setUser] = useState(initialUser);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [isMobileOpen, setIsMobileOpen] = useState(false);
    const pathname = usePathname();

    useEffect(() => {
        if (!initialUser) {
            const supabase = createClient();
            supabase.auth.getUser().then(({ data }) => setUser(data.user));
        }
    }, [initialUser]);

    const [profile, setProfile] = useState(initialProfile);
    useEffect(() => {
        if (user && !profile) {
            import('@/app/actions/user').then(({ getUserProfile }) => {
                getUserProfile(user.id).then((data) => { if (data) setProfile(data); });
            });
        }
    }, [user, profile]);

    const navItems = user ? [
        { name: 'Home', href: '/' },
        { name: 'Dashboard', href: '/dashboard' },
        { name: 'Explore', href: '/explore' },
        { name: 'The Brain', href: '/brain' },
        ...(profile?.role === 'admin' ? [{ name: 'New Path', href: '/new-path' }] : []),
    ] : [
        { name: 'Home', href: '/' },
        { name: 'About Us', href: '/#about' },
        { name: 'Programs', href: '/explore' },
        { name: 'Coaches', href: '/brain' },
    ];

    const displayName = profile?.name || user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'User';
    const avatarUrl = profile?.avatarUrl || user?.user_metadata?.avatar_url;

    return (
        <>
            <motion.nav
                initial={{ opacity: 0, y: -12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: [0.23, 1, 0.32, 1] }}
                className="w-full pt-6 pb-4 px-6 sm:px-8 max-w-[1440px] mx-auto flex items-center justify-between relative z-50"
            >
                {/* Left: Logo + Nav Pill */}
                <div className="flex items-center gap-3">
                    <Link
                        href="/"
                        className="w-11 h-11 bg-[#CCFF00] rounded-full flex items-center justify-center text-[#111] shrink-0 hover:scale-110 active:scale-95 transition-transform duration-300"
                    >
                        <span className="font-bold text-base tracking-tighter">TL</span>
                    </Link>

                    <div className="hidden md:flex items-center bg-black/[0.04] rounded-full px-1.5 py-1.5 gap-0.5">
                        {navItems.map((item) => (
                            <Link
                                key={item.name}
                                href={item.href}
                                className={cn(
                                    "px-4 py-2 text-[13px] font-semibold rounded-full transition-all duration-300",
                                    pathname === item.href
                                        ? "bg-white shadow-sm text-[#111]"
                                        : "text-[#111]/70 hover:text-[#111] hover:bg-white/60"
                                )}
                            >
                                {item.name}
                            </Link>
                        ))}
                    </div>
                </div>

                {/* Right: CTA + User */}
                <div className="flex items-center gap-2.5">
                    {user ? (
                        <div className="relative flex items-center gap-2.5">
                            <Link
                                href="/dashboard"
                                className="hidden sm:flex items-center gap-2 px-5 py-2.5 rounded-full border border-black/[0.08] text-[13px] font-semibold text-[#111] hover:bg-black/[0.04] active:scale-[0.97] transition-all duration-300"
                            >
                                Dashboard
                                <ArrowRight size={13} className="opacity-70" />
                            </Link>

                            <button
                                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                                className="w-11 h-11 rounded-full border border-black/[0.08] flex items-center justify-center text-[#111] hover:bg-black/[0.04] active:scale-95 transition-all duration-300 overflow-hidden"
                            >
                                {avatarUrl ? (
                                    <img src={avatarUrl} alt={displayName} className="w-full h-full object-cover" />
                                ) : (
                                    <User size={16} className="opacity-70" />
                                )}
                            </button>

                            <AnimatePresence>
                                {isDropdownOpen && (
                                    <>
                                        <div className="fixed inset-0 z-40" onClick={() => setIsDropdownOpen(false)} />
                                        <motion.div
                                            initial={{ opacity: 0, scale: 0.95, y: 8 }}
                                            animate={{ opacity: 1, scale: 1, y: 0 }}
                                            exit={{ opacity: 0, scale: 0.95, y: 8 }}
                                            transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
                                            className="absolute right-0 top-full mt-2 w-52 rounded-2xl border border-black/[0.06] bg-white p-1.5 shadow-2xl shadow-black/10 z-50"
                                        >
                                            <div className="px-3 py-2.5 border-b border-black/[0.04] mb-1">
                                                <div className="font-semibold text-[13px] text-[#111]">{displayName}</div>
                                                <div className="text-[11px] text-[#111]/60 truncate">{user?.email}</div>
                                            </div>
                                            <Link href="/settings/profile" onClick={() => setIsDropdownOpen(false)} className="block px-3 py-2 text-[13px] font-medium rounded-xl hover:bg-black/[0.03] text-[#111]/70 transition-colors">
                                                Settings
                                            </Link>
                                            <div className="border-t border-black/[0.04] mt-1 pt-1">
                                                <form action={signout}>
                                                    <button className="w-full text-left px-3 py-2 text-[13px] font-medium text-red-500 hover:bg-red-50 rounded-xl flex items-center gap-2 transition-colors">
                                                        <LogOut size={12} /> Sign Out
                                                    </button>
                                                </form>
                                            </div>
                                        </motion.div>
                                    </>
                                )}
                            </AnimatePresence>
                        </div>
                    ) : (
                        <Link
                            href="/login"
                            className="hidden sm:flex items-center gap-2 px-5 py-2.5 rounded-full border border-black/[0.08] text-[13px] font-semibold text-[#111] hover:bg-black/[0.04] active:scale-[0.97] transition-all duration-300"
                        >
                            Get Started
                            <ArrowRight size={13} className="opacity-70" />
                        </Link>
                    )}

                    {/* Hamburger icon — Circles like reference */}
                    <button
                        onClick={() => setIsMobileOpen(!isMobileOpen)}
                        className="w-11 h-11 rounded-full border border-black/[0.08] flex items-center justify-center text-[#111] hover:bg-black/[0.04] active:scale-95 transition-all duration-300 md:hidden"
                    >
                        {isMobileOpen ? <X size={16} /> : <Menu size={16} />}
                    </button>
                </div>
            </motion.nav>

            {/* Mobile drawer */}
            <AnimatePresence>
                {isMobileOpen && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.35, ease: [0.23, 1, 0.32, 1] }}
                        className="overflow-hidden md:hidden px-6 max-w-[1440px] mx-auto"
                    >
                        <div className="bg-white rounded-3xl p-3 mb-4 shadow-lg shadow-black/5 border border-black/[0.04]">
                            {navItems.map((item) => (
                                <Link
                                    key={item.name}
                                    href={item.href}
                                    onClick={() => setIsMobileOpen(false)}
                                    className="block px-5 py-3 text-[15px] font-semibold rounded-2xl text-[#111]/70 hover:bg-black/[0.03] hover:text-[#111] transition-colors"
                                >
                                    {item.name}
                                </Link>
                            ))}
                            {!user && (
                                <Link
                                    href="/login"
                                    onClick={() => setIsMobileOpen(false)}
                                    className="block mt-2 text-center py-3.5 bg-[#111] text-white rounded-2xl font-semibold text-[15px]"
                                >
                                    Get Started
                                </Link>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}
