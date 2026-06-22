'use client';

import React, { useEffect, useState, useRef } from 'react';
import { generateLessonContent } from '@/app/actions';
import { useRouter } from 'next/navigation';
import { Terminal, Cpu, ChevronRight, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface LessonGeneratorProps {
  projectId: string;
  moduleIndex: number;
  lessonIndex: number;
  title: string;
}

const LOG_MESSAGES = [
  "Initializing build environment...",
  "Resolving dependencies...",
  "Analyzing curriculum context...",
  "Synthesizing educational assets...",
  "Compiling code examples...",
  "Verifying structural integrity...",
  "Optimizing for retention...",
  "Finalizing module output..."
];

const SYSTEM_HINTS = [
  "Did you know? Typing code out manually increases retention by 40%.",
  "Pro Tip: Use the 'Split View' to code alongside the lesson.",
  "System: Spaced repetition algorithms are active for this module.",
  "Hint: Check the 'Resources' tab for extra reading materials.",
  "Optimization: Focus on understanding the 'Why', not just the 'How'."
];

const LessonGenerator: React.FC<LessonGeneratorProps> = ({ projectId, moduleIndex, lessonIndex, title }) => {
  const [error, setError] = useState<string | null>(null);
  const [logs, setLogs] = useState<string[]>([]);
  const [currentHint, setCurrentHint] = useState(SYSTEM_HINTS[0]);
  const router = useRouter();
  const logContainerRef = useRef<HTMLDivElement>(null);

  // Randomize hint on mount
  useEffect(() => {
    setCurrentHint(SYSTEM_HINTS[Math.floor(Math.random() * SYSTEM_HINTS.length)]);
  }, []);

  // Log simulation effect
  useEffect(() => {
    let currentIndex = 0;
    const interval = setInterval(() => {
      if (currentIndex < LOG_MESSAGES.length) {
        setLogs(prev => [...prev, LOG_MESSAGES[currentIndex]]);
        currentIndex++;
      }
    }, 800);

    return () => clearInterval(interval);
  }, []);

  // Auto-scroll logs
  useEffect(() => {
    if (logContainerRef.current) {
      logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
    }
  }, [logs]);

  // Actual Generation Logic
  useEffect(() => {
    let mounted = true;

    const generate = async () => {
      try {
        await generateLessonContent(projectId, moduleIndex, lessonIndex);

        if (mounted) {
          setLogs(prev => [...prev, "Build successful. Launching module..."]);
          setTimeout(() => {
            router.refresh();
          }, 800);
        }
      } catch (err: any) {
        if (mounted) {
          setError(err.message || "Failed to generate lesson.");
          setLogs(prev => [...prev, `ERROR: ${err.message || "Build failed."}`]);
        }
      }
    };

    generate();

    return () => { mounted = false; };
  }, [projectId, moduleIndex, lessonIndex, router]);

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-full bg-[var(--background)] text-rose-600 p-8 font-mono">
        <div className="border border-rose-200 bg-rose-50 p-8 rounded-[1.5rem] max-w-md w-full text-center space-y-4">
          <AlertCircle className="w-12 h-12 mx-auto mb-4" />
          <h3 className="text-xl font-bold uppercase tracking-widest text-rose-700">Compilation Failed</h3>
          <p className="text-[13px] font-bold border-t border-rose-200 pt-4 mt-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-6 w-full py-4 bg-rose-600 text-white hover:bg-rose-700 rounded-xl transition-colors text-[11px] uppercase tracking-widest font-bold"
          >
            Retry_Build
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center h-full bg-[var(--background)] text-[#111] p-6 font-mono relative overflow-hidden">

      {/* Background Grid */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.03]"
        style={{
          backgroundImage: 'linear-gradient(#111 1px, transparent 1px), linear-gradient(90deg, #111 1px, transparent 1px)',
          backgroundSize: '20px 20px'
        }}
      />

      <div className="w-full max-w-2xl relative z-10">

        {/* Header */}
        <div className="flex items-center gap-3 mb-8 text-[#111]">
          <Cpu className="animate-pulse" size={24} />
          <h2 className="text-xl md:text-2xl font-bold tracking-tight uppercase">
            Compiling Module
          </h2>
        </div>

        {/* Terminal Window */}
        <div className="bg-white border border-black/[0.04] rounded-[1.5rem] overflow-hidden shadow-2xl shadow-black/[0.02]">

          {/* Terminal Title Bar */}
          <div className="bg-black/[0.02] border-b border-black/[0.04] px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Terminal size={14} className="text-[#111]/40" />
              <span className="text-[10px] text-[#111]/40 uppercase tracking-widest font-bold">build_log.txt</span>
            </div>
            <div className="flex gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full bg-black/10" />
              <div className="w-2.5 h-2.5 rounded-full bg-black/10" />
              <div className="w-2.5 h-2.5 rounded-full bg-black/10" />
            </div>
          </div>

          {/* Terminal Content */}
          <div
            ref={logContainerRef}
            className="h-64 overflow-y-auto p-6 font-mono text-[13px] space-y-2 custom-scrollbar bg-[#111] text-white"
          >
            <div className="text-white/40 mb-4 font-bold">
              &gt; Target: <span className="text-[#CCFF00]">"{title}"</span>
            </div>

            <AnimatePresence mode='popLayout'>
              {logs.map((log, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="flex items-start gap-2"
                >
                  <ChevronRight size={14} className="mt-0.5 text-[#CCFF00] shrink-0" />
                  <span className={i === logs.length - 1 ? "text-white font-bold" : "text-white/60 font-medium"}>
                    {log}
                  </span>
                </motion.div>
              ))}
            </AnimatePresence>

            {/* Blinking Cursor */}
            <motion.div
              animate={{ opacity: [0, 1, 0] }}
              transition={{ repeat: Infinity, duration: 0.8 }}
              className="w-2 h-4 bg-[#CCFF00] mt-2"
            />
          </div>

          {/* Progress Bar */}
          <div className="h-1.5 bg-black/[0.04] w-full">
            <motion.div
              className="h-full bg-[#CCFF00]"
              initial={{ width: "0%" }}
              animate={{ width: "100%" }}
              transition={{ duration: 8, ease: "linear" }}
            />
          </div>
        </div>

        {/* System Hint */}
        <div className="mt-8 flex items-start gap-3 text-[11px] font-bold text-[#111]/50 bg-white p-4 rounded-xl border border-black/[0.04]">
          <span className="text-[#111] font-bold uppercase tracking-widest shrink-0 bg-[#CCFF00] px-2 py-0.5 rounded-sm">[SYSTEM_HINT]</span>
          <span className="mt-0.5">{currentHint}</span>
        </div>

      </div>
    </div>
  );
};

export default LessonGenerator;