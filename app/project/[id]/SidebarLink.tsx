"use client";

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Check, Lock, BookOpen, Code2, HelpCircle, Trophy, Play } from 'lucide-react';
import { motion } from 'framer-motion';
import clsx from 'clsx';

interface SidebarLinkProps {
    href: string;
    title: string;
    isCompleted: boolean;
    index: number;
    isLocked?: boolean;
    type?: string;
}

export function SidebarLink({ href, title, isCompleted, index, isLocked = false, type = 'reading' }: SidebarLinkProps) {
    const searchParams = useSearchParams();

    const urlParams = new URLSearchParams(href.split('?')[1]);
    const linkModule = urlParams.get('module');
    const linkLesson = urlParams.get('lesson');

    const currentModule = searchParams.get('module') || '0';
    const currentLesson = searchParams.get('lesson') || '0';

    const isActive = linkModule === currentModule && linkLesson === currentLesson;

    const Component = isLocked ? 'div' : Link;

    // Determine Icon based on type
    const getIcon = () => {
        switch (type) {
            case 'coding': return Code2;
            case 'quiz': return HelpCircle;
            case 'capstone': return Trophy;
            case 'video': return Play;
            default: return BookOpen;
        }
    };

    const Icon = getIcon();

    return (
        <Component
            href={isLocked ? '#' : href}
            className={clsx(
                "block relative group mb-1",
                isLocked && "cursor-not-allowed opacity-60"
            )}
        >
            <div className={clsx(
                "relative flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 border",
                isActive
                    ? "bg-[#111] border-[#111] shadow-md shadow-black/5"
                    : "bg-transparent border-transparent hover:bg-black/[0.04]",
                isCompleted && !isActive && "opacity-75"
            )}>
                {/* Active Indicator Line */}
                {isActive && (
                    <motion.div
                        layoutId="activeSidebarLinkIndicator"
                        className="absolute left-0 top-1.5 bottom-1.5 w-1 bg-[#CCFF00] rounded-r-full"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                    />
                )}

                {/* Icon Box */}
                <div className={clsx(
                    "w-6 h-6 rounded flex items-center justify-center shrink-0 transition-colors border",
                    isActive
                        ? "bg-[#CCFF00] border-transparent text-[#111]"
                        : isCompleted
                            ? "bg-emerald-50 border-emerald-200 text-emerald-600"
                            : "bg-white border-black/[0.08] text-[#111]/50 group-hover:text-[#111]/80"
                )}>
                    {isCompleted ? <Check size={12} strokeWidth={3} /> : <Icon size={12} />}
                </div>

                <div className="flex-1 min-w-0">
                    <div className={clsx(
                        "text-[13px] font-bold truncate transition-colors leading-tight tracking-tight",
                        isActive ? "text-white" : "text-[#111]/70 group-hover:text-[#111]",
                        isCompleted && !isActive && "text-[#111]/50 line-through decoration-black/20"
                    )}>
                        {title}
                    </div>
                </div>

                {isLocked && <Lock size={12} className="text-[#111]/40 shrink-0" />}
            </div>
        </Component>
    );
}
