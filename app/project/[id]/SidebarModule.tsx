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
        <div className="mb-2">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="w-full flex items-center justify-between px-3 py-2 text-left group"
            >
                <div className="flex items-center gap-2 overflow-hidden">
                    <div className={`
            w-5 h-5 rounded-md flex items-center justify-center text-[9px] font-bold shrink-0 transition-colors
            ${isOpen ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/20' : 'bg-slate-100 text-slate-500 group-hover:bg-slate-200'}
          `}>
                        {moduleIndex + 1}
                    </div>
                    <h3 className={`
            text-xs font-bold uppercase tracking-wider truncate transition-colors
            ${isOpen ? 'text-slate-900' : 'text-slate-500 group-hover:text-slate-700'}
          `}>
                        {module.title}
                    </h3>
                </div>
                <ChevronDown
                    size={14}
                    className={`text-slate-400 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}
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
                        <div className="pl-2 pr-2 pb-2 space-y-0.5">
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
