"use client";

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { SidebarLink } from './SidebarLink';

interface SidebarModuleProps {
    module: any;
    moduleIndex: number;
    projectId: string;
    isActiveModule?: boolean;
}

export function SidebarModule({ module, moduleIndex, projectId, isActiveModule = false }: SidebarModuleProps) {
    const [isOpen, setIsOpen] = useState(isActiveModule || moduleIndex === 0);

    return (
        <div className="relative pl-4 mb-2">
            {/* Vertical Timeline Line */}
            <div className="absolute left-[29px] top-0 bottom-0 w-0.5 bg-black/[0.04]" />

            <button
                onClick={() => setIsOpen(!isOpen)}
                className="relative w-full flex items-center gap-4 py-3 text-left group z-10 active:scale-[0.98] transition-transform"
            >
                {/* Module Node (Circle) */}
                <div className={`
                    w-8 h-8 rounded-full flex items-center justify-center text-[11px] font-bold shrink-0 transition-all duration-300 z-10
                    ${isOpen
                        ? 'bg-[#111] text-[#CCFF00] shadow-md scale-110'
                        : 'bg-white text-[#111]/70 border border-black/[0.06] group-hover:border-black/[0.15]'}
                `}>
                    {moduleIndex + 1}
                </div>

                <div className="flex-1 min-w-0">
                    <h3 className={`
                        text-[12px] font-bold tracking-widest truncate transition-colors uppercase
                        ${isOpen ? 'text-[#111]' : 'text-[#111]/50 group-hover:text-[#111]/80'}
                    `}>
                        {module.title}
                    </h3>
                </div>

                <ChevronDown
                    size={14}
                    className={`text-[#111]/40 transition-transform duration-300 mr-2 ${isOpen ? 'rotate-180 text-[#111]' : 'group-hover:text-[#111]/70'}`}
                />
            </button>

            <AnimatePresence initial={false}>
                {isOpen && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
                        className="overflow-hidden"
                    >
                        <div className="pl-3 pb-3 pt-1 space-y-1 relative">
                            {module.lessons && Array.isArray(module.lessons) && module.lessons.map((lesson: any, lessonIndex: number) => {
                                const isCompleted = lesson.completed;
                                return (
                                    <SidebarLink
                                        key={lessonIndex}
                                        href={`/project/${projectId}?module=${moduleIndex}&lesson=${lessonIndex}`}
                                        title={lesson.title}
                                        isCompleted={isCompleted}
                                        index={lessonIndex}
                                        isLocked={lesson.isLocked}
                                        type={lesson.type}
                                    />
                                );
                            })}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
