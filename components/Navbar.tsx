"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { useEffect, useState, useRef } from 'react';
import { LogOut, Menu, X, ArrowUpRight } from 'lucide-react';
import { signout } from '@/app/actions/auth';
import { motion, AnimatePresence, useScroll, useMotionValueEvent } from 'framer-motion';
import { cn } from '@/lib/utils';

interface NavbarProps {
    user?: any;
    profile?: any;
}

export default function Navbar({ user: initialUser, profile: initialProfile }: NavbarProps) {
    const [user, setUser] = useState(initialUser);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [hidden, setHidden] = useState(false);
    const { scrollY } = useScroll();
    const lastScrollY = useRef(0);
    const pathname = usePathname();

    useEffect(() => {
        if (!initialUser) {
            const supabase = createClient();
            supabase.auth.getUser().then(({ data }) => {
                setUser(data.user);
            });
        }
    }, [initialUser]);

    const [profile, setProfile] = useState(initialProfile);

    useEffect(() => {
        if (user && !profile) {
            import('@/app/actions/user').then(({ getUserProfile }) => {
                getUserProfile(user.id).then((data) => {
                    if (data) setProfile(data);
                });
            });
        }
    }, [user, profile]);

    useMotionValueEvent(scrollY, "change", (latest) => {
        const previous = lastScrollY.current;
        if (latest > previous && latest > 150) {
            setHidden(true);
        } else {
            setHidden(false);
        }
        lastScrollY.current = latest;
    });

    const navItems = [
        { name: 'Features', href: '/#features', show: !user },
        { name: 'How it Works', href: '/#how-it-works', show: !user },
        { name: 'Dashboard', href: '/dashboard', show: !!user },
        { name: 'New Path', href: '/new-path', show: !!user && profile?.role === 'admin' },
        { name: 'Explore', href: '/explore', show: !!user },
        { name: 'The Brain', href: '/brain', show: !!user },
        { name: 'Interview', href: '/interview', show: !!user },
        { name: 'Leaderboard', href: '/leaderboard', show: !!user },
        { name: 'Pricing', href: '/pricing', show: !!user },
    ];

    // Use profile data if available, otherwise fallback to auth metadata
    const displayName = profile?.name || user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'User';
    const avatarUrl = profile?.avatarUrl || user?.user_metadata?.avatar_url;

    return (
        <motion.nav
            variants={{
                visible: { y: 0 },
                hidden: { y: "-100%" },
            }}
            animate={hidden ? "hidden" : "visible"}
            transition={{ duration: 0.35, ease: "easeInOut" }}
            className="fixed top-0 left-0 right-0 z-50 pt-6 pointer-events-none"
        >
            <div className="w-full max-w-[1800px] mx-auto px-4 md:px-6 pointer-events-auto">
                <div className="flex items-center justify-between h-14 bg-[#050505]/30 backdrop-blur-sm border-b border-white/5 px-6">

                    {/* Logo */}
                    <Link href="/" className="flex items-center gap-2 group" aria-label="ToraLearn Home">
                        <div className="w-8 h-8 bg-[#FF4D29] rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                            <span className="text-white font-bold text-lg">T</span>
                        </div>
                        <span className="font-bold text-lg tracking-tight text-white hidden sm:block">
                            ToraLearn
                        </span>
                    </Link>

                    {/* Desktop Nav */}
                    <div className="hidden md:flex items-center gap-1">
                        {navItems.filter(item => item.show).map((item) => (
                            <Link
                                key={item.name}
                                href={item.href}
                                className={cn(
                                    "px-4 py-2 text-sm font-medium rounded-full transition-all",
                                    pathname === item.href
                                        ? "bg-white/10 text-white"
                                        : "text-white/60 hover:text-white hover:bg-white/5"
                                )}
                            >
                                {item.name}
                            </Link>
                        ))}
                    </div>

                    {/* Right Side */}
                    <div className="flex items-center gap-2">
                        {user ? (
                            <div className="relative ml-2">
                                <button
                                    onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                                    className="flex items-center gap-2 focus:outline-none"
                                >
                                    <div className="h-10 w-10 rounded-full bg-white/10 flex items-center justify-center overflow-hidden border border-white/10 hover:border-[#FF4D29] transition-colors">
                                        {avatarUrl ? (
                                            <img src={avatarUrl} alt={displayName} className="w-full h-full object-cover" />
                                        ) : (
                                            <span className="font-bold text-sm text-white">{displayName[0].toUpperCase()}</span>
                                        )}
                                    </div>
                                </button>

                                <AnimatePresence>
                                    {isDropdownOpen && (
                                        <>
                                            <div className="fixed inset-0 z-40" onClick={() => setIsDropdownOpen(false)} />
                                            <motion.div
                                                initial={{ opacity: 0, scale: 0.95, y: 10 }}
                                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                                exit={{ opacity: 0, scale: 0.95, y: 10 }}
                                                className="absolute right-0 mt-2 w-56 rounded-2xl border border-white/10 bg-[#111] p-2 shadow-xl z-50 text-white"
                                            >
                                                <div className="px-3 py-2 border-b border-white/10 mb-1">
                                                    <div className="font-medium">{displayName}</div>
                                                </div>
                                                <Link href="/settings/profile" className="block px-3 py-2 text-sm rounded-xl hover:bg-white/10 transition-colors">Settings</Link>
                                                <form action={signout}>
                                                    <button className="w-full text-left px-3 py-2 text-sm text-red-400 hover:bg-red-500/10 rounded-xl flex items-center gap-2 transition-colors">
                                                        <LogOut size={14} /> Sign Out
                                                    </button>
                                                </form>
                                            </motion.div>
                                        </>
                                    )}
                                </AnimatePresence>
                            </div>
                        ) : (
                            <div className="flex items-center gap-2 pl-2">
                                <Link href="/login" className="hidden lg:inline-flex h-10 items-center justify-center rounded-full px-5 text-sm font-medium text-white hover:text-[#FF4D29] transition-colors">
                                    Log in
                                </Link>
                                <Link href="/login" className="inline-flex h-10 items-center justify-center rounded-full bg-[#FF4D29] px-6 text-sm font-bold text-white hover:bg-[#FF4D29]/90 transition-colors shadow-lg shadow-[#FF4D29]/20 group">
                                    Get Started <ArrowUpRight size={16} className="ml-1 group-hover:rotate-45 transition-transform" />
                                </Link>
                            </div>
                        )}

                        {/* Mobile Menu Toggle */}
                        <button
                            className="md:hidden text-white ml-2"
                            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                        >
                            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
                        </button>
                    </div>
                </div>
            </div>
        </motion.nav>
    );
}
