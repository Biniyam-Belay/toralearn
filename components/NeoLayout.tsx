"use client";

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Layout, CheckCircle, Zap, Code2, ChevronRight, Sparkles, Menu, MessageSquare, X, PanelRightClose, PanelRightOpen, SidebarClose, SidebarOpen, BookOpen, Terminal, GripVertical } from 'lucide-react';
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
  projectId: number;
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
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isChatOpen, setIsChatOpen] = useState(true);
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
        setIsChatOpen(true);
      } else {
        setIsSidebarOpen(false);
        setIsChatOpen(false);
      }
    };

    setIsDesktop(mediaQuery.matches);
    if (mediaQuery.matches) {
      setIsSidebarOpen(true);
      setIsChatOpen(true);
    }

    mediaQuery.addEventListener('change', handleMediaQueryChange);
    return () => mediaQuery.removeEventListener('change', handleMediaQueryChange);
  }, []);

  // Chat Resizing Logic
  const [chatWidth, setChatWidth] = useState(450);
  const [isResizing, setIsResizing] = useState(false);
  const sidebarRef = useRef<HTMLDivElement>(null);

  const startResizing = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    setIsResizing(true);
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
  }, []);

  const stopResizing = useCallback(() => {
    setIsResizing(false);
    document.body.style.cursor = '';
    document.body.style.userSelect = '';
  }, []);

  const resize = useCallback(
    (mouseMoveEvent: MouseEvent) => {
      if (isResizing) {
        const newWidth = window.innerWidth - mouseMoveEvent.clientX;
        if (newWidth > 320 && newWidth < 800) {
          setChatWidth(newWidth);
        }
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

  const handleTabClick = (viewName: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('view', viewName);
    router.push(`?${params.toString()}`);
  };

  return (
    <EditorContextProvider lessonFiles={lessonFiles} activeView={activeView} lessonType={lessonType}>
      <div className="flex h-screen w-full bg-white font-sans overflow-hidden text-[#1a1a1a] selection:bg-indigo-500/20 selection:text-indigo-900">

        {/* --- LEFT SIDEBAR (Minimal) --- */}
        <AnimatePresence mode="wait">
          {isSidebarOpen && (
            <motion.aside
              initial={{ x: -240, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -240, opacity: 0 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="w-[240px] bg-[#FAFAFA] flex flex-col z-30 h-full shrink-0 hidden xl:flex border-r border-black/[0.02]"
            >
              {/* Brand Header */}
              <div className="h-12 px-4 flex items-center gap-2 shrink-0">
                <Sparkles size={18} className="text-indigo-600" />
                <span className="font-bold text-sm tracking-tight text-slate-900">ToraLearn</span>
              </div>

              {/* Project Info */}
              <div className="px-4 pb-4 pt-2">
                <div className="mb-2 flex items-center justify-between">
                  <h1 className="font-semibold text-xs text-slate-900 truncate max-w-[160px]" title={projectName}>{projectName}</h1>
                  <span className="text-[10px] font-mono text-slate-400">{progress}%</span>
                </div>
                <div className="h-1 w-full bg-slate-200 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 1, delay: 0.5 }}
                    className="h-full bg-indigo-600 rounded-full"
                  />
                </div>

                <Link
                  href={`/project/${projectId}?view=map`}
                  className="mt-4 flex items-center gap-2 text-xs font-medium text-slate-600 hover:text-indigo-600 transition-colors bg-white border border-slate-200 hover:border-indigo-200 rounded-lg p-2 shadow-sm group"
                >
                  <div className="p-1 bg-indigo-50 text-indigo-600 rounded-md group-hover:bg-indigo-100 transition-colors">
                    <Layout size={14} />
                  </div>
                  <span>Curriculum Map</span>
                </Link>
              </div>

              {/* Navigation Tree */}
              <div className="flex-1 overflow-y-auto px-2 pb-4 space-y-1 no-scrollbar">
                {sidebarContent}
              </div>

              {/* Footer */}
              <div className="p-3 border-t border-black/[0.02]">
                <Link href="/" className="flex items-center gap-2 text-xs font-medium text-slate-500 hover:text-slate-900 transition-colors px-2 py-1 rounded-md hover:bg-black/[0.03]">
                  <ChevronRight className="rotate-180 w-3 h-3" />
                  Dashboard
                </Link>
              </div>
            </motion.aside>
          )}
        </AnimatePresence>

        {/* --- CENTER STAGE (Content) --- */}
        <main className="flex-1 flex flex-col min-w-0 relative h-full bg-white">
          {/* Floating Header */}
          <header className="h-14 px-6 flex items-center justify-between shrink-0 z-20 bg-white/80 backdrop-blur-md sticky top-0 border-b border-black/[0.03]">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                className="p-2 -ml-2 hover:bg-black/[0.04] rounded-lg transition-colors text-slate-500 hover:text-slate-900 hidden xl:block"
                title="Toggle Sidebar"
              >
                {isSidebarOpen ? <SidebarClose size={18} /> : <SidebarOpen size={18} />}
              </button>

              <button
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                className="p-2 -ml-2 hover:bg-black/[0.04] rounded-lg transition-colors text-slate-500 hover:text-slate-900 xl:hidden"
              >
                <Menu size={18} />
              </button>

              {/* View Switcher */}
              <div className="flex items-center p-1 bg-slate-100/80 rounded-lg">
                {[
                  { name: "Lesson", view: "lesson", icon: BookOpen, show: true },
                  { name: "Code", view: "code", icon: Code2, show: currentLessonType === 'coding' || currentLessonType === 'capstone' },
                  { name: "Quiz", view: "quiz", icon: Zap, show: currentLessonType === 'quiz' }
                ]
                  .filter(tab => tab.show)
                  .map(tab => (
                    <button
                      key={tab.view}
                      onClick={() => handleTabClick(tab.view)}
                      className={`
                      flex items-center gap-2 px-3 py-1.5 text-xs font-semibold rounded-md transition-all duration-200
                      ${activeView === tab.view
                          ? "bg-white text-indigo-600 shadow-sm"
                          : "text-slate-500 hover:text-slate-700 hover:bg-black/[0.02]"
                        }
                    `}
                    >
                      <tab.icon size={14} className={activeView === tab.view ? "text-indigo-500" : "text-slate-400"} />
                      <span className="hidden sm:inline">{tab.name}</span>
                    </button>
                  ))}
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => setIsChatOpen(!isChatOpen)}
                className={`
                  p-2 rounded-lg transition-all flex items-center gap-2 text-sm font-medium
                  ${isChatOpen
                    ? 'bg-indigo-50 text-indigo-600'
                    : 'text-slate-500 hover:bg-black/[0.04] hover:text-slate-900'
                  }
                `}
                title="Toggle AI Tutor"
              >
                <span className="hidden sm:inline">AI Tutor</span>
                {isChatOpen ? <PanelRightClose size={18} /> : <PanelRightOpen size={18} />}
              </button>
            </div>
          </header>

          {/* Main Content Scroll Area */}
          <div className="flex-1 flex overflow-hidden relative">
            <div className="flex-1 relative overflow-y-auto no-scrollbar">
              <div className="w-full h-full">
                {children}
              </div>
            </div>
          </div>
        </main>

        {/* --- RIGHT SIDEBAR (Chat) --- */}
        <AnimatePresence mode="wait">
          {isChatOpen && (
            <motion.aside
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: chatWidth, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={isResizing ? { duration: 0 } : { duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="bg-white border-l border-black/[0.03] flex flex-col shrink-0 hidden xl:flex shadow-[-4px_0_24px_rgba(0,0,0,0.02)] z-30 relative"
              style={{ width: chatWidth }}
            >
              {/* Resize Handle */}
              <div
                onMouseDown={startResizing}
                className="absolute left-0 top-0 bottom-0 w-1 cursor-col-resize hover:bg-indigo-500/50 active:bg-indigo-500 z-50 transition-colors group flex items-center justify-center -ml-[2px]"
              >
                {/* Visual indicator on hover */}
                <div className="h-8 w-0.5 rounded-full bg-slate-300 opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>

              <ChatInterface
                projectId={projectId}
                lessonTitle={currentLessonTitle}
                lessonType={currentLessonType}
                lessonDescription={currentLessonDescription}
                previousLessons={previousLessons}
              />
            </motion.aside>
          )}
        </AnimatePresence>

        {/* --- MOBILE OVERLAYS --- */}

        {/* Mobile Sidebar */}
        <AnimatePresence>
          {!isDesktop && isSidebarOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/20 backdrop-blur-sm z-50 xl:hidden"
              onClick={() => setIsSidebarOpen(false)}
            >
              <motion.div
                initial={{ x: '-100%' }}
                animate={{ x: 0 }}
                exit={{ x: '-100%' }}
                transition={{ type: "spring", damping: 25, stiffness: 200 }}
                className="absolute left-0 top-0 bottom-0 w-[85%] max-w-[320px] bg-white shadow-2xl flex flex-col"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="h-16 px-6 border-b border-slate-100 flex items-center justify-between shrink-0">
                  <div className="flex items-center gap-2">
                    <Sparkles className="text-indigo-600" size={20} />
                    <span className="font-bold text-lg">ToraLearn</span>
                  </div>
                  <button onClick={() => setIsSidebarOpen(false)} className="p-2 text-slate-400 hover:text-slate-900"><X size={20} /></button>
                </div>
                <div className="flex-1 overflow-y-auto p-4 no-scrollbar">
                  {sidebarContent}
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Mobile Chat */}
        <AnimatePresence>
          {!isDesktop && isChatOpen && (
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: '0%' }}
              exit={{ y: '100%' }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed inset-x-0 bottom-0 h-[85%] bg-white rounded-t-3xl z-50 xl:hidden shadow-[0_-10px_40px_rgba(0,0,0,0.1)] flex flex-col overflow-hidden"
            >
              <div className="h-14 px-6 border-b border-slate-100 flex items-center justify-between shrink-0 bg-white">
                <span className="font-semibold text-slate-900">AI Tutor</span>
                <button onClick={() => setIsChatOpen(false)} className="p-2 bg-slate-100 rounded-full text-slate-500"><X size={18} /></button>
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
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </EditorContextProvider>
  );
};

export default NeoLayout;
