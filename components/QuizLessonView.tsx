"use client";

import React, { useState, useEffect } from 'react';
import { Quiz } from './gen-ui/Quiz';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, Target, RefreshCw, Sparkles, ArrowRight } from 'lucide-react';
import clsx from 'clsx';
import CompleteButton from './CompleteButton';

interface Question {
    question: string;
    options: string[];
    answer: string;
    explanation?: string;
}

interface QuizLessonViewProps {
    questions: Question[];
    projectId: number;
    moduleIndex: number;
    lessonIndex: number;
    initialCompleted: boolean;
    nextLessonUrl: string | null;
}

export default function QuizLessonView({
    questions,
    projectId,
    moduleIndex,
    lessonIndex,
    initialCompleted,
    nextLessonUrl
}: QuizLessonViewProps) {
    const [results, setResults] = useState<(boolean | null)[]>(new Array(questions.length).fill(null));
    const [showGrade, setShowGrade] = useState(false);

    const handleAnswer = (index: number, isCorrect: boolean) => {
        const newResults = [...results];
        newResults[index] = isCorrect;
        setResults(newResults);
    };

    const answeredCount = results.filter(r => r !== null).length;
    const correctCount = results.filter(r => r === true).length;
    const score = Math.round((correctCount / questions.length) * 100);
    const isAllAnswered = answeredCount === questions.length;

    useEffect(() => {
        if (isAllAnswered) {
            // Small delay to show the grade after the last answer
            const timer = setTimeout(() => setShowGrade(true), 1000);
            return () => clearTimeout(timer);
        }
    }, [isAllAnswered]);

    return (
        <div className="w-full max-w-4xl mx-auto px-6 py-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* Sticky Header for Progress */}
            <div className="sticky top-4 z-50 mb-12">
                <div className="bg-white/80 backdrop-blur-md rounded-full shadow-sm border border-slate-200/50 p-2 flex items-center justify-between max-w-xs mx-auto">
                    <div className="flex items-center gap-3 px-2">
                        <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">Progress</div>
                        <div className="text-sm font-bold text-slate-900">{answeredCount} <span className="text-slate-400">/</span> {questions.length}</div>
                    </div>
                    <div className="h-1.5 w-24 bg-slate-100 rounded-full overflow-hidden">
                        <motion.div
                            className="h-full bg-slate-900"
                            initial={{ width: 0 }}
                            animate={{ width: `${(answeredCount / questions.length) * 100}%` }}
                        />
                    </div>
                </div>
            </div>

            <div className="space-y-24">
                {questions.map((q, i) => (
                    <div key={i} className="relative">
                        <Quiz
                            {...q}
                            index={i}
                            onAnswer={(isCorrect) => handleAnswer(i, isCorrect)}
                        />
                    </div>
                ))}
            </div>

            <AnimatePresence>
                {showGrade && (
                    <motion.div
                        initial={{ opacity: 0, y: 40 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mt-24 mb-20"
                    >
                        <div className="bg-slate-900 rounded-[2rem] p-8 sm:p-12 text-center relative overflow-hidden">
                            {/* Background Decoration */}
                            <div className="absolute top-0 left-0 w-full h-full overflow-hidden opacity-20 pointer-events-none">
                                <div className="absolute top-0 left-1/4 w-64 h-64 bg-indigo-500 rounded-full blur-[100px]" />
                                <div className="absolute bottom-0 right-1/4 w-64 h-64 bg-emerald-500 rounded-full blur-[100px]" />
                            </div>

                            <div className="relative z-10">
                                <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-white/10 text-yellow-400 mb-6 backdrop-blur-sm border border-white/10">
                                    <Trophy className="w-8 h-8" />
                                </div>

                                <h3 className="text-4xl sm:text-5xl font-black text-white mb-4 tracking-tight">
                                    {score}% Score
                                </h3>
                                <p className="text-slate-400 text-lg mb-8 max-w-md mx-auto">
                                    {score === 100 ? "Perfect! You've mastered this module." :
                                        score >= 80 ? "Great job! You have a solid understanding." :
                                            "Good effort. Review the explanations to improve."}
                                </p>

                                <div className="flex flex-wrap justify-center gap-4 mb-10">
                                    <div className="flex items-center gap-2 px-5 py-2.5 bg-emerald-500/10 border border-emerald-500/20 rounded-full text-emerald-400 font-medium">
                                        <Target className="w-4 h-4" />
                                        <span>{correctCount} Correct</span>
                                    </div>
                                    <div className="flex items-center gap-2 px-5 py-2.5 bg-rose-500/10 border border-rose-500/20 rounded-full text-rose-400 font-medium">
                                        <RefreshCw className="w-4 h-4" />
                                        <span>{questions.length - correctCount} Incorrect</span>
                                    </div>
                                </div>

                                <div className="flex justify-center">
                                    <CompleteButton
                                        projectId={projectId}
                                        moduleIndex={moduleIndex}
                                        lessonIndex={lessonIndex}
                                        initialCompleted={initialCompleted}
                                        nextLessonUrl={nextLessonUrl || undefined}
                                    />
                                </div>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
