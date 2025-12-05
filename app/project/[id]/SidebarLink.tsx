"use client";

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Check, Play, Circle, Lock } from 'lucide-react';
import { motion } from 'framer-motion';
import clsx from 'clsx';

interface SidebarLinkProps {
    href: string;
    title: string;
    isCompleted: boolean;
    index: number;
    isLocked?: boolean; // Optional prop if we ever add locking logic
}

export function SidebarLink({ href, title, isCompleted, index, isLocked = false }: SidebarLinkProps) {
    const searchParams = useSearchParams();

    const urlParams = new URLSearchParams(href.split('?')[1]);
    const linkModule = urlParams.get('module');
    const linkLesson = urlParams.get('lesson');

    const currentModule = searchParams.get('module') || '0';
    const currentLesson = searchParams.get('lesson') || '0';

    const isActive = linkModule === currentModule && linkLesson === currentLesson;

    const Component = isLocked ? 'div' : Link;

    return (
        <Component href={isLocked ? '#' : href} className={clsx("block relative group pl-8 py-2", isLocked && "cursor-not-allowed opacity-60")}>
            {/* Connection Dot */}
            <div className={clsx(
                "absolute left-[2.5px] top-1/2 -translate-y-1/2 w-2 h-2 rounded-full border-2 transition-all duration-300 z-10",
                isActive
                    ? "bg-[#FF4D29] border-[#FF4D29] shadow-[0_0_8px_rgba(255,77,41,0.6)] scale-125"
                    : isCompleted
                        ? "bg-[#0A0A0A] border-emerald-500/50 group-hover:border-emerald-500"
                        : "bg-[#0A0A0A] border-white/10 group-hover:border-white/40"
            )} />

            {/* Active Glow Background */}
            {isActive && (
                <motion.div
                    layoutId="activeSidebarLink"
                    className="absolute inset-y-0 left-6 right-0 bg-gradient-to-r from-[#FF4D29]/10 to-transparent rounded-l-lg border-l-2 border-[#FF4D29]"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                />
            )}

            <div className={clsx(
                "relative flex items-center gap-3 px-3 text-xs font-medium transition-colors duration-200",
                isActive ? "text-white" :
                    isLocked ? "text-gray-600" :
                        "text-gray-400 hover:text-white",
                isCompleted && !isActive && "text-gray-500"
            )}>
                <span className="truncate leading-tight">{title}</span>
                {isCompleted && !isActive && <Check size={12} className="text-emerald-500 shrink-0" />}
                {isLocked && <Lock size={12} className="text-gray-700 shrink-0" />}
            </div>
        </Component>
    );
}
