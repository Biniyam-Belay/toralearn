'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Brain, Loader2, Plus, Sparkles, X, Check } from 'lucide-react';
import { getDueFlashcards, submitFlashcardReview, generateCustomFlashcards, getFlashcardStats, getDecks } from '../actions';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import { BrainSidebar } from '@/components/brain/BrainSidebar';
import { FlashcardFocus } from '@/components/brain/FlashcardFocus';

interface Flashcard {
    id: number;
    question: string;
    answer: string;
    projectId: string | null;
    deckId: number | null;
}

export default function BrainPage() {
    const [cards, setCards] = useState<Flashcard[]>([]);
    const [loading, setLoading] = useState(true);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [sessionComplete, setSessionComplete] = useState(false);
    const [isGeneratingCustom, setIsGeneratingCustom] = useState(false);
    const [customTopic, setCustomTopic] = useState('');
    const [isGenerating, setIsGenerating] = useState(false);
    const [stats, setStats] = useState<any>(null);
    const [userStats, setUserStats] = useState<any>(null);

    // Deck State
    const [decks, setDecks] = useState<any[]>([]);
    const [selectedDeckId, setSelectedDeckId] = useState<number | null>(null);

    useEffect(() => {
        loadInitialData();
    }, []);

    const loadInitialData = async () => {
        setLoading(true);
        try {
            await Promise.all([loadCards(selectedDeckId), loadStats(), loadDecks(), loadUserStats()]);
        } catch (e) {
            console.error("Failed to load initial data", e);
        } finally {
            setLoading(false);
        }
    };

    const loadDecks = async () => {
        try {
            const userDecks = await getDecks();
            setDecks(userDecks);
        } catch (e) {
            console.error("Failed to load decks", e);
        }
    };

    const loadUserStats = async () => {
        try {
            const { getUserStats } = await import('../actions');
            const uStats = await getUserStats();
            setUserStats(uStats);
        } catch (e) {
            console.error("Failed to load user stats", e);
        }
    };

    const loadCards = async (deckId: number | null) => {
        // Don't set global loading here to avoid flickering when switching decks
        try {
            const due = await getDueFlashcards(deckId || undefined);
            setCards(due);
            setCurrentIndex(0);
            setSessionComplete(false);
        } catch (e) {
            console.error("Failed to load cards", e);
        }
    };

    const loadStats = async () => {
        try {
            const flashcardStats = await getFlashcardStats();
            setStats(flashcardStats);
        } catch (e) {
            console.error("Failed to load stats", e);
        }
    };

    const handleSelectDeck = (deckId: number | null) => {
        setSelectedDeckId(deckId);
        loadCards(deckId);
    };

    const handleRate = async (quality: number) => {
        const currentCard = cards[currentIndex];

        if (currentIndex < cards.length - 1) {
            setCurrentIndex(prev => prev + 1);
        } else {
            setSessionComplete(true);
        }

        try {
            await submitFlashcardReview(currentCard.id, quality);
            loadStats();
        } catch (e) {
            console.error("Failed to submit review", e);
        }
    };

    const handleGenerateCustom = async () => {
        if (!customTopic.trim()) return;
        setIsGenerating(true);
        try {
            const result = await generateCustomFlashcards(customTopic);

            // Refresh decks and select the new one
            await loadDecks();
            if (result.deckId) {
                handleSelectDeck(result.deckId);
            } else {
                await loadCards(selectedDeckId);
            }

            setIsGeneratingCustom(false);
            setCustomTopic('');
        } catch (e) {
            console.error(e);
        } finally {
            setIsGenerating(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-[#050505] flex items-center justify-center">
                <Loader2 className="animate-spin text-[#FF4D29]" size={32} />
            </div>
        );
    }

    return (
        <div className="h-screen bg-[#050505] flex flex-col font-sans text-white selection:bg-[#FF4D29] selection:text-white overflow-hidden">
            <Navbar />

            <main className="flex-1 container max-w-[1600px] mx-auto pt-24 pb-6 px-4 md:px-6 h-full min-h-0">
                <div className="grid grid-cols-1 lg:grid-cols-[3.5fr_5.5fr] gap-6 h-full">

                    {/* --- LEFT COLUMN: STATS & DECKS --- */}
                    <div className="hidden lg:block h-full min-h-0">
                        <BrainSidebar
                            stats={stats}
                            userStats={userStats}
                            sessionProgress={cards.length > 0 ? currentIndex / cards.length : (decks.length > 0 ? 1 : 0)}
                            onGenerateCustom={() => setIsGeneratingCustom(true)}
                            decks={decks}
                            selectedDeckId={selectedDeckId}
                            onSelectDeck={handleSelectDeck}
                        />
                    </div>

                    {/* --- CENTER COLUMN: FOCUS ZONE --- */}
                    <div className="h-full min-h-0 flex flex-col">
                        {cards.length === 0 ? (
                            // Empty State
                            <div className="flex-1 flex flex-col items-center justify-center bg-[#111] border border-white/5 rounded-3xl p-8 text-center relative overflow-hidden">
                                <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-5 pointer-events-none" />
                                <div className="w-24 h-24 bg-[#FF4D29]/10 rounded-full flex items-center justify-center mb-6">
                                    <Brain size={48} className="text-[#FF4D29]" />
                                </div>
                                <h2 className="text-3xl font-bold mb-2">
                                    {selectedDeckId ? 'Deck Complete!' : 'All Caught Up!'}
                                </h2>
                                <p className="text-white/40 max-w-md mb-8">
                                    {selectedDeckId
                                        ? "You've reviewed all cards in this deck for now."
                                        : "Your neural network is optimized. Check back later or generate a custom deck."}
                                </p>
                                <button
                                    onClick={() => setIsGeneratingCustom(true)}
                                    className="px-8 py-4 bg-[#FF4D29] text-white rounded-full font-bold hover:bg-[#FF4D29]/90 transition-all hover:scale-105 shadow-lg shadow-[#FF4D29]/20 flex items-center gap-2"
                                >
                                    <Plus size={20} />
                                    Generate Custom Deck
                                </button>
                            </div>
                        ) : sessionComplete ? (
                            // Complete State
                            <div className="flex-1 flex flex-col items-center justify-center bg-[#111] border border-white/5 rounded-3xl p-8 text-center relative overflow-hidden">
                                <div className="w-24 h-24 bg-emerald-500/10 rounded-full flex items-center justify-center mb-6">
                                    <Check size={48} className="text-emerald-500" />
                                </div>
                                <h2 className="text-3xl font-bold mb-2">Session Complete</h2>
                                <p className="text-white/40 max-w-md mb-8">You've successfully reviewed {cards.length} cards. Neural pathways strengthened.</p>
                                <div className="flex gap-4">
                                    <button
                                        onClick={() => loadCards(selectedDeckId)}
                                        className="px-6 py-3 bg-white/5 hover:bg-white/10 rounded-full font-medium transition-colors"
                                    >
                                        Review More
                                    </button>
                                    <Link
                                        href="/dashboard"
                                        className="px-6 py-3 bg-[#FF4D29] text-white rounded-full font-medium hover:bg-[#FF4D29]/90 transition-colors shadow-lg shadow-[#FF4D29]/20"
                                    >
                                        Return to Base
                                    </Link>
                                </div>
                            </div>
                        ) : (
                            // Active Card
                            <FlashcardFocus
                                card={cards[currentIndex]}
                                onRate={handleRate}
                            />
                        )}
                    </div>

                </div>
            </main>

            {/* Custom Generator Modal */}
            <AnimatePresence>
                {isGeneratingCustom && (
                    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-6">
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            className="bg-[#111] border border-white/10 w-full max-w-lg rounded-3xl p-8 relative overflow-hidden"
                        >
                            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[#FF4D29] to-transparent" />
                            <button
                                onClick={() => setIsGeneratingCustom(false)}
                                className="absolute top-4 right-4 p-2 hover:bg-white/5 rounded-full transition-colors"
                            >
                                <X size={20} className="text-white/40" />
                            </button>

                            <div className="flex items-center gap-3 mb-6">
                                <div className="w-10 h-10 bg-[#FF4D29]/10 rounded-xl flex items-center justify-center text-[#FF4D29]">
                                    <Sparkles size={20} />
                                </div>
                                <h2 className="text-xl font-bold">Generate Custom Deck</h2>
                            </div>

                            <p className="text-white/60 mb-6 text-sm">
                                Enter a topic, code snippet, or concept. Our AI will generate 5 high-quality flashcards for you instantly.
                            </p>

                            <textarea
                                value={customTopic}
                                onChange={(e) => setCustomTopic(e.target.value)}
                                placeholder="e.g. Advanced React Hooks patterns..."
                                className="w-full h-32 bg-[#0A0A0A] border border-white/10 rounded-xl p-4 text-white placeholder:text-white/20 focus:outline-none focus:border-[#FF4D29]/50 transition-colors resize-none mb-6"
                            />

                            <button
                                onClick={handleGenerateCustom}
                                disabled={isGenerating || !customTopic.trim()}
                                className="w-full py-4 bg-[#FF4D29] text-white rounded-xl font-bold hover:bg-[#FF4D29]/90 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                            >
                                {isGenerating ? <Loader2 className="animate-spin" size={20} /> : <Sparkles size={20} />}
                                {isGenerating ? 'Generating Neural Links...' : 'Generate Deck'}
                            </button>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}

