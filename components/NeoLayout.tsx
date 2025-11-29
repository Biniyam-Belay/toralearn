"use client";

import React, { useState, useEffect } from 'react';
import { Layout, CheckCircle, Zap, Code2, ChevronRight, Sparkles, Menu } from 'lucide-react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import ChatInterface from './ChatInterface'; // Import ChatInterface

interface NeoLayoutProps {
  sidebarContent: any; // We'll pass the raw data or a render prop
  children: React.ReactNode;
  projectName: string;
  progress: number;
  // Optional lesson context passed down for the chat interface
  lessonTitle?: string;
  lessonType?: string;
  lessonDescription?: string;
  // Removed lessonTitle, lessonType, lessonDescription as they are now derived from within ProjectPage/passed via context
}

const NeoLayout: React.FC<NeoLayoutProps> = ({
  sidebarContent, children, projectName, progress, lessonTitle, lessonType, lessonDescription
}) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false); 
  const [isDesktop, setIsDesktop] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const currentView = searchParams.get('view') || 'lesson'; // Default to 'lesson'

  useEffect(() => {
    const mediaQuery = window.matchMedia('(min-width: 768px)');
    const handleMediaQueryChange = (e: MediaQueryListEvent) => setIsDesktop(e.matches);

    setIsDesktop(mediaQuery.matches); // Initial check
    mediaQuery.addEventListener('change', handleMediaQueryChange);

    return () => mediaQuery.removeEventListener('change', handleMediaQueryChange);
  }, []);

  const handleTabClick = (viewName: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('view', viewName);
    router.push(`?${params.toString()}`);
  };

  return (
    <div className="flex h-screen w-full bg-dark text-slate-200 font-sans overflow-hidden">
      
      {/* --- 1. SIDEBAR: The "North Star" Tree --- */}
      {/* Mobile Sidebar (animated) */}
      <motion.div 
        initial={false}
        animate={{ x: isSidebarOpen ? 0 : '-100%' }}
        transition={{ duration: 0.3 }}
        className={`fixed inset-y-0 left-0 w-72 flex flex-col border-r border-white/5 bg-[#0f172a]/60 backdrop-blur-xl z-20 h-full md:hidden`}
      >
        {/* Header */}
        <div className="p-6 border-b border-white/10">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2 text-indigo-400">
              <Zap size={14} fill="currentColor" />
              <span className="text-[10px] font-bold tracking-[0.2em] uppercase">ToraLearn AI</span>
            </div>
            <button onClick={() => setIsSidebarOpen(false)} className="md:hidden text-slate-400">
              &times;
            </button>
          </div>
          <h1 className="font-bold text-lg text-white leading-tight truncate">{projectName}</h1>
          <div className="flex items-center gap-2 mt-4">
            <div className="flex-1 h-1 bg-slate-800 rounded-full overflow-hidden">
              <div 
                className="h-full bg-indigo-500 transition-all duration-500" 
                style={{ width: `${progress}%` }} 
              />
            </div>
            <span className="text-[10px] text-indigo-400 font-mono">{progress}%</span>
          </div>
        </div>

        {/* Tree Content - Passed from parent to allow server-side data fetching there */}
        <div className="flex-1 overflow-y-auto p-4 space-y-6 no-scrollbar">
          {sidebarContent}
        </div>
      </motion.div>

      {/* Desktop Sidebar (always visible) */}
      <aside className={`hidden md:flex w-72 flex-col border-r border-white/5 bg-[#0f172a]/60 backdrop-blur-xl z-20 h-full shrink-0`}>
        {/* Header */}
        <div className="p-6 border-b border-white/10">
          <div className="flex items-center gap-2 text-indigo-400 mb-2">
            <Zap size={14} fill="currentColor" />
            <span className="text-[10px] font-bold tracking-[0.2em] uppercase">ToraLearn AI</span>
          </div>
          <h1 className="font-bold text-lg text-white leading-tight truncate">{projectName}</h1>
          <div className="flex items-center gap-2 mt-4">
            <div className="flex-1 h-1 bg-slate-800 rounded-full overflow-hidden">
              <div 
                className="h-full bg-indigo-500 transition-all duration-500" 
                style={{ width: `${progress}%` }} 
              />
            </div>
            <span className="text-[10px] text-indigo-400 font-mono">{progress}%</span>
          </div>
        </div>

        {/* Tree Content - Passed from parent */}
        <div className="flex-1 overflow-y-auto p-4 space-y-6 no-scrollbar">
          {sidebarContent}
        </div>
      </aside>

      {/* Mobile Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-10 md:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* --- 2. MAIN AREA: Split Screen --- */}
      <div className="flex-1 flex flex-col relative min-w-0">
        
        {/* Top Bar (Files) */}
        <div className="h-12 border-b border-white/5 flex items-center px-4 gap-2 bg-dark shrink-0">
          <button onClick={() => setIsSidebarOpen(true)} className="md:hidden mr-2 text-slate-400">
            <Menu size={18} />
          </button>
          <div className="flex gap-1 overflow-x-auto no-scrollbar">
             {/* Tabs: Lesson, Code, Quiz */}
             {[{name: "Lesson View", view: "lesson"}, {name: "Code Editor", view: "code"}, {name: "Quiz", view: "quiz"}].map(tab => (
               <button
                key={tab.view}
                onClick={() => handleTabClick(tab.view)}
                className={`px-3 py-1.5 text-xs rounded-md flex items-center gap-2 border transition-all whitespace-nowrap ${
                  currentView === tab.view
                    ? "bg-indigo-500/10 border-indigo-500/30 text-indigo-300"
                    : "border-transparent text-slate-500 hover:text-slate-300"
                }`}
               >
                 <Code2 size={12} /> {/* Using Code2 icon for all for now */}
                 {tab.name}
               </button>
             ))}
          </div>
          <div className="ml-auto flex items-center gap-3 sm:flex">
             <span className="flex items-center gap-1.5 text-[10px] text-green-400 bg-green-400/10 px-2 py-1 rounded-full border border-green-400/20">
               <span className="w-1.5 h-1.5 rounded-full bg-green-400" />
               AI Tutor Active
             </span>
          </div>
        </div>

        {/* Content Split */}
        <div className="flex-1 flex overflow-hidden">
          <div className="flex-1">{children}</div> {/* Lesson content */}
          <div className="w-[400px] flex-none border-l border-white/5">
            <ChatInterface 
              lessonTitle={lessonTitle ?? projectName}
              lessonType={lessonType ?? 'overview'}
              lessonDescription={lessonDescription ?? 'This is an overview of your learning path.'}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default NeoLayout;
