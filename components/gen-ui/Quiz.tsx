"use client";

import React, { useState, useEffect } from 'react';
import { Check, X, HelpCircle, ArrowRight, BookOpen } from 'lucide-react';
import clsx from 'clsx';
import { motion, AnimatePresence } from 'framer-motion';
import { Markdown } from '@/components/Markdown';

interface QuizProps {
    question: string;
    options: string[];
    answer: string;
    explanation?: string;
    onAnswer?: (isCorrect: boolean) => void;
    onNext?: () => void;
    index?: number;
    isLastQuestion?: boolean;
}

const Quiz: React.FC<QuizProps> = ({ question, options, answer, explanation, onAnswer, onNext, index = 0, isLastQuestion = false }) => {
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
            if (isSubmitted) {
                if (e.key === 'Enter' && onNext) {
                    onNext();
                }
                return;
            }

            const key = e.key.toLowerCase();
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
    }, [selectedOption, isSubmitted, options, onNext]);

    return (
        <div className="w-full min-h-full py-8 font-sans text-[var(--foreground)]">
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-12 lg:gap-20 items-start">

                {/* Left Column: Question & Inputs */}
                <div className="space-y-10 lg:col-span-3">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="space-y-8"
                    >
                        {/* Question Header */}
                        <div className="flex items-center gap-3 font-bold text-[10px] tracking-widest uppercase text-[#111]/40">
                            <span>Question</span>
                            <span className="w-12 h-px bg-black/[0.1]" />
                            <span>{String(index + 1).padStart(2, '0')}</span>
                        </div>

                        {/* Question Body */}
                        <div className="prose prose-xl max-w-none prose-headings:font-bold prose-headings:text-[#111] prose-headings:tracking-tight prose-headings:leading-[1.1] prose-p:text-[#111]/80 prose-p:font-medium prose-p:leading-relaxed prose-code:text-[#111] prose-code:bg-black/[0.04] prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded-md prose-code:before:content-none prose-code:after:content-none bg-transparent">
                            <Markdown content={question} variant="minimal" />
                        </div>

                        {/* Options */}
                        <div className="space-y-3 pt-4">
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
                                            "group w-full text-left p-5 sm:p-6 rounded-[1.5rem] transition-all duration-200 flex items-center justify-between relative overflow-hidden border active:scale-[0.99]",
                                            // Default state
                                            !isSubmitted && !isSelected && "border-black/[0.04] bg-white hover:border-black/[0.1] hover:bg-black/[0.02]",
                                            // Selected state
                                            !isSubmitted && isSelected && "border-[#111] bg-[#111] text-[#CCFF00] shadow-xl shadow-black/5",
                                            // Success state
                                            showSuccess && "border-emerald-500 bg-emerald-50",
                                            // Error state
                                            showError && "border-rose-500 bg-rose-50",
                                            // Dimmed state
                                            isDimmed && "border-transparent opacity-40 grayscale bg-black/[0.02]"
                                        )}
                                    >
                                        <div className="flex items-center gap-6 relative z-10 w-full">
                                            <div className={clsx(
                                                "w-8 h-8 rounded-full flex items-center justify-center text-[13px] font-bold transition-colors duration-300 border",
                                                !isSubmitted && isSelected ? "bg-[#CCFF00] border-transparent text-[#111]" : "bg-white border-black/[0.1] text-[#111]/50 group-hover:border-black/[0.2] group-hover:text-[#111]",
                                                showSuccess && "bg-emerald-500 border-emerald-500 text-white",
                                                showError && "bg-rose-500 border-rose-500 text-white"
                                            )}>
                                                {String(index + 1).padStart(2, '0')}
                                            </div>

                                            <span className={clsx(
                                                "text-[15px] font-bold tracking-tight flex-1",
                                                !isSubmitted && isSelected ? "text-white" : "text-[#111]/70 group-hover:text-[#111]",
                                                showSuccess && "text-emerald-700",
                                                showError && "text-rose-700"
                                            )}>
                                                {option}
                                            </span>

                                            {/* Icons */}
                                            <div className="w-6 flex justify-end">
                                                {showSuccess && <Check className="w-6 h-6 text-emerald-500" />}
                                                {showError && <X className="w-6 h-6 text-rose-500" />}
                                            </div>
                                        </div>
                                    </motion.button>
                                );
                            })}
                        </div>

                        {/* Submit Button */}
                        {!isSubmitted && (
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="pt-6"
                            >
                                <button
                                    onClick={handleSubmit}
                                    disabled={!selectedOption}
                                    className={clsx(
                                        "w-full py-4.5 bg-[#111] text-white font-bold text-[15px] tracking-wide rounded-full transition-all duration-300 hover:bg-[#333] hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 flex items-center justify-center gap-2 shadow-xl shadow-black/10"
                                    )}
                                >
                                    Submit Answer <ArrowRight size={18} />
                                </button>
                                <p className="text-center text-[#111]/40 text-[11px] font-bold uppercase tracking-widest mt-4">
                                    or press <span className="bg-black/[0.04] px-1.5 py-0.5 rounded text-[#111]">Enter</span>
                                </p>
                            </motion.div>
                        )}
                    </motion.div>
                </div>

                {/* Right Column: Feedback & Explanation (Sticky) */}
                <div className="lg:sticky lg:top-8 space-y-8 lg:col-span-2">
                    <AnimatePresence mode="wait">
                        {isSubmitted ? (
                            <motion.div
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: 20 }}
                                className="space-y-6"
                            >
                                {/* Result Header */}
                                <div className={clsx(
                                    "p-6 rounded-[1.5rem] border flex items-center gap-4 shadow-sm",
                                    isCorrect
                                        ? "bg-emerald-50 border-emerald-100 text-emerald-700"
                                        : "bg-rose-50 border-rose-100 text-rose-700"
                                )}>
                                    <div className={clsx(
                                        "w-12 h-12 rounded-full flex items-center justify-center border",
                                        isCorrect ? "bg-emerald-500 border-emerald-600 text-white" : "bg-rose-500 border-rose-600 text-white"
                                    )}>
                                        {isCorrect ? <Check size={24} /> : <X size={24} />}
                                    </div>
                                    <div>
                                        <h3 className="text-[17px] font-bold tracking-tight">{isCorrect ? "Correct!" : "Incorrect"}</h3>
                                        <p className="text-[13px] font-medium opacity-80 mt-0.5">
                                            {isCorrect ? "Great job, you nailed it." : "Don't worry, learn from this."}
                                        </p>
                                    </div>
                                </div>

                                {/* Explanation Card */}
                                {explanation && (
                                    <div className="bg-white border border-black/[0.04] rounded-[1.5rem] overflow-hidden shadow-xl shadow-black/[0.02]">
                                        <div className="bg-black/[0.02] px-6 py-4 border-b border-black/[0.04] flex items-center gap-3">
                                            <BookOpen size={16} className="text-[#111]/40" />
                                            <span className="text-[10px] font-bold uppercase tracking-widest text-[#111]/50">Explanation</span>
                                        </div>
                                        <div className="p-6 prose max-w-none prose-p:text-[#111]/80 prose-p:leading-relaxed prose-p:font-medium prose-a:text-[#111] prose-a:underline hover:prose-a:text-[#111]/70">
                                            <Markdown content={explanation} variant="minimal" />
                                        </div>
                                    </div>
                                )}

                                {/* Next Button */}
                                {onNext && (
                                    <button
                                        onClick={onNext}
                                        className="w-full py-4.5 bg-[#111] text-white font-bold text-[15px] tracking-wide rounded-full transition-all duration-300 hover:bg-[#333] hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2 shadow-xl shadow-black/10"
                                    >
                                        {isLastQuestion ? 'Finish Quiz' : 'Next Question'} <ArrowRight size={18} />
                                    </button>
                                )}
                                <p className="text-center text-[#111]/40 text-[11px] font-bold uppercase tracking-widest">
                                    Press <span className="bg-black/[0.04] px-1.5 py-0.5 rounded text-[#111]">Enter</span> to continue
                                </p>

                            </motion.div>
                        ) : (
                            /* Placeholder State */
                            <div className="hidden lg:flex h-full items-center justify-center p-12 border border-dashed border-black/[0.1] bg-black/[0.01] rounded-[2rem]">
                                <div className="text-center space-y-4 max-w-xs">
                                    <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto text-[#111]/20 shadow-sm border border-black/[0.04]">
                                        <HelpCircle size={28} />
                                    </div>
                                    <h3 className="text-[15px] font-bold text-[#111]/40 tracking-tight">Awaiting Answer</h3>
                                    <p className="text-[#111]/40 text-[13px] font-medium leading-relaxed">Select an option on the left to reveal the detailed explanation.</p>
                                </div>
                            </div>
                        )}
                    </AnimatePresence>
                </div>

            </div>
        </div>
    );
};

export { Quiz };
