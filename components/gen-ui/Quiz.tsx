"use client";

import React, { useState, useEffect } from 'react';
import { Check, X, HelpCircle, ArrowRight, BookOpen, AlertCircle } from 'lucide-react';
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
    }, [selectedOption, isSubmitted, options, onNext]);

    return (
        <div className="w-full min-h-full py-8">
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-12 lg:gap-20 items-start">

                {/* Left Column: Question & Inputs */}
                <div className="space-y-10 lg:col-span-3">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="space-y-8"
                    >
                        {/* Question Header */}
                        <div className="flex items-center gap-3 text-gray-400 font-mono text-xs tracking-widest uppercase">
                            <span>Question</span>
                            <span className="w-12 h-px bg-gray-700" />
                            <span>{String(index + 1).padStart(2, '0')}</span>
                        </div>

                        {/* Question Body */}
                        <div className="prose prose-xl prose-invert max-w-none prose-headings:font-bold prose-headings:text-white prose-headings:tracking-tight prose-headings:leading-tight prose-p:text-gray-200 prose-p:font-medium prose-p:leading-relaxed prose-code:text-[#FF4D29] prose-code:bg-[#FF4D29]/10 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded-md prose-code:before:content-none prose-code:after:content-none bg-transparent">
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
                                            "group w-full text-left p-5 sm:p-6 rounded-xl transition-all duration-200 flex items-center justify-between relative overflow-hidden border",
                                            // Default state
                                            !isSubmitted && !isSelected && "border-gray-800 bg-gray-900/50 hover:border-gray-600 hover:bg-gray-800",
                                            // Selected state
                                            !isSubmitted && isSelected && "border-[#FF4D29] bg-[#FF4D29]/10 shadow-[0_0_30px_rgba(255,77,41,0.1)]",
                                            // Success state
                                            showSuccess && "border-emerald-500 bg-emerald-500/10",
                                            // Error state
                                            showError && "border-rose-500 bg-rose-500/10",
                                            // Dimmed state
                                            isDimmed && "border-transparent opacity-30 grayscale"
                                        )}
                                    >
                                        <div className="flex items-center gap-6 relative z-10 w-full">
                                            <div className={clsx(
                                                "w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold transition-colors duration-300 border font-mono",
                                                !isSubmitted && isSelected ? "bg-[#FF4D29] border-[#FF4D29] text-white" : "bg-gray-800 border-gray-700 text-gray-500 group-hover:border-gray-500 group-hover:text-gray-300",
                                                showSuccess && "bg-emerald-500 border-emerald-500 text-white",
                                                showError && "bg-rose-500 border-rose-500 text-white"
                                            )}>
                                                {String(index + 1).padStart(2, '0')}
                                            </div>

                                            <span className={clsx(
                                                "text-lg font-medium tracking-tight flex-1",
                                                !isSubmitted && isSelected ? "text-white" : "text-gray-300 group-hover:text-white"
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

                        {/* Submit Button (Left Side) */}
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
                                        "w-full py-4 bg-[#FF4D29] text-white font-bold text-lg tracking-wide rounded-xl transition-all duration-300 hover:bg-[#FF3D19] hover:shadow-[0_0_30px_rgba(255,77,41,0.3)] disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none flex items-center justify-center gap-2",
                                        selectedOption ? "translate-y-0" : "translate-y-0"
                                    )}
                                >
                                    Submit Answer <ArrowRight size={20} />
                                </button>
                                <p className="text-center text-gray-500 text-sm mt-4">
                                    or press <span className="text-gray-300 font-mono">Enter</span>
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
                                    "p-6 rounded-2xl border flex items-center gap-4",
                                    isCorrect
                                        ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
                                        : "bg-rose-500/10 border-rose-500/20 text-rose-400"
                                )}>
                                    <div className={clsx(
                                        "w-12 h-12 rounded-full flex items-center justify-center border",
                                        isCorrect ? "bg-emerald-500/20 border-emerald-500" : "bg-rose-500/20 border-rose-500"
                                    )}>
                                        {isCorrect ? <Check size={24} /> : <X size={24} />}
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-bold">{isCorrect ? "Correct!" : "Incorrect"}</h3>
                                        <p className="text-sm opacity-80">
                                            {isCorrect ? "Great job, you nailed it." : "Don't worry, learn from this."}
                                        </p>
                                    </div>
                                </div>

                                {/* Explanation Card */}
                                {explanation && (
                                    <div className="bg-[#111] border border-gray-800 rounded-2xl overflow-hidden">
                                        <div className="bg-gray-900/50 px-6 py-4 border-b border-gray-800 flex items-center gap-3">
                                            <BookOpen size={18} className="text-[#FF4D29]" />
                                            <span className="text-sm font-bold uppercase tracking-widest text-gray-400">Explanation</span>
                                        </div>
                                        <div className="p-6 prose prose-invert max-w-none prose-p:text-gray-300 prose-p:leading-relaxed prose-a:text-[#FF4D29]">
                                            <Markdown content={explanation} variant="minimal" />
                                        </div>
                                    </div>
                                )}

                                {/* Next Button */}
                                {onNext && (
                                    <button
                                        onClick={onNext}
                                        className="w-full py-4 bg-white text-black font-bold text-lg tracking-wide rounded-xl transition-all duration-300 hover:bg-gray-200 flex items-center justify-center gap-2 shadow-[0_0_30px_rgba(255,255,255,0.1)]"
                                    >
                                        {isLastQuestion ? 'Finish Quiz' : 'Next Question'} <ArrowRight size={20} />
                                    </button>
                                )}
                                <p className="text-center text-gray-500 text-sm">
                                    Press <span className="text-gray-300 font-mono">Enter</span> to continue
                                </p>

                            </motion.div>
                        ) : (
                            /* Placeholder State for Right Column */
                            <div className="hidden lg:flex h-full items-center justify-center p-12 border-2 border-dashed border-gray-800 rounded-3xl opacity-50">
                                <div className="text-center space-y-4 max-w-xs">
                                    <div className="w-16 h-16 bg-gray-800 rounded-full flex items-center justify-center mx-auto text-gray-600">
                                        <HelpCircle size={32} />
                                    </div>
                                    <h3 className="text-xl font-bold text-gray-500">Awaiting Answer</h3>
                                    <p className="text-gray-600">Select an option on the left to reveal the detailed explanation.</p>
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
