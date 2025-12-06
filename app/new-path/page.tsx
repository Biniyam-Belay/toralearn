'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createProject } from '../actions';
import { motion } from 'framer-motion';
import {
  ArrowRight, Loader2,
  Zap, Check, Target, Trophy, Hammer, Scale, GraduationCap, Timer, Calendar, Clock
} from 'lucide-react';
import clsx from 'clsx';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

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

  React.useEffect(() => {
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

  const SelectionGroup = ({ title, children }: { title: string, children: React.ReactNode }) => (
    <div className="space-y-4">
      <label className="text-xs font-bold uppercase tracking-widest text-white/40">
        {title}
      </label>
      <div className="flex flex-wrap gap-2">
        {children}
      </div>
    </div>
  );

  const SelectionChip = ({
    selected,
    onClick,
    label,
    icon: Icon
  }: {
    selected: boolean;
    onClick: () => void;
    label: string;
    icon?: any;
  }) => (
    <button
      type="button"
      onClick={onClick}
      className={clsx(
        "px-4 py-2.5 rounded-full text-sm font-medium transition-all flex items-center gap-2 border",
        selected
          ? "bg-[#FF4D29] text-white border-[#FF4D29] shadow-lg shadow-[#FF4D29]/20"
          : "bg-[#111] text-white/60 border-white/10 hover:border-[#FF4D29]/30 hover:text-white"
      )}
    >
      {Icon && <Icon size={14} />}
      <span>{label}</span>
      {selected && <Check size={14} className="text-white/60" />}
    </button>
  );

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans selection:bg-[#FF4D29] selection:text-white flex flex-col relative overflow-hidden">
      {/* Background Decorations */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#FF4D29]/5 rounded-full blur-[120px]" />
        <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-[#FF4D29]/5 rounded-full blur-[150px]" />
      </div>

      <Navbar />

      <main className="flex-1 flex flex-col items-center justify-center px-6 py-32 relative z-10">
        <div className="w-full max-w-4xl">

          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mb-16 text-center"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-[#FF4D29]/10 border border-[#FF4D29]/20 rounded-full text-xs uppercase tracking-wider text-[#FF4D29] mb-8">
              <div className="w-2 h-2 bg-[#FF4D29] rounded-full animate-pulse" />
              AI-Powered Path Generation
            </div>
            <h1 className="text-5xl sm:text-7xl font-medium tracking-tighter text-white mb-6">
              Architect your <span className="text-[#FF4D29]">path</span>.
            </h1>
            <p className="text-xl text-white/60 font-light leading-relaxed max-w-2xl mx-auto">
              Tell us your goal. We'll generate a custom curriculum, interactive lessons, and spaced repetition cards—tailored to your experience and schedule.
            </p>
          </motion.div>

          <motion.form
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            onSubmit={handleSubmit}
            className="space-y-8"
          >

            {/* Input Section - Card */}
            <div className="bg-[#111] rounded-3xl p-8 md:p-10 border border-white/5 hover:border-[#FF4D29]/20 transition-all">
              <label htmlFor="northStar" className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-white/40 mb-6">
                <div className="w-6 h-6 rounded-full bg-[#FF4D29] text-white flex items-center justify-center text-xs font-bold">1</div>
                Your Goal
              </label>
              <textarea
                id="northStar"
                className="w-full p-0 text-3xl sm:text-4xl font-medium bg-transparent border-0 focus:ring-0 focus:outline-none placeholder:text-white/20 resize-none transition-colors min-h-[100px] leading-tight text-white"
                placeholder="I want to build a full-stack app..."
                value={northStar}
                onChange={(e) => setNorthStar(e.target.value)}
                disabled={isGenerating}
                autoFocus
              />
              {northStar && (
                <div className="mt-4 text-sm text-white/40 flex items-center gap-2">
                  <Check size={14} className="text-[#FF4D29]" />
                  Goal defined
                </div>
              )}
            </div>

            {/* Options - Card */}
            <div className="bg-[#111] rounded-3xl p-8 md:p-10 border border-white/5">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-white/40 mb-8">
                <div className="w-6 h-6 rounded-full bg-[#FF4D29] text-white flex items-center justify-center text-xs font-bold">2</div>
                Customize Your Path
              </div>

              <div className="grid grid-cols-1 gap-8">

                <SelectionGroup title="Experience Level">
                  <SelectionChip
                    selected={experience === 'beginner'}
                    onClick={() => setExperience('beginner')}
                    label="Beginner"
                    icon={Zap}
                  />
                  <SelectionChip
                    selected={experience === 'intermediate'}
                    onClick={() => setExperience('intermediate')}
                    label="Intermediate"
                    icon={Target}
                  />
                  <SelectionChip
                    selected={experience === 'advanced'}
                    onClick={() => setExperience('advanced')}
                    label="Advanced"
                    icon={Trophy}
                  />
                </SelectionGroup>

                <div className="h-px bg-white/5" />

                <SelectionGroup title="Learning Style">
                  <SelectionChip
                    selected={learningStyle === 'project'}
                    onClick={() => setLearningStyle('project')}
                    label="Project-Based"
                    icon={Hammer}
                  />
                  <SelectionChip
                    selected={learningStyle === 'academic'}
                    onClick={() => setLearningStyle('academic')}
                    label="Academic"
                    icon={GraduationCap}
                  />
                  <SelectionChip
                    selected={learningStyle === 'balanced'}
                    onClick={() => setLearningStyle('balanced')}
                    label="Balanced"
                    icon={Scale}
                  />
                </SelectionGroup>

                <div className="h-px bg-white/5" />

                <SelectionGroup title="Time Commitment">
                  <SelectionChip
                    selected={timeCommitment === 'quick'}
                    onClick={() => setTimeCommitment('quick')}
                    label="Crash Course"
                    icon={Timer}
                  />
                  <SelectionChip
                    selected={timeCommitment === 'standard'}
                    onClick={() => setTimeCommitment('standard')}
                    label="Standard"
                    icon={Calendar}
                  />
                  <SelectionChip
                    selected={timeCommitment === 'extensive'}
                    onClick={() => setTimeCommitment('extensive')}
                    label="Masterclass"
                    icon={Clock}
                  />
                  <SelectionChip
                    selected={timeCommitment === 'semester'}
                    onClick={() => setTimeCommitment('semester')}
                    label="Semester / Career"
                    icon={Target}
                  />
                </SelectionGroup>
              </div>
            </div>

            {/* Submit Section */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4">
              <div className="text-sm text-white/60 font-medium">
                {isGenerating ? (
                  <span className="flex items-center gap-2">
                    <Loader2 className="animate-spin" size={16} />
                    Generating your personalized curriculum...
                  </span>
                ) : (
                  northStar.trim() ? "All set! Ready to generate your path." : "Enter your goal to get started"
                )}
              </div>
              <button
                type="submit"
                disabled={isGenerating || !northStar.trim()}
                className="group relative inline-flex items-center gap-3 px-10 py-5 bg-[#FF4D29] text-white rounded-full font-bold text-lg hover:bg-[#FF4D29]/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all hover:scale-[1.02] shadow-2xl shadow-[#FF4D29]/30"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="animate-spin" size={20} />
                    <span>Generating...</span>
                  </>
                ) : (
                  <>
                    <span>Generate Path</span>
                    <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </button>
            </div>

          </motion.form>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default NewPathPage;
