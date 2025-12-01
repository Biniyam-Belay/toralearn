'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createProject } from '../actions';
import { motion } from 'framer-motion';
import {
  Sparkles, ArrowRight, Loader2,
  Zap, Check, Target, Trophy, Hammer, Scale, GraduationCap, Timer, Calendar, Clock, BookOpen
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
      <label className="text-sm font-medium text-muted-foreground uppercase tracking-widest">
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
        "px-4 py-2 rounded-full text-sm font-medium transition-all flex items-center gap-2 border",
        selected
          ? "bg-primary text-primary-foreground border-primary"
          : "bg-background text-muted-foreground border-border hover:border-ring"
      )}
    >
      {Icon && <Icon size={14} />}
      <span>{label}</span>
      {selected && <Check size={14} className="text-primary-foreground/60" />}
    </button>
  );

  return (
    <div className="min-h-screen bg-background text-foreground font-sans selection:bg-primary selection:text-primary-foreground flex flex-col">
      <Navbar />

      <main className="flex-1 flex flex-col items-center justify-center px-6 py-20">
        <div className="w-full max-w-3xl">

          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mb-12"
          >
            <h1 className="text-5xl sm:text-6xl font-medium tracking-tighter text-foreground mb-6">
              Architect your path.
            </h1>
            <p className="text-xl text-muted-foreground font-light leading-relaxed max-w-xl">
              Tell us your goal. We'll generate a custom curriculum, interactive lessons, and spaced repetition cards.
            </p>
          </motion.div>

          <motion.form
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            onSubmit={handleSubmit}
            className="space-y-12"
          >

            {/* Input Section */}
            <div className="space-y-4">
              <label htmlFor="northStar" className="text-sm font-medium text-muted-foreground uppercase tracking-widest">
                Your Goal
              </label>
              <textarea
                id="northStar"
                className="w-full p-0 text-3xl sm:text-4xl font-medium bg-transparent border-0 border-b border-border focus:border-primary focus:ring-0 focus:outline-none placeholder:text-muted-foreground/30 resize-none transition-colors min-h-[120px] leading-tight"
                placeholder="I want to build a..."
                value={northStar}
                onChange={(e) => setNorthStar(e.target.value)}
                disabled={isGenerating}
                autoFocus
              />
            </div>

            {/* Options Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10 border-t border-border pt-10">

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
              </SelectionGroup>
            </div>

            {/* Submit Button */}
            <div className="pt-8 flex items-center justify-between border-t border-border mt-12">
              <div className="text-sm text-muted-foreground font-medium">
                {isGenerating ? "Generating curriculum..." : "Ready to start?"}
              </div>
              <button
                type="submit"
                disabled={isGenerating || !northStar.trim()}
                className="group relative inline-flex items-center gap-3 px-8 py-4 bg-primary text-primary-foreground rounded-full font-bold text-lg hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                {isGenerating ? (
                  <Loader2 className="animate-spin" size={20} />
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
