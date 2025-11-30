'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Brain, Check, X, RotateCcw, ThumbsUp, ThumbsDown, Loader2, ArrowLeft, Plus, Sparkles } from 'lucide-react';
import { getDueFlashcards, submitFlashcardReview, generateCustomFlashcards } from '../actions';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

interface Flashcard {
    id: number;
    question: string;
    answer: string;
    projectId: number | null;
}

export default function BrainPage() {
    const [cards, setCards] = useState<Flashcard[]>([]);
    const [loading, setLoading] = useState(true);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isFlipped, setIsFlipped] = useState(false);
    const [sessionComplete, setSessionComplete] = useState(false);
    const [isGeneratingCustom, setIsGeneratingCustom] = useState(false);
    const [customTopic, setCustomTopic] = useState('');
    const [isGenerating, setIsGenerating] = useState(false);

    useEffect(() => {
        loadCards();
    }, []);

    const loadCards = async () => {
        setLoading(true);
        try {
            const due = await getDueFlashcards();
            setCards(due);
        } catch (e) {
            console.error("Failed to load cards", e);
        } finally {
            setLoading(false);
        }
    };

    const handleRate = async (quality: number) => {
        const currentCard = cards[currentIndex];

        // Optimistic update: move to next card immediately
        if (currentIndex < cards.length - 1) {
            setCurrentIndex(prev => prev + 1);
            setIsFlipped(false);
        } else {
            setSessionComplete(true);
        }

        // Submit in background
        try {
            await submitFlashcardReview(currentCard.id, quality);
        } catch (e) {
            console.error("Failed to submit review", e);
        }
    };

    const handleGenerateCustom = async () => {
        if (!customTopic.trim()) return;
        setIsGenerating(true);
        try {
            await generateCustomFlashcards(customTopic);
            window.location.reload();
        } catch (e) {
            console.error(e);
        } finally {
            setIsGenerating(false);
        }
    };

    const renderContent = () => {
        if (loading) {
            return (
                <div className="flex-1 flex items-center justify-center">
                    <Loader2 className="animate-spin text-indigo-600" size={32} />
                </div>
            );
        }

        if (cards.length === 0) {
            return (
                <div className="flex-1 flex flex-col items-center justify-center p-6 relative">
                    {/* Custom Generation Modal */}
                    <AnimatePresence>
                        {isGeneratingCustom && (
                            <motion.div
                                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                                className="absolute inset-0 bg-white/80 backdrop-blur-sm z-50 flex items-center justify-center p-6"
                            >
                                <motion.div
                                    initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
                                    className="bg-white rounded-2xl shadow-2xl border border-slate-200 p-8 max-w-md w-full"
                                >
                                    <div className="flex justify-between items-center mb-6">
                                        <h2 className="text-xl font-bold text-slate-900">Generate Custom Cards</h2>
                                        <button onClick={() => setIsGeneratingCustom(false)} className="text-slate-400 hover:text-slate-600">
                                            <X size={20} />
                                        </button>
                                    </div>
                                    <p className="text-slate-500 mb-4 text-sm">
                                        Enter a topic, concept, or code snippet you want to practice. The AI will generate 5 challenging flashcards for you.
                                    </p>
                                    <textarea
                                        value={customTopic}
                                        onChange={(e) => setCustomTopic(e.target.value)}
                                        placeholder="e.g. React useEffect dependency array, Rust ownership rules, Python list comprehensions..."
                                        className="w-full h-32 p-4 rounded-xl border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none resize-none mb-6 text-slate-700"
                                    />
                                    <button
                                        onClick={handleGenerateCustom}
                                        disabled={isGenerating || !customTopic.trim()}
                                        className="w-full py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                    >
                                        {isGenerating ? <Loader2 className="animate-spin" size={18} /> : <Sparkles size={18} />}
                                        {isGenerating ? 'Generating...' : 'Generate Cards'}
                                    </button>
                                </motion.div>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mb-6 text-emerald-600">
                        <Brain size={40} />
                    </div>
                    <h1 className="text-3xl font-bold text-slate-900 mb-2">All Caught Up!</h1>
                    <p className="text-slate-500 mb-8 text-center max-w-md">
                        You have no flashcards due for review. Great job keeping your memory sharp!
                    </p>
                    <div className="flex gap-4">
                        <button
                            onClick={() => setIsGeneratingCustom(true)}
                            className="px-6 py-3 bg-indigo-600 text-white rounded-xl font-medium hover:bg-indigo-700 transition-colors flex items-center gap-2"
                        >
                            <Plus size={18} />
                            Generate Custom Cards
                        </button>
                    </div>
                </div>
            );
        }

        if (sessionComplete) {
            return (
                <div className="flex-1 flex flex-col items-center justify-center p-6">
                    <motion.div
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className="w-20 h-20 bg-indigo-100 rounded-full flex items-center justify-center mb-6 text-indigo-600"
                    >
                        <Check size={40} />
                    </motion.div>
                    <h1 className="text-3xl font-bold text-slate-900 mb-2">Session Complete</h1>
                    <p className="text-slate-500 mb-8">
                        You reviewed {cards.length} cards.
                    </p>
                    <div className="flex gap-4">
                        <button
                            onClick={() => window.location.reload()}
                            className="px-6 py-3 bg-white border border-slate-200 text-slate-700 rounded-xl font-medium hover:bg-slate-50 transition-colors"
                        >
                            Review More
                        </button>
                        <Link
                            href="/"
                            className="px-6 py-3 bg-indigo-600 text-white rounded-xl font-medium hover:bg-indigo-700 transition-colors"
                        >
                            Back to Dashboard
                        </Link>
                    </div>
                </div>
            );
        }

        const currentCard = cards[currentIndex];

        return (
            <div className="flex-1 flex flex-col items-center justify-center p-6 relative w-full">
                {/* Background decoration */}
                <div className="absolute top-0 left-0 w-full h-64 bg-indigo-600 -z-10" />

                <div className="relative z-10 w-full max-w-2xl">
                    <div className="flex items-center justify-end mb-8 text-white/90">
                        <div className="flex items-center gap-2 font-mono text-sm bg-white/10 px-3 py-1 rounded-full backdrop-blur-sm">
                            <Brain size={14} />
                            <span>{currentIndex + 1} / {cards.length}</span>
                        </div>
                    </div>

                    <div className="perspective-1000 h-[400px] relative">
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={currentCard.id}
                                initial={{ opacity: 0, x: 50 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -50 }}
                                transition={{ duration: 0.3 }}
                                className="w-full h-full"
                            >
                                <div
                                    className="w-full h-full relative preserve-3d transition-all duration-500 cursor-pointer"
                                    onClick={() => !isFlipped && setIsFlipped(true)}
                                >
                                    {/* Front (Question) */}
                                    {!isFlipped && (
                                        <motion.div
                                            initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                                            className="absolute inset-0 bg-white rounded-3xl shadow-xl p-10 flex flex-col items-center justify-center text-center border-b-4 border-slate-200"
                                        >
                                            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-6">Question</span>
                                            <h2 className="text-2xl font-medium text-slate-800 leading-relaxed">
                                                {currentCard.question}
                                            </h2>
                                            <p className="mt-8 text-sm text-slate-400 animate-pulse">Click to reveal answer</p>
                                        </motion.div>
                                    )}

                                    {/* Back (Answer) */}
                                    {isFlipped && (
                                        <motion.div
                                            initial={{ opacity: 0, rotateX: -10 }} animate={{ opacity: 1, rotateX: 0 }}
                                            className="absolute inset-0 bg-white rounded-3xl shadow-xl p-10 flex flex-col items-center justify-center text-center border-b-4 border-indigo-200"
                                        >
                                            <span className="text-xs font-bold text-indigo-400 uppercase tracking-widest mb-6">Answer</span>
                                            <div className="prose prose-slate prose-lg max-w-none">
                                                <p className="text-xl text-slate-700 leading-relaxed">
                                                    {currentCard.answer}
                                                </p>
                                            </div>
                                        </motion.div>
                                    )}
                                </div>
                            </motion.div>
                        </AnimatePresence>
                    </div>

                    {/* Controls */}
                    <div className="mt-8 h-24 flex items-center justify-center">
                        {isFlipped ? (
                            <div className="grid grid-cols-4 gap-4 w-full">
                                <button onClick={() => handleRate(1)} className="flex flex-col items-center gap-2 p-4 bg-white rounded-xl shadow-sm hover:bg-rose-50 hover:text-rose-600 transition-colors group">
                                    <RotateCcw size={20} className="text-slate-400 group-hover:text-rose-600" />
                                    <span className="text-xs font-bold text-slate-500 group-hover:text-rose-600">Again</span>
                                </button>
                                <button onClick={() => handleRate(3)} className="flex flex-col items-center gap-2 p-4 bg-white rounded-xl shadow-sm hover:bg-orange-50 hover:text-orange-600 transition-colors group">
                                    <span className="text-xl font-bold text-slate-400 group-hover:text-orange-600">Hard</span>
                                    <span className="text-xs font-bold text-slate-500 group-hover:text-orange-600">Hard</span>
                                </button>
                                <button onClick={() => handleRate(4)} className="flex flex-col items-center gap-2 p-4 bg-white rounded-xl shadow-sm hover:bg-blue-50 hover:text-blue-600 transition-colors group">
                                    <span className="text-xl font-bold text-slate-400 group-hover:text-blue-600">Good</span>
                                    <span className="text-xs font-bold text-slate-500 group-hover:text-blue-600">Good</span>
                                </button>
                                <button onClick={() => handleRate(5)} className="flex flex-col items-center gap-2 p-4 bg-white rounded-xl shadow-sm hover:bg-emerald-50 hover:text-emerald-600 transition-colors group">
                                    <ThumbsUp size={20} className="text-slate-400 group-hover:text-emerald-600" />
                                    <span className="text-xs font-bold text-slate-500 group-hover:text-emerald-600">Easy</span>
                                </button>
                            </div>
                        ) : (
                            <div className="text-white/60 text-sm font-medium">
                                Tap card to flip
                            </div>
                        )}
                    </div>
                </div>
            </div>
        );
    };

    return (
        <div className="min-h-screen bg-[#F5F5F7] flex flex-col font-sans text-slate-900 selection:bg-indigo-100 selection:text-indigo-900">
            <Navbar />
            <main className="flex-1 flex flex-col relative">
                {renderContent()}
            </main>
            <Footer />
        </div>
    );
}
