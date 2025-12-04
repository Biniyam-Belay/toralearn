"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { useEffect, useState } from 'react';
import { Sparkles, Github, LogOut } from 'lucide-react';
import clsx from 'clsx';
import { signout } from '@/app/actions/auth';
import { ThemeToggle } from './ThemeToggle';

interface NavbarProps {
    user?: any;
    profile?: any;
}

export default function Navbar({ user: initialUser, profile }: NavbarProps) {
    const [user, setUser] = useState(initialUser);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const pathname = usePathname();

    useEffect(() => {
        if (!initialUser) {
            const supabase = createClient();
            supabase.auth.getUser().then(({ data }) => {
                setUser(data.user);
            });
        }
    }, [initialUser]);

    const navItems = [
        { name: 'Features', href: '/#features', show: !user },
        { name: 'How it Works', href: '/#how-it-works', show: !user },
        { name: 'Dashboard', href: '/dashboard', show: !!user },
        { name: 'New Path', href: '/new-path', show: !!user },
        { name: 'Explore', href: '/explore', show: !!user },
        { name: 'The Brain', href: '/brain', show: !!user },
        { name: 'Leaderboard', href: '/leaderboard', show: !!user },
        { name: 'Pricing', href: '/pricing', show: !!user },
    ];

    // Use profile data if available, otherwise fallback to auth metadata
    const displayName = profile?.name || user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'User';
    const avatarUrl = profile?.avatarUrl || user?.user_metadata?.avatar_url;
    const username = profile?.username;

    return (
        <nav className="sticky top-0 z-50 w-full bg-background/80 backdrop-blur-md border-b border-border">
            <div className="mx-auto max-w-5xl px-6">
                <div className="flex h-20 items-center justify-between">

                    {/* Logo - Minimal Text */}
                    <Link href="/" className="flex items-center gap-2 group" aria-label="ToraLearn Home">
                        <span className="font-bold text-xl tracking-tight text-foreground">
                            ToraLearn
                        </span>
                    </Link>

                    {/* Desktop Nav - Clean Text Links */}
                    <div className="hidden md:flex items-center gap-8">
                        {navItems.filter(item => item.show).map((item) => {
                            const isActive = pathname === item.href;
                            return (
                                <Link
                                    key={item.name}
                                    href={item.href}
                                    className={clsx(
                                        "text-sm font-medium transition-colors",
                                        isActive
                                            ? "text-foreground"
                                            : "text-muted-foreground hover:text-foreground"
                                    )}
                                >
                                    {item.name}
                                </Link>
                            );
                        })}
                    </div>

                    {/* Right Side / User */}
                    <div className="flex items-center gap-6">
                        <ThemeToggle />
                        <a href="https://github.com" target="_blank" rel="noreferrer" className="text-muted-foreground hover:text-foreground transition-colors hidden sm:block" aria-label="GitHub">
                            <Github size={18} />
                        </a>

                        {user ? (
                            <div className="relative">
                                <button
                                    onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                                    className="flex items-center gap-2 focus:outline-none"
                                    aria-label="User menu"
                                    aria-expanded={isDropdownOpen}
                                >
                                    <div className="h-8 w-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-bold cursor-pointer overflow-hidden ring-2 ring-transparent hover:ring-primary/20 transition-all">
                                        {avatarUrl ? (
                                            <img src={avatarUrl} alt={displayName} className="w-full h-full object-cover" />
                                        ) : (
                                            displayName[0].toUpperCase()
                                        )}
                                    </div>
                                </button>

                                {isDropdownOpen && (
                                    <>
                                        <div
                                            className="fixed inset-0 z-40"
                                            onClick={() => setIsDropdownOpen(false)}
                                        />
                                        <div className="absolute right-0 mt-2 w-56 rounded-xl border border-border bg-popover p-2 text-popover-foreground shadow-xl z-50 animate-in fade-in zoom-in-95 duration-200">
                                            <div className="px-2 py-1.5 text-sm font-semibold border-b border-border mb-1">
                                                {displayName}
                                                <div className="text-xs font-normal text-muted-foreground truncate">
                                                    {user.email}
                                                </div>
                                            </div>

                                            {username && (
                                                <Link
                                                    href={`/u/${username}`}
                                                    className="block px-2 py-1.5 text-sm rounded-md hover:bg-accent hover:text-accent-foreground transition-colors"
                                                    onClick={() => setIsDropdownOpen(false)}
                                                >
                                                    Profile
                                                </Link>
                                            )}

                                            <Link
                                                href="/settings/profile"
                                                className="block px-2 py-1.5 text-sm rounded-md hover:bg-accent hover:text-accent-foreground transition-colors"
                                                onClick={() => setIsDropdownOpen(false)}
                                            >
                                                Settings
                                            </Link>

                                            <div className="h-px bg-border my-1" />

                                            <form action={signout}>
                                                <button
                                                    type="submit"
                                                    className="w-full text-left px-2 py-1.5 text-sm text-destructive hover:bg-destructive/10 rounded-md transition-colors flex items-center gap-2"
                                                >
                                                    <LogOut size={14} />
                                                    Sign Out
                                                </button>
                                            </form>
                                        </div>
                                    </>
                                )}
                            </div>
                        ) : (
                            <div className="flex items-center gap-4">
                                <Link href="/login" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
                                    Log in
                                </Link>
                                <Link href="/login" className="text-sm font-medium text-primary-foreground bg-primary hover:bg-primary/90 transition-colors px-5 py-2.5 rounded-full">
                                    Get Started
                                </Link>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
}
