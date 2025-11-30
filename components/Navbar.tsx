"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Sparkles, Layout, Plus, Brain, Activity, Github, Twitter } from 'lucide-react';
import { motion } from 'framer-motion';
import clsx from 'clsx';

export default function Navbar() {
    const pathname = usePathname();
    const isProjectPage = pathname.startsWith('/project/');

    // If we are in a project, we might want a simpler navbar or rely on the sidebar.
    // But the user asked for a navbar for all pages. 
    // Let's make a responsive, glassmorphic navbar that looks good everywhere.

    const navItems = [
        { name: 'Dashboard', href: '/', icon: Layout },
        { name: 'New Path', href: '/new-path', icon: Plus },
        { name: 'The Brain', href: '/brain', icon: Brain },
        { name: 'Stats', href: '/stats', icon: Activity },
    ];

    return (
        <nav className="sticky top-0 z-50 w-full bg-white/80 backdrop-blur-xl supports-[backdrop-filter]:bg-white/60 border-b border-black/[0.03]">
            <div className="mx-auto max-w-[1200px] px-6">
                <div className="flex h-16 items-center justify-between">

                    {/* Logo */}
                    <Link href="/" className="flex items-center gap-2 group">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-black text-white transition-transform group-hover:scale-105">
                            <Sparkles className="h-4 w-4" />
                        </div>
                        <span className="font-semibold text-lg tracking-tight text-[#1D1D1F]">
                            ToraLearn
                        </span>
                    </Link>

                    {/* Desktop Nav */}
                    <div className="hidden md:flex items-center gap-1 bg-[#F5F5F7] p-1 rounded-full">
                        {navItems.map((item) => {
                            const isActive = pathname === item.href;
                            return (
                                <Link
                                    key={item.name}
                                    href={item.href}
                                    className={clsx(
                                        "relative flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-300",
                                        isActive
                                            ? "text-black bg-white shadow-sm"
                                            : "text-[#86868B] hover:text-black"
                                    )}
                                >
                                    <item.icon className={clsx("w-4 h-4", isActive ? "text-black" : "text-[#86868B] group-hover:text-black")} />
                                    <span>{item.name}</span>
                                </Link>
                            );
                        })}
                    </div>

                    {/* Right Side / User */}
                    <div className="flex items-center gap-4">
                        <a href="https://github.com" target="_blank" rel="noreferrer" className="text-[#86868B] hover:text-black transition-colors">
                            <Github size={20} />
                        </a>
                        <div className="h-8 w-8 rounded-full bg-[#F5F5F7] flex items-center justify-center text-xs font-bold text-[#1D1D1F] cursor-pointer hover:bg-[#E8E8ED] transition-colors">
                            TL
                        </div>
                    </div>
                </div>
            </div>
        </nav>
    );
}
