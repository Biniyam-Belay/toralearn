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
        <Component href={isLocked ? '#' : href} className={clsx("block relative group", isLocked && "cursor-not-allowed opacity-60")}>
            {isActive && (
                <motion.div
                    layoutId="activeSidebarLink"
                    className="absolute inset-0 bg-white rounded-lg shadow-sm border border-black/[0.04]"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ type: "spring", stiffness: 500, damping: 30 }}
                />
            )}

            <div className={clsx(
                "relative flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-colors duration-200",
                isActive ? "text-indigo-600" :
                    isLocked ? "text-slate-400" :
                        "text-slate-600 hover:text-slate-900 hover:bg-black/[0.02]",
                isCompleted && !isActive && "text-slate-400"
            )}>
                {/* Icon State */}
                <div className={clsx(
                    "flex items-center justify-center w-5 h-5 rounded-full shrink-0 transition-colors duration-200",
                    isActive ? "bg-indigo-100 text-indigo-600" :
                        isCompleted ? "bg-emerald-100 text-emerald-600" :
                            isLocked ? "bg-slate-100 text-slate-400" :
                                "bg-slate-100 text-slate-400 group-hover:bg-slate-200 group-hover:text-slate-600"
                )}>
                    {isActive ? (
                        <Play size={8} fill="currentColor" className="ml-0.5" />
                    ) : isCompleted ? (
                        <Check size={10} strokeWidth={3} />
                    ) : isLocked ? (
                        <Lock size={10} />
                    ) : (
                        <span className="text-[9px] font-bold">{index + 1}</span>
                    )}
                </div>

                <span className="truncate leading-tight">{title}</span>
            </div>
        </Component>
    );
}
