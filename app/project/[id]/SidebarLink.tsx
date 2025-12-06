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
                "relative flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 border",
                isActive
                    ? "bg-[#111] border-[#FF4D29]/30 shadow-sm"
                    : "bg-transparent border-transparent hover:bg-white/5 hover:border-white/5",
                isCompleted && !isActive && "opacity-75"
            )}>
                {/* Active Indicator Line */}
                {isActive && (
                    <motion.div
                        layoutId="activeSidebarLinkIndicator"
                        className="absolute left-0 top-1.5 bottom-1.5 w-0.5 bg-[#FF4D29] rounded-full"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                    />
                )}

                {/* Icon Box */}
                <div className={clsx(
                    "w-6 h-6 rounded-md flex items-center justify-center shrink-0 border transition-colors",
                    isActive
                        ? "bg-[#FF4D29]/10 border-[#FF4D29]/20 text-[#FF4D29]"
                        : isCompleted
                            ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-500"
                            : "bg-white/5 border-white/10 text-gray-500 group-hover:text-gray-300 group-hover:border-white/20"
                )}>
                    {isCompleted ? <Check size={12} strokeWidth={3} /> : <Icon size={12} />}
                </div>

                <div className="flex-1 min-w-0">
                    <div className={clsx(
                        "text-xs font-medium truncate transition-colors leading-tight",
                        isActive ? "text-white" : "text-gray-400 group-hover:text-gray-200",
                        isCompleted && !isActive && "text-gray-500 line-through decoration-gray-700"
                    )}>
                        {title}
                    </div>
                </div>

                {isLocked && <Lock size={12} className="text-gray-700 shrink-0" />}
            </div>
        </Component>
    );
}
