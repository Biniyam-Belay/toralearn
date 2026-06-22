"use client";

import React, { useState, useEffect, useRef } from 'react';
import { Layout, CheckCircle, Zap, Code2, ChevronRight, Sparkles, Menu, MessageSquare, X, BookOpen, Terminal, Trophy } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import ChatInterface from './ChatInterface';
import EditorContextProvider from './EditorContextProvider';

interface NeoLayoutProps {
  sidebarContent: any;
  children: React.ReactNode;
  projectName: string;
  progress: number;
  projectId: string;
  lessonTitle?: string;
  lessonType?: string;
  lessonDescription?: string;
  activeView?: string;
  lessonFiles?: Record<string, string>;
  curriculum?: any;
}

const NeoLayout: React.FC<NeoLayoutProps> = ({
  sidebarContent, children, projectName, progress, projectId, lessonTitle, lessonType, lessonDescription, activeView, lessonFiles, curriculum
}) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();

  // Derive current lesson from search params
  const moduleIndex = parseInt(searchParams.get('module') || '0');
  const lessonIndex = parseInt(searchParams.get('lesson') || '0');

  let currentLessonTitle = lessonTitle ?? projectName;
  let currentLessonType = lessonType ?? 'overview';
  let currentLessonDescription = lessonDescription ?? 'This is an overview of your learning path.';

  if (curriculum?.modules?.[moduleIndex]?.lessons?.[lessonIndex]) {
    const lesson = curriculum.modules[moduleIndex].lessons[lessonIndex];
    currentLessonTitle = lesson.title;
    currentLessonType = lesson.type;
    currentLessonDescription = lesson.description;
  }

  const previousLessons: { title: string; description: string }[] = [];
  if (curriculum?.modules) {
    for (let m = 0; m <= moduleIndex; m++) {
      const module = curriculum.modules[m];
      if (!module) continue;
      const limitLesson = m === moduleIndex ? lessonIndex : module.lessons.length;
      for (let l = 0; l < limitLesson; l++) {
        const lesson = module.lessons[l];
        if (lesson) {
          previousLessons.push({
            title: lesson.title,
            description: lesson.description
          });
        }
      }
    }
  }

  useEffect(() => {
    const mediaQuery = window.matchMedia('(min-width: 1280px)');
    const handleMediaQueryChange = (e: MediaQueryListEvent) => {
      setIsDesktop(e.matches);
      if (e.matches) {
        setIsSidebarOpen(true);
      }
    };

    setIsDesktop(mediaQuery.matches);
    if (mediaQuery.matches) {
      setIsSidebarOpen(true);
    }

    mediaQuery.addEventListener('change', handleMediaQueryChange);
    return () => mediaQuery.removeEventListener('change', handleMediaQueryChange);
  }, []);

  // Chat Resizing Logic
  const [chatWidth, setChatWidth] = useState(400); 
  const [isResizing, setIsResizing] = useState(false);
  const animationFrameRef = useRef<number | null>(null);

  const startResizing = React.useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    setIsResizing(true);
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
  }, []);

  const stopResizing = React.useCallback(() => {
    setIsResizing(false);
    document.body.style.cursor = '';
    document.body.style.userSelect = '';
    if (animationFrameRef.current !== null) {
      cancelAnimationFrame(animationFrameRef.current);
    }
  }, []);

  const resize = React.useCallback(
    (mouseMoveEvent: MouseEvent) => {
      if (isResizing) {
        if (animationFrameRef.current !== null) {
          cancelAnimationFrame(animationFrameRef.current);
        }
        animationFrameRef.current = requestAnimationFrame(() => {
          const newWidth = window.innerWidth - mouseMoveEvent.clientX;
          if (newWidth > 320 && newWidth < 800) {
            setChatWidth(newWidth);
          }
        });
      }
    },
    [isResizing]
  );

  useEffect(() => {
    if (isResizing) {
      window.addEventListener("mousemove", resize);
      window.addEventListener("mouseup", stopResizing);
    }
    return () => {
      window.removeEventListener("mousemove", resize);
      window.removeEventListener("mouseup", stopResizing);
    };
  }, [isResizing, resize, stopResizing]);

  // Auto-switch view based on lesson type
  useEffect(() => {
    let targetView = 'lesson';
    if (lessonType === 'quiz') {
      targetView = 'quiz';
    } else if (lessonType === 'coding' || lessonType === 'capstone') {
      targetView = 'code';
    } else {
      targetView = 'lesson';
    }

    if (activeView !== targetView) {
      const params = new URLSearchParams(searchParams.toString());
      params.set('view', targetView);
      router.replace(`?${params.toString()}`);
    }
  }, [lessonType, lessonTitle, activeView, router, searchParams]);

  return (
    <EditorContextProvider
      lessonFiles={lessonFiles}
      activeView={activeView}
      lessonType={lessonType}
      lessonId={`${moduleIndex}-${lessonIndex}`}
    >
      <div className="relative h-screen w-full bg-[var(--background)] font-sans overflow-hidden text-[#111] selection:bg-[#CCFF00]/40 selection:text-[#111]">
        
        {/* Subtle Background Pattern */}
        <div className="absolute inset-0 pointer-events-none opacity-[0.03] z-0" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, black 1px, transparent 0)', backgroundSize: '32px 32px' }}></div>



        {/* --- MAIN CONTENT STAGE --- */}
        <main 
          className="absolute top-0 bottom-0 transition-all duration-300 ease-[cubic-bezier(0.23,1,0.32,1)]"
          style={{ 
            left: isDesktop && isSidebarOpen ? 350 : 0,
            right: isDesktop && isChatOpen ? chatWidth : 0 
          }}
        >
          {/* --- FLOATING NAVIGATION ISLAND --- */}
          <div className="absolute top-6 left-0 right-0 z-40 flex justify-center pointer-events-none">
            {/* Main Pill */}
            <div className="bg-white/80 backdrop-blur-xl border border-black/[0.04] p-1.5 rounded-full flex items-center shadow-xl shadow-black/[0.02] pointer-events-auto">
              <button 
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${isSidebarOpen ? 'bg-[#111] text-[#CCFF00]' : 'hover:bg-black/[0.04] text-[#111]'}`}
              >
                {isSidebarOpen ? <X size={18} /> : <Menu size={18} />}
              </button>
              
              <div className="px-4 border-l border-r border-black/[0.04] mx-2 max-w-[200px] sm:max-w-[300px]">
                <div className="text-[10px] font-bold text-[#111]/40 uppercase tracking-widest line-clamp-1">{projectName}</div>
                <div className="text-[14px] font-bold text-[#111] truncate">{currentLessonTitle}</div>
              </div>

              <button 
                onClick={() => setIsChatOpen(!isChatOpen)}
                className={`px-4 h-10 rounded-full flex items-center gap-2 transition-all font-bold text-[13px] ${isChatOpen ? 'bg-[#111] text-[#CCFF00]' : 'bg-[#CCFF00] text-[#111] hover:bg-[#111] hover:text-[#CCFF00]'}`}
              >
                <Sparkles size={16} />
                <span className="hidden sm:inline">AI Tutor</span>
              </button>
            </div>
          </div>
          <div className="h-full w-full overflow-y-auto custom-scrollbar pt-32 pb-24 px-4 sm:px-8">
            <div className="max-w-5xl mx-auto h-full relative z-10">
              {children}
            </div>
          </div>
        </main>

        {/* --- FLOATING LEFT SIDEBAR (Curriculum) --- */}
        <AnimatePresence>
          {isSidebarOpen && (
            <motion.aside
              initial={{ x: -400, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -400, opacity: 0 }}
              transition={{ duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
              className="absolute top-6 bottom-6 left-6 w-[320px] bg-white/90 backdrop-blur-2xl border border-black/[0.04] rounded-[2rem] shadow-2xl shadow-black/5 z-30 flex flex-col overflow-hidden"
            >
              {/* Header */}
              <div className="p-6 border-b border-black/[0.04]">
                <Link href="/" className="flex items-center gap-2 mb-6 group w-fit">
                    <div className="w-8 h-8 bg-[#111] rounded-[8px] flex items-center justify-center group-hover:bg-[#CCFF00] group-hover:text-[#111] transition-colors shadow-sm">
                        <span className="text-white group-hover:text-[#111] font-bold text-sm">T</span>
                    </div>
                    <span className="font-bold tracking-tight text-[#111]">ToraLearn</span>
                </Link>

                {/* Progress Card */}
                <div className="bg-black/[0.02] border border-black/[0.04] rounded-2xl p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-[#111] flex items-center justify-center text-[#CCFF00]">
                        <Trophy size={14} />
                      </div>
                      <div>
                        <div className="text-[14px] font-bold text-[#111] leading-none mb-1">{progress}%</div>
                        <div className="text-[10px] text-[#111]/50 uppercase tracking-widest font-bold leading-none">Complete</div>
                      </div>
                    </div>
                  </div>
                  <div className="h-1.5 w-full bg-black/[0.06] rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${progress}%` }}
                      transition={{ duration: 1, delay: 0.5, ease: [0.23, 1, 0.32, 1] }}
                      className="h-full bg-[#CCFF00] rounded-full"
                    />
                  </div>
                </div>
              </div>

              {/* Navigation Tree */}
              <div className="flex-1 overflow-y-auto p-4 space-y-1 custom-scrollbar">
                {sidebarContent}
              </div>

              {/* Footer */}
              <div className="p-4 border-t border-black/[0.04] bg-black/[0.01]">
                <Link
                  href={`/project/${projectId}?view=map`}
                  className="flex items-center justify-center gap-2 text-[13px] font-bold text-[#111] bg-white border border-black/[0.06] rounded-xl p-3 hover:bg-black/[0.02] transition-all"
                >
                  <Layout size={14} className="text-[#111]/40" />
                  Curriculum Map
                </Link>
              </div>
            </motion.aside>
          )}
        </AnimatePresence>

        {/* --- DOCKED RIGHT SIDEBAR (AI Tutor) --- */}
        <AnimatePresence>
          {isChatOpen && (
            <motion.aside
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: isDesktop ? chatWidth : '100%', opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={isResizing ? { duration: 0 } : { duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
              className={`absolute right-0 top-0 bottom-0 bg-white/95 backdrop-blur-3xl border-l border-black/[0.04] shadow-[-10px_0_40px_rgba(0,0,0,0.02)] z-40 flex flex-col overflow-hidden ${!isDesktop ? 'left-0' : ''}`}
            >
              {isDesktop && (
                <div
                  onMouseDown={startResizing}
                  className="absolute left-0 top-0 bottom-0 w-2 cursor-col-resize hover:bg-[#CCFF00] z-50 transition-colors group flex items-center justify-center -ml-1"
                >
                  <div className="h-12 w-1 rounded-full bg-black/10 group-hover:bg-black/30 transition-colors" />
                </div>
              )}
              
              <div className="h-16 px-6 border-b border-black/[0.04] flex items-center justify-between shrink-0 bg-white/50">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-[#111] flex items-center justify-center text-[#CCFF00] shadow-sm">
                    <Sparkles size={14} />
                  </div>
                  <div>
                    <div className="font-bold text-[14px] text-[#111]">AI Tutor</div>
                    <div className="text-[10px] font-bold text-[#111]/40 uppercase tracking-widest flex items-center gap-1.5 mt-0.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#111] animate-pulse" />
                      Active Session
                    </div>
                  </div>
                </div>
                <button onClick={() => setIsChatOpen(false)} className="w-8 h-8 rounded-full flex items-center justify-center bg-black/[0.04] text-[#111]/70 hover:text-[#111] hover:bg-black/[0.08] transition-colors"><X size={16} /></button>
              </div>
              
              <div className="flex-1 overflow-hidden">
                <ChatInterface
                  projectId={projectId}
                  lessonTitle={currentLessonTitle}
                  lessonType={currentLessonType}
                  lessonDescription={currentLessonDescription}
                  previousLessons={previousLessons}
                />
              </div>
            </motion.aside>
          )}
        </AnimatePresence>

        {/* Mobile Sidebar Overlay Backdrop */}
        <AnimatePresence>
          {!isDesktop && isSidebarOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/20 backdrop-blur-sm z-20 xl:hidden"
              onClick={() => setIsSidebarOpen(false)}
            />
          )}
        </AnimatePresence>
        <AnimatePresence>
          {!isDesktop && isChatOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/20 backdrop-blur-sm z-30 xl:hidden"
              onClick={() => setIsChatOpen(false)}
            />
          )}
        </AnimatePresence>

      </div>
    </EditorContextProvider>
  );
};

export default NeoLayout;
