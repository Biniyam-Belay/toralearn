'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { createProject } from '../actions';
import { motion } from 'framer-motion';
import {
  Terminal, Loader2, ChevronRight, Command, Hash,
  Cpu, Code2, Layers, Box, Play, Settings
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
  const [lineCount, setLineCount] = useState(1);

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

  // Update line numbers based on textarea content
  useEffect(() => {
    const lines = northStar.split('\n').length;
    setLineCount(Math.max(1, lines));
  }, [northStar]);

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

  const ConfigSection = ({ label, children }: { label: string, children: React.ReactNode }) => (
    <div className="space-y-3">
      <div className="flex items-center gap-2 text-[#FF4D29]/60 font-mono text-xs uppercase tracking-wider">
        <Hash size={12} />
        <span>{label}</span>
      </div>
      <div className="flex flex-wrap gap-3">
        {children}
      </div>
    </div>
  );

  const ConfigFlag = ({
    selected,
    onClick,
    label,
    value
  }: {
    selected: boolean;
    onClick: () => void;
    label: string;
    value: string;
  }) => (
    <button
      type="button"
      onClick={onClick}
      className={clsx(
        "group relative px-4 py-2 font-mono text-xs transition-all border",
        selected
          ? "bg-[#FF4D29]/10 border-[#FF4D29] text-[#FF4D29]"
          : "bg-black/40 border-white/10 text-white/40 hover:border-white/30 hover:text-white/80"
      )}
    >
      <div className="flex items-center gap-2">
        <span className={clsx("opacity-50", selected ? "text-[#FF4D29]" : "text-white/30")}>--{label}=</span>
        <span className="font-bold">{value}</span>
      </div>

      {/* Corner Accents */}
      {selected && (
        <>
          <div className="absolute top-0 left-0 w-1 h-1 bg-[#FF4D29]" />
          <div className="absolute bottom-0 right-0 w-1 h-1 bg-[#FF4D29]" />
        </>
      )}
    </button>
  );

  return (
    <div className="min-h-screen bg-[#050505] text-white font-mono selection:bg-[#FF4D29] selection:text-white flex flex-col relative">

      {/* Engineering Grid Background */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.03]"
        style={{
          backgroundImage: 'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)',
          backgroundSize: '40px 40px'
        }}
      />

      <Navbar />

      <main className="flex-1 flex flex-col items-center justify-center px-6 pt-32 pb-20 relative z-10">
        <div className="w-full max-w-5xl">

          {/* Terminal Header */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-12 border-b border-white/10 pb-6"
          >
            <div className="flex items-center gap-3 text-[#FF4D29] mb-4">
              <Terminal size={20} />
              <span className="text-sm font-bold tracking-widest uppercase">System.Initialize_Path()</span>
            </div>
            <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-white mb-4">
              <span className="text-white/20">~/</span>Generate_Curriculum
            </h1>
            <p className="text-white/40 max-w-2xl text-sm md:text-base">
              Initialize a new learning instance. Define your target parameters and the system will compile a custom roadmap.
            </p>
          </motion.div>

          <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8">

            {/* Left Column: Code Editor (Goal Input) */}
            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-center justify-between text-xs text-white/40 uppercase tracking-wider px-2">
                <span>Input_Buffer</span>
                <span>main.tsx</span>
              </div>

              <div className="relative group">
                {/* Editor Window */}
                <div className="absolute -inset-0.5 bg-gradient-to-r from-[#FF4D29]/20 to-purple-600/20 rounded-lg blur opacity-20 group-hover:opacity-40 transition duration-500" />
                <div className="relative bg-[#0A0A0A] border border-white/10 rounded-lg overflow-hidden min-h-[400px] flex">

                  {/* Line Numbers */}
                  <div className="w-12 bg-[#111] border-r border-white/5 py-4 flex flex-col items-end px-3 text-white/20 text-sm select-none font-mono">
                    {Array.from({ length: Math.max(10, lineCount + 5) }).map((_, i) => (
                      <div key={i} className="leading-6">{i + 1}</div>
                    ))}
                  </div>

                  {/* Text Area */}
                  <div className="flex-1 relative">
                    <textarea
                      value={northStar}
                      onChange={(e) => setNorthStar(e.target.value)}
                      placeholder="// Describe your learning goal here...&#10;// Example: Build a scalable microservices architecture with Rust and Kubernetes."
                      className="w-full h-full bg-transparent text-white p-4 font-mono text-sm md:text-base leading-6 focus:outline-none resize-none placeholder:text-white/20"
                      spellCheck={false}
                      autoFocus
                    />

                    {/* Blinking Cursor (Visual only, follows text roughly) */}
                    {!northStar && (
                      <div className="absolute top-4 left-4 w-2 h-5 bg-[#FF4D29] animate-pulse pointer-events-none opacity-50" />
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 text-xs text-white/30">
                <Command size={12} />
                <span>Press CMD+ENTER to compile</span>
              </div>
            </div>

            {/* Right Column: Configuration Panel */}
            <div className="lg:col-span-5 space-y-8">
              <div className="bg-[#0A0A0A] border border-white/10 rounded-lg p-6 space-y-8">
                <div className="flex items-center gap-2 text-white/40 border-b border-white/5 pb-4">
                  <Settings size={14} />
                  <span className="text-xs font-bold uppercase tracking-widest">Configuration_Flags</span>
                </div>

                <ConfigSection label="experience_level">
                  <ConfigFlag
                    selected={experience === 'beginner'}
                    onClick={() => setExperience('beginner')}
                    label="exp"
                    value="beginner"
                  />
                  <ConfigFlag
                    selected={experience === 'intermediate'}
                    onClick={() => setExperience('intermediate')}
                    label="exp"
                    value="intermediate"
                  />
                  <ConfigFlag
                    selected={experience === 'advanced'}
                    onClick={() => setExperience('advanced')}
                    label="exp"
                    value="advanced"
                  />
                </ConfigSection>

                <ConfigSection label="learning_style">
                  <ConfigFlag
                    selected={learningStyle === 'project'}
                    onClick={() => setLearningStyle('project')}
                    label="mode"
                    value="project_based"
                  />
                  <ConfigFlag
                    selected={learningStyle === 'academic'}
                    onClick={() => setLearningStyle('academic')}
                    label="mode"
                    value="academic"
                  />
                  <ConfigFlag
                    selected={learningStyle === 'balanced'}
                    onClick={() => setLearningStyle('balanced')}
                    label="mode"
                    value="hybrid"
                  />
                </ConfigSection>

                <ConfigSection label="time_allocation">
                  <ConfigFlag
                    selected={timeCommitment === 'quick'}
                    onClick={() => setTimeCommitment('quick')}
                    label="time"
                    value="crash_course"
                  />
                  <ConfigFlag
                    selected={timeCommitment === 'standard'}
                    onClick={() => setTimeCommitment('standard')}
                    label="time"
                    value="standard"
                  />
                  <ConfigFlag
                    selected={timeCommitment === 'extensive'}
                    onClick={() => setTimeCommitment('extensive')}
                    label="time"
                    value="masterclass"
                  />
                  <ConfigFlag
                    selected={timeCommitment === 'semester'}
                    onClick={() => setTimeCommitment('semester')}
                    label="time"
                    value="career_track"
                  />
                </ConfigSection>
              </div>

              {/* Execute Button */}
              <button
                type="submit"
                disabled={isGenerating || !northStar.trim()}
                className={clsx(
                  "w-full group relative overflow-hidden rounded-lg p-4 transition-all",
                  isGenerating || !northStar.trim()
                    ? "bg-[#111] cursor-not-allowed opacity-50"
                    : "bg-[#FF4D29] hover:bg-[#FF4D29]/90 shadow-lg shadow-[#FF4D29]/20"
                )}
              >
                <div className="relative z-10 flex items-center justify-center gap-3 font-mono font-bold text-white uppercase tracking-widest">
                  {isGenerating ? (
                    <>
                      <Loader2 size={18} className="animate-spin" />
                      <span>Compiling_Path...</span>
                    </>
                  ) : (
                    <>
                      <Play size={18} className="fill-current" />
                      <span>Execute_Generation</span>
                    </>
                  )}
                </div>

                {/* Scanline Effect */}
                {!isGenerating && northStar.trim() && (
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
                )}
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
