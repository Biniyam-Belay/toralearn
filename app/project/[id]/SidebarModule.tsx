"use client";

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { SidebarLink } from './SidebarLink';

interface SidebarModuleProps {
    module: any;
    moduleIndex: number;
    projectId: number;
    isActiveModule?: boolean;
}

export function SidebarModule({ module, moduleIndex, projectId, isActiveModule = false }: SidebarModuleProps) {
    const [isOpen, setIsOpen] = useState(isActiveModule || moduleIndex === 0);

    return (
        <div className="relative pl-4">
            {/* Vertical Timeline Line */}
            <div className="absolute left-[29px] top-0 bottom-0 w-0.5 bg-white/5" />

            <button
                onClick={() => setIsOpen(!isOpen)}
                className="relative w-full flex items-center gap-4 py-4 text-left group z-10"
            >
                {/* Module Node (Hexagon/Circle) */}
                <div className={`
                    w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 transition-all duration-300 z-10 border-2
                    ${isOpen
                        ? 'bg-[#0A0A0A] border-[#FF4D29] text-[#FF4D29] shadow-[0_0_15px_rgba(255,77,41,0.4)] scale-110'
                        : 'bg-[#0A0A0A] border-white/10 text-gray-500 group-hover:border-white/30 group-hover:text-gray-300'}
                `}>
                    {moduleIndex + 1}
                </div>

                <div className="flex-1 min-w-0">
                    <h3 className={`
                        text-sm font-bold uppercase tracking-wider truncate transition-colors
                        ${isOpen ? 'text-white' : 'text-gray-500 group-hover:text-gray-300'}
                    `}>
                        {module.title}
                    </h3>
                </div>

                <ChevronDown
                    size={16}
                    className={`text-gray-600 transition-transform duration-300 mr-2 ${isOpen ? 'rotate-180 text-[#FF4D29]' : 'group-hover:text-gray-400'}`}
                />
            </button>

            <AnimatePresence initial={false}>
                {isOpen && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3, ease: [0.04, 0.62, 0.23, 0.98] }}
                        className="overflow-hidden"
                    >
                        <div className="pl-2.5 pb-4 space-y-0 relative">
                            {/* Connector Line for Lessons */}
                            <div className="absolute left-[19px] top-0 bottom-4 w-0.5 bg-gradient-to-b from-[#FF4D29]/50 to-transparent opacity-50" />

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
