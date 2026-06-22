'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { createProject } from '../actions';
import { motion } from 'framer-motion';
import {
  Target, Loader2, Command, Sparkles,
  Zap, Clock, BookOpen, ChevronRight
} from 'lucide-react';
import clsx from 'clsx';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

// Types
type ExperienceLevel = 'beginner' | 'intermediate' | 'advanced';
type LearningStyle = 'project' | 'academic' | 'balanced';
type TimeCommitment = 'quick' | 'standard' | 'extensive' | 'semester';

const NewPathPage: React.FC = () => {
  const [northStar, setNorthStar] = useState('');
  const [experience, setExperience] = useState<ExperienceLevel>('beginner');
  const [learningStyle, setLearningStyle] = useState<LearningStyle>('project');
  const [timeCommitment, setTimeCommitment] = useState<TimeCommitment>('standard');
  const [isGenerating, setIsGenerating] = useState(false);

  const router = useRouter();

  // Auth Check
  useEffect(() => {
    const checkAccess = async () => {
      const { getUserRole } = await import('@/app/actions/auth');
      const role = await getUserRole();
      if (role !== 'admin') {
        router.push('/dashboard');
      }
    };
    checkAccess();
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!northStar.trim()) return;

    setIsGenerating(true);
    try {
      const projectId = await createProject(northStar, { experience, learningStyle, timeCommitment });
      router.push(`/project/${projectId}`);
    } catch (error) {
      console.error("Failed to create project:", error);
      setIsGenerating(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      handleSubmit(e as any);
    }
  };

  const ConfigSection = ({ label, icon: Icon, children }: { label: string, icon: any, children: React.ReactNode }) => (
    <div className="space-y-4">
      <div className="flex items-center gap-2 text-[#111]/40 font-bold text-[11px] uppercase tracking-[0.2em]">
        <Icon size={14} />
        <span>{label}</span>
      </div>
      <div className="flex flex-wrap gap-2">
        {children}
      </div>
    </div>
  );

  const ConfigFlag = ({
    selected,
    onClick,
    value
  }: {
    selected: boolean;
    onClick: () => void;
    value: string;
  }) => (
    <button
      type="button"
      onClick={onClick}
      className={clsx(
        "px-6 py-3 font-sans text-[13px] font-bold transition-all rounded-full border",
        selected
          ? "bg-[#111] border-[#111] text-white shadow-lg shadow-black/10 scale-105"
          : "bg-white border-black/[0.06] text-[#111]/60 hover:border-black/[0.15] hover:text-[#111] hover:bg-black/[0.02]"
      )}
    >
      {value}
    </button>
  );

  return (
    <div className="min-h-screen bg-[var(--background)] text-[#111] font-sans selection:bg-[#CCFF00]/40 selection:text-[#111] flex flex-col relative">

      {/* Subtle Background Pattern */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.03] z-0" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, black 1px, transparent 0)', backgroundSize: '32px 32px' }}></div>

      <Navbar />

      <main className="flex-1 flex flex-col items-center justify-center px-6 pt-32 pb-20 relative z-10">
        <div className="w-full max-w-[1200px]">

          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-16 text-center max-w-3xl mx-auto"
          >
            <div className="flex items-center justify-center gap-3 text-[#111] mb-6">
              <div className="w-10 h-10 rounded-full bg-[#111] flex items-center justify-center text-[#CCFF00] shadow-xl shadow-black/10">
                <Target size={18} />
              </div>
            </div>
            <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-[#111] mb-6 leading-[1.05]">
              Design Your Curriculum
            </h1>
            <p className="text-[#111]/60 font-medium text-[16px] md:text-[18px] leading-relaxed max-w-2xl mx-auto">
              Define your ultimate learning objective. Our AI architect will compile a highly-optimized, step-by-step roadmap to mastery.
            </p>
          </motion.div>

          <form onSubmit={handleSubmit} className="max-w-4xl mx-auto space-y-8">

            {/* Input Area */}
            <div className="relative group">
              <div className="relative bg-white border border-black/[0.04] rounded-[2.5rem] overflow-hidden min-h-[280px] flex flex-col shadow-2xl shadow-black/[0.02] transition-all hover:shadow-black/5 p-8 md:p-12">
                <div className="flex items-center justify-between mb-6">
                  <div className="text-[11px] font-bold text-[#111]/40 uppercase tracking-[0.2em] flex items-center gap-2">
                    <Sparkles size={14} className="text-[#CCFF00]" />
                    Core Objective
                  </div>
                </div>
                
                <textarea
                  value={northStar}
                  onChange={(e) => setNorthStar(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="I want to master..."
                  className="w-full flex-1 bg-transparent text-[#111] font-bold font-sans text-3xl md:text-5xl leading-[1.2] tracking-tight focus:outline-none resize-none placeholder:text-[#111]/10"
                  spellCheck={false}
                  autoFocus
                />

                <div className="flex justify-end mt-8">
                  <div className="flex items-center gap-2 text-[10px] font-bold text-[#111]/30 uppercase tracking-widest bg-black/[0.02] px-3 py-1.5 rounded-full">
                    <Command size={12} /> <span>+ Enter</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Configuration Panel */}
            <div className="bg-white border border-black/[0.04] rounded-[2.5rem] p-8 md:p-12 shadow-xl shadow-black/[0.02] grid grid-cols-1 md:grid-cols-3 gap-12">
              <ConfigSection label="Experience" icon={Zap}>
                <ConfigFlag selected={experience === 'beginner'} onClick={() => setExperience('beginner')} value="Beginner" />
                <ConfigFlag selected={experience === 'intermediate'} onClick={() => setExperience('intermediate')} value="Intermediate" />
                <ConfigFlag selected={experience === 'advanced'} onClick={() => setExperience('advanced')} value="Advanced" />
              </ConfigSection>

              <ConfigSection label="Methodology" icon={BookOpen}>
                <ConfigFlag selected={learningStyle === 'project'} onClick={() => setLearningStyle('project')} value="Project-Based" />
                <ConfigFlag selected={learningStyle === 'academic'} onClick={() => setLearningStyle('academic')} value="Academic" />
                <ConfigFlag selected={learningStyle === 'balanced'} onClick={() => setLearningStyle('balanced')} value="Balanced" />
              </ConfigSection>

              <ConfigSection label="Commitment" icon={Clock}>
                <ConfigFlag selected={timeCommitment === 'quick'} onClick={() => setTimeCommitment('quick')} value="Crash Course" />
                <ConfigFlag selected={timeCommitment === 'standard'} onClick={() => setTimeCommitment('standard')} value="Standard" />
                <ConfigFlag selected={timeCommitment === 'extensive'} onClick={() => setTimeCommitment('extensive')} value="Deep Dive" />
              </ConfigSection>
            </div>

            {/* Execute Button */}
            <div className="flex justify-center pt-8">
              <button
                type="submit"
                disabled={isGenerating || !northStar.trim()}
                className={clsx(
                  "group relative overflow-hidden rounded-full px-12 py-6 transition-all duration-300",
                  isGenerating || !northStar.trim()
                    ? "bg-black/[0.04] cursor-not-allowed border border-black/[0.04]"
                    : "bg-[#111] hover:bg-black hover:scale-[1.02] active:scale-95 shadow-2xl shadow-black/10"
                )}
              >
                <div className={clsx("relative z-10 flex items-center justify-center gap-3 text-[15px] font-bold uppercase tracking-[0.15em]", isGenerating || !northStar.trim() ? "text-[#111]/40" : "text-white")}>
                  {isGenerating ? (
                    <>
                      <Loader2 size={20} className="animate-spin text-[#CCFF00]" />
                      <span>Compiling Architecture...</span>
                    </>
                  ) : (
                    <>
                      <span>Generate Blueprint</span>
                      <ChevronRight size={20} className={isGenerating || !northStar.trim() ? "" : "text-[#CCFF00] group-hover:translate-x-1 transition-transform"} />
                    </>
                  )}
                </div>
              </button>
            </div>

          </form>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default NewPathPage;
