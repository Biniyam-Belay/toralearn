"use client";

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Layout, CheckCircle, Zap, Code2, ChevronRight, Sparkles, Menu, MessageSquare, X, PanelRightClose, PanelRightOpen, SidebarClose, SidebarOpen, BookOpen, Terminal, GripVertical } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import ChatInterface from './ChatInterface';
import EditorContextProvider from './EditorContextProvider';
import { ThemeToggle } from './ThemeToggle';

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
  const [chatWidth, setChatWidth] = useState(800); // Default wider for better reading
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
        if (newWidth > 320 && newWidth < 1040) {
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

    // Only redirect if the current view is different from the target default
    // and we want to enforce the default view when the lesson changes.
    if (activeView !== targetView) {
      const params = new URLSearchParams(searchParams.toString());
      params.set('view', targetView);
      router.replace(`?${params.toString()}`);
    }
  }, [lessonType, lessonTitle]); // Run when lesson type or title changes

  const handleTabClick = (view: string) => {
    // Update URL query param for persistence
    const params = new URLSearchParams(searchParams.toString());
    params.set('view', view);
    router.push(`?${params.toString()}`);
  };

  // Floating Nav Visibility Logic
  const [isNavVisible, setIsNavVisible] = useState(true);
  const lastScrollY = useRef(0);
  const hideTimer = useRef<NodeJS.Timeout | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const showNavWithTimeout = useCallback(() => {
    setIsNavVisible(true);
    if (hideTimer.current) clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => {
      setIsNavVisible(false);
    }, 10000);
  }, []);

  const handleScroll = useCallback(() => {
    if (!scrollContainerRef.current) return;

    const currentScrollY = scrollContainerRef.current.scrollTop;
    const isScrollingUp = currentScrollY < lastScrollY.current;
    const isScrollingDown = currentScrollY > lastScrollY.current;

    if (isScrollingUp) {
      showNavWithTimeout();
    } else if (isScrollingDown && currentScrollY > 50) {
      // Hide immediately on scroll down (if not at very top)
      setIsNavVisible(false);
      if (hideTimer.current) clearTimeout(hideTimer.current);
    }

    lastScrollY.current = currentScrollY;
  }, [showNavWithTimeout]);

  // Initial 10s visibility on mount
  useEffect(() => {
    showNavWithTimeout();
    return () => {
      if (hideTimer.current) clearTimeout(hideTimer.current);
    };
  }, [showNavWithTimeout]);

  // Check if current lesson has a quiz
  let hasQuiz = false;
  if (curriculum?.modules?.[moduleIndex]?.lessons?.[lessonIndex]) {
    const lesson = curriculum.modules[moduleIndex].lessons[lessonIndex];
    if (lesson.questions && lesson.questions.length > 0) {
      hasQuiz = true;
    }
  }

  return (
    <EditorContextProvider
      lessonFiles={lessonFiles}
      activeView={activeView}
      lessonType={lessonType}
      lessonId={`${moduleIndex}-${lessonIndex}`}
    >
      <div className="flex h-screen w-full bg-[#050505] font-sans overflow-hidden text-white selection:bg-[#FF4D29]/30 selection:text-white">

        {/* --- LEFT SIDEBAR (Minimal) --- */}
        <AnimatePresence mode="wait">
          {isSidebarOpen && (
            <motion.aside
              initial={{ x: -280, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -280, opacity: 0 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="w-[300px] bg-[#0A0A0A] flex flex-col z-30 h-full shrink-0 hidden xl:flex border-r border-white/5 relative"
            >
              {/* Noise Overlay */}
              <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-5 pointer-events-none mix-blend-overlay" />

              {/* Brand Header */}
              <div className="h-20 px-6 flex items-center gap-3 shrink-0 border-b border-white/5 relative z-10">
                <div className="w-10 h-10 bg-[#FF4D29]/10 rounded-xl flex items-center justify-center text-[#FF4D29] border border-[#FF4D29]/20 shadow-[0_0_15px_rgba(255,77,41,0.1)]">
                  <Sparkles size={20} />
                </div>
                <span className="font-bold text-lg tracking-tight text-white">ToraLearn</span>
              </div>

              {/* Project Info */}
              <div className="px-6 pb-6 pt-8 relative z-10">
                <div className="mb-4 flex items-center justify-between">
                  <h1 className="font-bold text-sm text-white truncate max-w-[180px] tracking-wide uppercase opacity-80" title={projectName}>{projectName}</h1>
                  <span className="text-[10px] font-mono text-[#FF4D29] bg-[#FF4D29]/10 px-2 py-1 rounded border border-[#FF4D29]/20">{progress}%</span>
                </div>
                <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden mb-8">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 1, delay: 0.5 }}
                    className="h-full bg-[#FF4D29] rounded-full shadow-[0_0_10px_rgba(255,77,41,0.5)]"
                  />
                </div>

                <Link
                  href={`/project/${projectId}?view=map`}
                  className="flex items-center gap-3 text-xs font-medium text-white/40 hover:text-white transition-all bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/10 rounded-xl p-3 group"
                >
                  <Layout size={16} className="text-white/40 group-hover:text-[#FF4D29] transition-colors" />
                  <span>Curriculum Map</span>
                </Link>
              </div>

              {/* Navigation Tree */}
              <div className="flex-1 overflow-y-auto px-4 pb-4 space-y-1 no-scrollbar relative z-10">
                {sidebarContent}
              </div>

              {/* Footer */}
              <div className="p-4 border-t border-white/5 bg-[#0A0A0A] relative z-10">
                <Link href="/" className="flex items-center gap-2 text-xs font-medium text-white/40 hover:text-white transition-colors px-3 py-2 rounded-lg hover:bg-white/5">
                  <ChevronRight className="rotate-180 w-3 h-3" />
                  Back to Dashboard
                </Link>
              </div>
            </motion.aside>
          )}
        </AnimatePresence>

        {/* --- CENTER STAGE (Content) --- */}
        <main className="flex-1 flex flex-col min-w-0 relative h-full bg-[#050505]">
          {/* Floating Header */}
          <header className="h-16 px-6 flex items-center justify-between shrink-0 z-20 bg-[#050505]/80 backdrop-blur-md sticky top-0 border-b border-white/5">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                className="p-2 -ml-2 hover:bg-white/5 rounded-lg transition-colors text-gray-400 hover:text-white hidden xl:block"
                title="Toggle Sidebar"
              >
                {isSidebarOpen ? <SidebarClose size={18} /> : <SidebarOpen size={18} />}
              </button>

              <button
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                className="p-2 -ml-2 hover:bg-white/5 rounded-lg transition-colors text-gray-400 hover:text-white xl:hidden"
              >
                <Menu size={18} />
              </button>
            </div>

            <div className="flex items-center gap-3">
              {/* <ThemeToggle /> Removed theme toggle to enforce dark mode */}
              <button
                onClick={() => setIsChatOpen(!isChatOpen)}
                className={`
                  px-3 py-2 rounded-lg transition-all flex items-center gap-2 text-xs font-medium border
                  ${isChatOpen
                    ? 'bg-[#FF4D29] text-white border-[#FF4D29] shadow-lg shadow-[#FF4D29]/20'
                    : 'bg-[#111] text-gray-400 border-white/10 hover:border-[#FF4D29]/50 hover:text-white'
                  }
                `}
                title="Toggle AI Tutor"
              >
                <Sparkles size={14} />
                <span className="hidden sm:inline">AI Tutor</span>
              </button>
            </div>
          </header>

          {/* Main Content Scroll Area */}
          <div className="flex-1 flex overflow-hidden relative">
            <div
              ref={scrollContainerRef}
              onScroll={handleScroll}
              className="flex-1 relative overflow-y-auto no-scrollbar pb-24"
            >
              <div className="w-full h-full">
                {children}
              </div>
            </div>

            {/* Floating Bottom Navigation */}
            <AnimatePresence>
              {isNavVisible && (
                <motion.div
                  initial={{ y: 100, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: 100, opacity: 0 }}
                  transition={{ type: "spring", damping: 20, stiffness: 300 }}
                  className="absolute bottom-8 left-8 z-[100]"
                  onMouseEnter={() => {
                    setIsNavVisible(true);
                    if (hideTimer.current) clearTimeout(hideTimer.current);
                  }}
                  onMouseLeave={showNavWithTimeout}
                >
                  <div className="flex items-center gap-2 p-2 bg-[#111]/90 backdrop-blur-md border border-white/10 shadow-2xl rounded-2xl ring-1 ring-white/5">
                    {[
                      { name: "Lesson", view: "lesson", icon: BookOpen, show: true },
                      { name: "Code", view: "code", icon: Code2, show: true },
                      { name: "Quiz", view: "quiz", icon: Zap, show: hasQuiz || currentLessonType === 'quiz' }
                    ]
                      .filter(tab => tab.show)
                      .map(tab => {
                        const isActive = activeView === tab.view;
                        return (
                          <button
                            key={tab.view}
                            onClick={() => handleTabClick(tab.view)}
                            className={`
                            group flex items-center justify-center gap-0 hover:gap-2 px-3 h-10 rounded-xl transition-all duration-300 ease-out overflow-hidden
                            ${isActive
                                ? "bg-[#FF4D29] text-white shadow-lg shadow-[#FF4D29]/20 w-auto"
                                : "text-gray-400 hover:text-white hover:bg-white/5 w-10 hover:w-auto"
                              }
                          `}
                            title={tab.name}
                          >
                            <tab.icon size={18} className={`shrink-0 ${isActive ? "text-white" : "text-gray-400 group-hover:text-white"}`} />
                            <span className={`whitespace-nowrap text-sm font-medium ${isActive ? "inline-block" : "hidden group-hover:inline-block"}`}>
                              {tab.name}
                            </span>
                          </button>
                        );
                      })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </main>

        {/* --- RIGHT SIDEBAR (Chat) --- */}
        <AnimatePresence mode="wait">
          {isChatOpen && (
            <motion.aside
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: chatWidth, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={isResizing ? { duration: 0 } : { duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="bg-[#0A0A0A] border-l border-white/5 flex flex-col shrink-0 hidden xl:flex shadow-[-4px_0_24px_rgba(0,0,0,0.2)] z-30 relative"
              style={{ width: chatWidth }}
            >
              {/* Resize Handle */}
              <div
                onMouseDown={startResizing}
                className="absolute left-0 top-0 bottom-0 w-1 cursor-col-resize hover:bg-[#FF4D29]/50 active:bg-[#FF4D29] z-50 transition-colors group flex items-center justify-center -ml-[2px]"
              >
                <div className="h-8 w-0.5 rounded-full bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity" />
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
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 xl:hidden"
              onClick={() => setIsSidebarOpen(false)}
            >
              <motion.div
                initial={{ x: '-100%' }}
                animate={{ x: 0 }}
                exit={{ x: '-100%' }}
                transition={{ type: "spring", damping: 25, stiffness: 200 }}
                className="absolute left-0 top-0 bottom-0 w-[85%] max-w-[320px] bg-[#0A0A0A] shadow-2xl flex flex-col border-r border-white/10"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="h-16 px-6 border-b border-white/5 flex items-center justify-between shrink-0">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-[#FF4D29] rounded-lg flex items-center justify-center text-white">
                      <Sparkles size={16} />
                    </div>
                    <span className="font-bold text-lg text-white">ToraLearn</span>
                  </div>
                  <button onClick={() => setIsSidebarOpen(false)} className="p-2 text-gray-400 hover:text-white"><X size={20} /></button>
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
              className="fixed inset-x-0 bottom-0 h-[85%] bg-[#0A0A0A] rounded-t-3xl z-50 xl:hidden shadow-[0_-10px_40px_rgba(0,0,0,0.5)] flex flex-col overflow-hidden border-t border-white/10"
            >
              <div className="h-14 px-6 border-b border-white/5 flex items-center justify-between shrink-0 bg-[#0A0A0A]">
                <span className="font-semibold text-white">AI Tutor</span>
                <button onClick={() => setIsChatOpen(false)} className="p-2 bg-white/5 rounded-full text-gray-400 hover:text-white"><X size={18} /></button>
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
