'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createProject } from '../actions';
import { motion } from 'framer-motion';
import {
  Sparkles, Compass, Rocket, ArrowRight, Loader2,
  Zap, BookOpen, CheckCircle2,
  GraduationCap, Trophy, Hammer, Scale, Clock, Calendar, Timer, Target
} from 'lucide-react';
import clsx from 'clsx';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

const suggestions = [
  "Master Rust for Systems Programming",
  "Build a Full-Stack App with Next.js 14",
  "Learn Python for Data Science",
  "Understand Quantum Computing Basics"
];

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

  const SelectionSection = ({ title, children }: { title: string, children: React.ReactNode }) => (
    <div className="space-y-4">
      <label className="block text-sm font-bold text-slate-700 uppercase tracking-wide ml-1">
        {title}
      </label>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {children}
      </div>
    </div>
  );

  const SelectionCard = ({
    selected,
    onClick,
    icon: Icon,
    title,
    description
  }: {
    selected: boolean;
    onClick: () => void;
    icon: any;
    title: string;
    description: string;
  }) => (
    <button
      type="button"
      onClick={onClick}
      className={clsx(
        "relative p-4 rounded-xl border-2 text-left transition-all duration-200 flex flex-col gap-3 group h-full",
        selected
          ? "bg-indigo-50/50 border-indigo-600 shadow-md shadow-indigo-500/10"
          : "bg-white border-slate-100 hover:border-indigo-200 hover:bg-slate-50"
      )}
    >
      <div className={clsx(
        "w-10 h-10 rounded-lg flex items-center justify-center shrink-0 transition-colors",
        selected ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-400 group-hover:bg-indigo-100 group-hover:text-indigo-600"
      )}>
        <Icon size={20} />
      </div>
      <div>
        <h3 className={clsx("font-bold mb-1 text-sm", selected ? "text-indigo-900" : "text-slate-900")}>{title}</h3>
        <p className="text-[11px] text-slate-500 leading-relaxed">{description}</p>
      </div>
      {selected && (
        <div className="absolute top-3 right-3 text-indigo-600">
          <CheckCircle2 size={16} />
        </div>
      )}
    </button>
  );

  return (
    <div className="min-h-screen bg-[#F5F5F7] text-slate-900 font-sans selection:bg-indigo-100 selection:text-indigo-900 flex flex-col">
      <Navbar />

      <main className="flex-1 flex flex-col items-center justify-center px-6 pb-20 pt-10">
        <div className="w-full max-w-4xl">

          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center mb-12"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-600 text-xs font-bold uppercase tracking-widest mb-6">
              <Compass size={14} />
              <span>Pathfinder 2.0</span>
            </div>
            <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 tracking-tight mb-4 leading-tight">
              Design your <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-violet-600">Perfect Curriculum</span>
            </h1>
            <p className="text-lg text-slate-500 max-w-lg mx-auto leading-relaxed">
              Tell us your goal, and customize every aspect of your learning journey.
            </p>
          </motion.div>

          <motion.form
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            onSubmit={handleSubmit}
            className="space-y-10"
          >

            {/* Input Section */}
            <div className="space-y-4">
              <label htmlFor="northStar" className="block text-sm font-bold text-slate-700 uppercase tracking-wide ml-1">
                What do you want to learn?
              </label>
              <div className="relative group">
                <div className="absolute -inset-0.5 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl opacity-20 group-hover:opacity-40 transition duration-500 blur"></div>
                <textarea
                  id="northStar"
                  className="relative w-full p-6 text-lg bg-white border-0 ring-1 ring-slate-200 rounded-xl shadow-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all placeholder:text-slate-300 resize-none"
                  placeholder="e.g., I want to build a decentralized voting app on Solana..."
                  rows={2}
                  value={northStar}
                  onChange={(e) => setNorthStar(e.target.value)}
                  disabled={isGenerating}
                  autoFocus
                />
              </div>
              {/* Suggestions */}
              <div className="flex flex-wrap gap-2">
                {suggestions.map((s, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setNorthStar(s)}
                    className="px-3 py-1.5 bg-white border border-slate-200 rounded-full text-xs font-medium text-slate-500 hover:border-indigo-300 hover:text-indigo-600 hover:bg-indigo-50 transition-all"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Experience Level */}
              <div className="lg:col-span-3">
                <SelectionSection title="Experience Level">
                  <SelectionCard
                    selected={experience === 'beginner'}
                    onClick={() => setExperience('beginner')}
                    icon={Zap}
                    title="Beginner"
                    description="New to this topic. Focus on core concepts and fundamentals."
                  />
                  <SelectionCard
                    selected={experience === 'intermediate'}
                    onClick={() => setExperience('intermediate')}
                    icon={Target}
                    title="Intermediate"
                    description="Have some knowledge. Focus on practical application and best practices."
                  />
                  <SelectionCard
                    selected={experience === 'advanced'}
                    onClick={() => setExperience('advanced')}
                    icon={Trophy}
                    title="Advanced"
                    description="Expert looking to master complex topics and optimizations."
                  />
                </SelectionSection>
              </div>

              {/* Learning Style */}
              <div className="lg:col-span-3">
                <SelectionSection title="Learning Style">
                  <SelectionCard
                    selected={learningStyle === 'project'}
                    onClick={() => setLearningStyle('project')}
                    icon={Hammer}
                    title="Project-Based"
                    description="Learn by building. Heavy on code, light on theory."
                  />
                  <SelectionCard
                    selected={learningStyle === 'academic'}
                    onClick={() => setLearningStyle('academic')}
                    icon={GraduationCap}
                    title="Academic"
                    description="Deep dive into theory, algorithms, and underlying concepts."
                  />
                  <SelectionCard
                    selected={learningStyle === 'balanced'}
                    onClick={() => setLearningStyle('balanced')}
                    icon={Scale}
                    title="Balanced"
                    description="A healthy mix of theory and practical exercises."
                  />
                </SelectionSection>
              </div>

              {/* Time Commitment */}
              <div className="lg:col-span-3">
                <SelectionSection title="Time Commitment">
                  <SelectionCard
                    selected={timeCommitment === 'quick'}
                    onClick={() => setTimeCommitment('quick')}
                    icon={Timer}
                    title="Crash Course"
                    description="Fast-paced, 1-2 modules. Get the basics in a weekend."
                  />
                  <SelectionCard
                    selected={timeCommitment === 'standard'}
                    onClick={() => setTimeCommitment('standard')}
                    icon={Calendar}
                    title="Standard Path"
                    description="Comprehensive, 3-5 modules. A solid deep dive."
                  />
                  <SelectionCard
                    selected={timeCommitment === 'extensive'}
                    onClick={() => setTimeCommitment('extensive')}
                    icon={Clock}
                    title="Masterclass"
                    description="Extensive, 8-10 modules. Complete mastery."
                  />
                  <SelectionCard
                    selected={timeCommitment === 'semester'}
                    onClick={() => setTimeCommitment('semester')}
                    icon={BookOpen}
                    title="Semester"
                    description="3-6 Months. Deep dive, real-world examples, normal pace."
                  />
                </SelectionSection>
              </div>
            </div>

            {/* Submit Button */}
            <div className="pt-8">
              <button
                type="submit"
                disabled={isGenerating || !northStar.trim()}
                className="w-full relative group overflow-hidden rounded-xl bg-slate-900 p-5 text-white shadow-xl transition-all hover:bg-slate-800 disabled:opacity-70 disabled:cursor-not-allowed active:scale-[0.99]"
              >
                <div className="relative z-10 flex items-center justify-center gap-3 font-bold text-xl">
                  {isGenerating ? (
                    <>
                      <Loader2 className="animate-spin" />
                      <span>Architecting your path...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="group-hover:animate-pulse" />
                      <span>Generate Custom Curriculum</span>
                      <ArrowRight className="group-hover:translate-x-1 transition-transform" />
                    </>
                  )}
                </div>
                {/* Subtle gradient overlay on hover */}
                <div className="absolute inset-0 -z-0 bg-gradient-to-r from-indigo-600 to-violet-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              </button>
              <p className="text-center text-xs text-slate-400 mt-4">
                This may take up to 30 seconds. Our AI is crafting a unique path just for you.
              </p>
            </div>

          </motion.form>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default NewPathPage;
