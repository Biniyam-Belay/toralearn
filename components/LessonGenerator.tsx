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
    }, 800); // Add a new log every 800ms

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
        // Call the server action
        await generateLessonContent(projectId, moduleIndex, lessonIndex);

        if (mounted) {
          // Add success log
          setLogs(prev => [...prev, "Build successful. Launching module..."]);
          // Short delay to let user see success message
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
      <div className="flex flex-col items-center justify-center h-full bg-[#050505] text-[#FF4D29] p-8 font-mono">
        <div className="border border-[#FF4D29]/30 bg-[#FF4D29]/5 p-8 rounded-lg max-w-md w-full text-center space-y-4">
          <AlertCircle className="w-12 h-12 mx-auto mb-4" />
          <h3 className="text-xl font-bold uppercase tracking-widest">Compilation Failed</h3>
          <p className="text-sm opacity-80 border-t border-[#FF4D29]/20 pt-4 mt-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-6 px-6 py-2 bg-[#FF4D29] text-white hover:bg-[#FF4D29]/90 rounded transition-colors text-xs uppercase tracking-widest font-bold"
          >
            Retry_Build
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center h-full bg-[#050505] text-white p-6 font-mono relative overflow-hidden">

      {/* Background Grid */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.03]"
        style={{
          backgroundImage: 'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)',
          backgroundSize: '20px 20px'
        }}
      />

      <div className="w-full max-w-2xl relative z-10">

        {/* Header */}
        <div className="flex items-center gap-3 mb-8 text-[#FF4D29]">
          <Cpu className="animate-pulse" size={24} />
          <h2 className="text-xl md:text-2xl font-bold tracking-tight uppercase">
            Compiling Module
          </h2>
        </div>

        {/* Terminal Window */}
        <div className="bg-[#0A0A0A] border border-white/10 rounded-lg overflow-hidden shadow-2xl shadow-black/50">

          {/* Terminal Title Bar */}
          <div className="bg-[#111] border-b border-white/5 px-4 py-2 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Terminal size={14} className="text-white/40" />
              <span className="text-xs text-white/40 uppercase tracking-wider">build_log.txt</span>
            </div>
            <div className="flex gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full bg-white/10" />
              <div className="w-2.5 h-2.5 rounded-full bg-white/10" />
              <div className="w-2.5 h-2.5 rounded-full bg-white/10" />
            </div>
          </div>

          {/* Terminal Content */}
          <div
            ref={logContainerRef}
            className="h-64 overflow-y-auto p-6 font-mono text-sm space-y-2 scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent"
          >
            <div className="text-white/30 mb-4">
              &gt; Target: <span className="text-white/60">"{title}"</span>
            </div>

            <AnimatePresence mode='popLayout'>
              {logs.map((log, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="flex items-start gap-2"
                >
                  <ChevronRight size={14} className="mt-1 text-[#FF4D29] shrink-0" />
                  <span className={i === logs.length - 1 ? "text-white" : "text-white/50"}>
                    {log}
                  </span>
                </motion.div>
              ))}
            </AnimatePresence>

            {/* Blinking Cursor */}
            <motion.div
              animate={{ opacity: [0, 1, 0] }}
              transition={{ repeat: Infinity, duration: 0.8 }}
              className="w-2 h-4 bg-[#FF4D29] mt-2"
            />
          </div>

          {/* Progress Bar */}
          <div className="h-1 bg-[#111] w-full">
            <motion.div
              className="h-full bg-[#FF4D29]"
              initial={{ width: "0%" }}
              animate={{ width: "100%" }}
              transition={{ duration: 8, ease: "linear" }}
            />
          </div>
        </div>

        {/* System Hint */}
        <div className="mt-8 flex items-start gap-3 text-xs md:text-sm text-white/40 bg-white/5 p-4 rounded border border-white/5">
          <span className="text-[#FF4D29] font-bold uppercase tracking-wider shrink-0">[SYSTEM_HINT]</span>
          <span className="italic">{currentHint}</span>
        </div>

      </div>
    </div>
  );
};

export default LessonGenerator;