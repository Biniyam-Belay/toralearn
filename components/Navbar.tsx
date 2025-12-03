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
}

export default function Navbar({ user: initialUser }: NavbarProps) {
    const [user, setUser] = useState(initialUser);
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

    return (
        <nav className="sticky top-0 z-50 w-full bg-background/80 backdrop-blur-md border-b border-border">
            <div className="mx-auto max-w-5xl px-6">
                <div className="flex h-20 items-center justify-between">

                    {/* Logo - Minimal Text */}
                    <Link href="/" className="flex items-center gap-2 group">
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
                        <a href="https://github.com" target="_blank" rel="noreferrer" className="text-muted-foreground hover:text-foreground transition-colors hidden sm:block">
                            <Github size={18} />
                        </a>

                        {user ? (
                            <div className="flex items-center gap-4">
                                <form action={signout}>
                                    <button
                                        type="submit"
                                        className="text-xs font-medium text-muted-foreground hover:text-destructive transition-colors"
                                        title="Sign Out"
                                    >
                                        Sign Out
                                    </button>
                                </form>
                                <div className="h-8 w-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-bold cursor-default overflow-hidden">
                                    {user.user_metadata?.avatar_url ? (
                                        <img src={user.user_metadata.avatar_url} alt={user.user_metadata.full_name || 'User'} className="w-full h-full object-cover" />
                                    ) : (
                                        (user.user_metadata?.full_name?.[0] || user.email?.[0] || 'U').toUpperCase()
                                    )}
                                </div>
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
