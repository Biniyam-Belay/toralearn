"use client";

import React, { useState, useEffect } from 'react';
import { Check, X, AlertCircle, HelpCircle, CheckCircle, ArrowRight } from 'lucide-react';
import clsx from 'clsx';
import { motion, AnimatePresence } from 'framer-motion';

import { Markdown } from '@/components/Markdown';

interface QuizProps {
  question: string;
  options: string[];
  answer: string;
  explanation?: string;
  onAnswer?: (isCorrect: boolean) => void;
  index?: number;
}

const Quiz: React.FC<QuizProps> = ({ question, options, answer, explanation, onAnswer, index = 0 }) => {
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = () => {
    if (selectedOption) {
      setIsSubmitted(true);
      if (onAnswer) {
        onAnswer(selectedOption === answer);
      }
    }
  };

  const isCorrect = selectedOption === answer;

  // Keyboard Navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isSubmitted) return;

      const key = e.key.toLowerCase();
      // Map numbers 1-9 and letters a-z to indices
      const idx = /^[1-9]$/.test(key)
        ? parseInt(key) - 1
        : key.charCodeAt(0) - 97;

      if (idx >= 0 && idx < options.length) {
        setSelectedOption(options[idx]);
      }

      if (key === 'enter' && selectedOption) {
        handleSubmit();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedOption, isSubmitted, options]);

  return (
    <div className="w-full min-h-full flex flex-col justify-center max-w-4xl mx-auto px-6 sm:px-8 py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-16"
      >
        {/* Question - Editorial Style */}
        <div className="space-y-8">
          <div className="flex items-center gap-3 text-slate-400 font-mono text-xs tracking-widest uppercase">
            <span>Question</span>
            <span className="w-12 h-px bg-slate-200" />
            <span>{String(index + 1).padStart(2, '0')}</span>
          </div>
          <div className="prose prose-2xl prose-slate max-w-none prose-headings:font-black prose-headings:text-black prose-headings:tracking-tight prose-headings:leading-tight prose-p:text-slate-800 prose-p:font-medium prose-code:text-black prose-code:bg-transparent prose-code:px-0 prose-code:py-0 prose-code:before:content-none prose-code:after:content-none bg-transparent">
            <Markdown content={question} variant="minimal" />
          </div>
        </div>

        {/* Options - Minimal Interactive Rows */}
        <div className="space-y-3">
          {options.map((option, index) => {
            const isSelected = selectedOption === option;
            const isThisCorrect = option === answer;
            const showSuccess = isSubmitted && isThisCorrect;
            const showError = isSubmitted && isSelected && !isThisCorrect;
            const isDimmed = isSubmitted && !showSuccess && !showError;

            return (
              <motion.button
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                onClick={() => !isSubmitted && setSelectedOption(option)}
                disabled={isSubmitted}
                className={clsx(
                  "group w-full text-left p-4 sm:p-5 transition-all duration-200 flex items-center justify-between relative overflow-hidden",
                  // Base styles
                  "border-l-2",
                  // Default state
                  !isSubmitted && !isSelected && "border-slate-200 hover:border-black bg-transparent hover:bg-slate-50/50",
                  // Selected state
                  !isSubmitted && isSelected && "border-black bg-black text-white",
                  // Success state
                  showSuccess && "border-emerald-500 bg-emerald-50 text-emerald-900",
                  // Error state
                  showError && "border-rose-500 bg-rose-50 text-rose-900",
                  // Dimmed state
                  isDimmed && "border-transparent opacity-30 grayscale"
                )}
              >
                <div className="flex items-center gap-6 relative z-10 w-full">
                  <span className={clsx(
                    "font-mono text-xs tracking-widest transition-colors duration-300",
                    !isSubmitted && isSelected ? "text-slate-400" : "text-slate-300 group-hover:text-black",
                    showSuccess && "text-emerald-600",
                    showError && "text-rose-600"
                  )}>
                    {String(index + 1).padStart(2, '0')}
                  </span>

                  <span className={clsx(
                    "text-lg font-medium tracking-tight flex-1",
                    !isSubmitted && isSelected ? "text-white" : "text-slate-900"
                  )}>
                    {option}
                  </span>

                  {/* Status Icons */}
                  <div className="w-6 flex justify-end">
                    {showSuccess && <Check className="w-5 h-5 text-emerald-600" />}
                    {showError && <X className="w-5 h-5 text-rose-600" />}
                    {!isSubmitted && isSelected && <ArrowRight className="w-5 h-5 text-white" />}
                    {!isSubmitted && !isSelected && <ArrowRight className="w-5 h-5 text-black opacity-0 group-hover:opacity-100 transition-opacity -translate-x-4 group-hover:translate-x-0 duration-200" />}
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>

        {/* Footer / Feedback */}
        <div className="border-t border-slate-100 pt-8">
          <div className="flex items-center justify-between min-h-[80px]">
            <div className="flex items-center gap-4">
              <AnimatePresence mode="wait">
                {isSubmitted ? (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={clsx("text-lg font-bold flex items-center gap-3", isCorrect ? "text-emerald-600" : "text-rose-600")}
                  >
                    {isCorrect ? "Correct Answer" : "Incorrect"}
                  </motion.div>
                ) : (
                  <div className="flex items-center gap-2 text-slate-400 text-sm font-medium">
                    <span className="px-2 py-1 bg-slate-100 rounded text-xs font-mono text-slate-500">Enter</span>
                    <span>to submit</span>
                    <span className="mx-2 text-slate-300">|</span>
                    <span className="px-2 py-1 bg-slate-100 rounded text-xs font-mono text-slate-500">1-4</span>
                    <span>to select</span>
                  </div>
                )}
              </AnimatePresence>
            </div>

            {!isSubmitted && (
              <button
                onClick={handleSubmit}
                disabled={!selectedOption}
                className={clsx(
                  "px-10 py-3 bg-black text-white font-bold text-base tracking-wide transition-all duration-300 hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed",
                  selectedOption ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4 pointer-events-none"
                )}
              >
                Submit
              </button>
            )}
          </div>

          {/* Explanation Section */}
          <AnimatePresence>
            {isSubmitted && explanation && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="mt-8 overflow-hidden"
              >
                <div className="bg-slate-50 p-6 sm:p-8 rounded-xl border border-slate-100">
                  <div className="flex items-center gap-2 mb-4 text-slate-500 font-mono text-xs tracking-widest uppercase">
                    <HelpCircle className="w-4 h-4" />
                    <span>Explanation</span>
                  </div>
                  <div className="prose prose-slate max-w-none prose-p:text-slate-700 prose-p:leading-relaxed">
                    <Markdown content={explanation} variant="minimal" />
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
};

export default Quiz;