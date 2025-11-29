"use client";

import React, { useState } from 'react';
import { Check, X, AlertCircle, HelpCircle } from 'lucide-react';
import clsx from 'clsx';
import { motion, AnimatePresence } from 'framer-motion';

interface QuizProps {
  question: string;
  options: string[];
  answer: string;
}

const Quiz: React.FC<QuizProps> = ({ question, options, answer }) => {
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = () => {
    setIsSubmitted(true);
  };

  const isCorrect = selectedOption === answer;

  return (
    <div className="w-full max-w-3xl mx-auto my-8">
      <div className="bg-indigo-950/20 border border-white/10 rounded-2xl shadow-lg overflow-hidden backdrop-blur-sm">
        {/* Header */}
        <div className="bg-white/5 px-6 py-4 border-b border-white/5 flex items-center gap-2">
          <div className="bg-indigo-500/20 p-1.5 rounded-md">
            <HelpCircle className="w-4 h-4 text-indigo-400" />
          </div>
          <span className="text-xs font-semibold text-indigo-400 tracking-wider uppercase">Knowledge Check</span>
        </div>

        <div className="p-6 sm:p-8">
          <h3 className="text-xl font-bold text-white mb-6 leading-snug">
            {question}
          </h3>
          
          <div className="space-y-3">
            {options.map((option, index) => {
              const isSelected = selectedOption === option;
              const isThisCorrect = option === answer;
              const showSuccess = isSubmitted && isThisCorrect;
              const showError = isSubmitted && isSelected && !isThisCorrect;
              
              return (
                <button
                  key={index}
                  onClick={() => !isSubmitted && setSelectedOption(option)}
                  disabled={isSubmitted}
                  className={clsx(
                    "w-full text-left p-4 rounded-xl border transition-all duration-200 flex items-center justify-between group relative overflow-hidden",
                    !isSubmitted && !isSelected && "border-white/10 hover:border-indigo-500/50 hover:bg-indigo-500/10 text-slate-300",
                    !isSubmitted && isSelected && "border-indigo-500 bg-indigo-500/20 text-indigo-300 shadow-lg shadow-indigo-500/10",
                    showSuccess && "border-green-500 bg-green-500/20 text-green-300 shadow-lg shadow-green-500/10",
                    showError && "border-red-500 bg-red-500/20 text-red-300 shadow-lg shadow-red-500/10",
                    isSubmitted && !showSuccess && !showError && "border-white/5 opacity-40 grayscale"
                  )}
                >
                  <div className="flex items-center gap-4 z-10 relative">
                    <div className={clsx(
                      "w-6 h-6 rounded-full border flex items-center justify-center shrink-0 transition-colors font-medium text-xs",
                      !isSubmitted && !isSelected && "border-slate-600 text-slate-500 group-hover:border-indigo-400 group-hover:text-indigo-400",
                      !isSubmitted && isSelected && "border-indigo-500 bg-indigo-500 text-white",
                      showSuccess && "border-green-500 bg-green-500 text-white",
                      showError && "border-red-500 bg-red-500 text-white",
                      isSubmitted && !showSuccess && !showError && "border-slate-700 text-slate-600"
                    )}>
                      {showSuccess ? <Check className="w-3 h-3" /> : showError ? <X className="w-3 h-3" /> : String.fromCharCode(65 + index)}
                    </div>
                    <span className="font-medium">{option}</span>
                  </div>
                  
                  {/* Status Indicators */}
                  {showSuccess && <Check className="w-5 h-5 text-green-400 z-10" />}
                  {showError && <X className="w-5 h-5 text-red-400 z-10" />}
                </button>
              );
            })}
          </div>

          {/* Footer / Action Area */}
          <div className="mt-8 pt-6 border-t border-white/5 flex items-center justify-between">
            <div className="h-8">
              <AnimatePresence>
                {isSubmitted && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={clsx("flex items-center gap-2 text-sm font-medium", isCorrect ? "text-green-400" : "text-red-400")}
                  >
                    {isCorrect ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span>Correct! Well done.</span>
                      </>
                    ) : (
                      <>
                        <AlertCircle className="w-4 h-4" />
                        <span>Incorrect. Review the answer above.</span>
                      </>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {!isSubmitted ? (
              <button
                onClick={handleSubmit}
                disabled={!selectedOption}
                className={clsx(
                  "px-8 py-2.5 rounded-lg font-semibold text-sm transition-all duration-200 shadow-lg transform active:scale-95",
                  selectedOption
                    ? "bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-500/20"
                    : "bg-slate-800 text-slate-500 cursor-not-allowed"
                )}
              >
                Check Answer
              </button>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Quiz;