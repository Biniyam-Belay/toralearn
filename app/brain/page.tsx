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
            <div className="min-h-screen bg-[var(--background)] flex items-center justify-center">
                <Loader2 className="animate-spin text-[#111]" size={32} />
            </div>
        );
    }

    return (
        <div className="h-screen bg-[var(--background)] flex flex-col font-sans text-[var(--foreground)] overflow-hidden">
            <Navbar />

            <main className="flex-1 w-full max-w-[1440px] mx-auto px-6 sm:px-8 pt-6 pb-8 h-full min-h-0">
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
                            <div className="flex-1 flex flex-col items-center justify-center bg-white border border-black/[0.04] rounded-[2rem] p-8 text-center relative overflow-hidden shadow-xl shadow-black/[0.02]">
                                <div className="w-24 h-24 bg-[#CCFF00]/20 rounded-full flex items-center justify-center mb-6">
                                    <Brain size={40} className="text-[#111]" />
                                </div>
                                <h2 className="text-3xl font-bold mb-2 tracking-tight">
                                    {selectedDeckId ? 'Deck Complete!' : 'All Caught Up!'}
                                </h2>
                                <p className="text-[#111]/70 max-w-md mb-8 leading-relaxed text-[15px]">
                                    {selectedDeckId
                                        ? "You've reviewed all cards in this deck for now."
                                        : "Your neural network is optimized. Check back later or generate a custom deck."}
                                </p>
                                <button
                                    onClick={() => setIsGeneratingCustom(true)}
                                    className="px-8 py-4 bg-[#111] text-white rounded-full font-bold hover:bg-[#333] transition-all hover:scale-105 active:scale-95 flex items-center gap-2"
                                >
                                    <Plus size={18} />
                                    Generate Custom Deck
                                </button>
                            </div>
                        ) : sessionComplete ? (
                            // Complete State
                            <div className="flex-1 flex flex-col items-center justify-center bg-white border border-black/[0.04] rounded-[2rem] p-8 text-center relative overflow-hidden shadow-xl shadow-black/[0.02]">
                                <div className="w-24 h-24 bg-[#CCFF00] rounded-full flex items-center justify-center mb-6">
                                    <Check size={40} className="text-[#111]" />
                                </div>
                                <h2 className="text-3xl font-bold mb-2 tracking-tight">Session Complete</h2>
                                <p className="text-[#111]/70 max-w-md mb-8 leading-relaxed text-[15px]">You've successfully reviewed {cards.length} cards. Neural pathways strengthened.</p>
                                <div className="flex gap-4">
                                    <button
                                        onClick={() => loadCards(selectedDeckId)}
                                        className="px-8 py-4 bg-black/[0.04] hover:bg-black/[0.08] text-[#111] rounded-full font-bold transition-all hover:scale-105 active:scale-95"
                                    >
                                        Review More
                                    </button>
                                    <Link
                                        href="/dashboard"
                                        className="px-8 py-4 bg-[#111] text-white rounded-full font-bold hover:bg-[#333] transition-all hover:scale-105 active:scale-95"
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
                    <div className="fixed inset-0 bg-black/30 backdrop-blur-sm z-50 flex items-center justify-center p-6">
                        <motion.div
                            initial={{ scale: 0.95, opacity: 0, y: 10 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.95, opacity: 0, y: 10 }}
                            transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
                            className="bg-white border border-black/[0.04] w-full max-w-lg rounded-[2rem] p-8 relative overflow-hidden shadow-2xl shadow-black/[0.05]"
                        >
                            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[#CCFF00] to-transparent" />
                            <button
                                onClick={() => setIsGeneratingCustom(false)}
                                className="absolute top-6 right-6 w-8 h-8 rounded-full flex items-center justify-center text-[#111]/50 hover:bg-black/[0.04] hover:text-[#111] transition-colors"
                            >
                                <X size={18} />
                            </button>

                            <div className="flex items-center gap-3 mb-6">
                                <div className="w-10 h-10 bg-[#CCFF00] rounded-full flex items-center justify-center text-[#111]">
                                    <Sparkles size={18} />
                                </div>
                                <h2 className="text-xl font-bold tracking-tight">Generate Custom Deck</h2>
                            </div>

                            <p className="text-[#111]/70 mb-6 text-[14px] leading-relaxed">
                                Enter a topic, code snippet, or concept. Our AI will generate 5 high-quality flashcards for you instantly.
                            </p>

                            <textarea
                                value={customTopic}
                                onChange={(e) => setCustomTopic(e.target.value)}
                                placeholder="e.g. Advanced React Hooks patterns..."
                                className="w-full h-32 bg-[var(--background)] border border-black/[0.06] rounded-xl p-4 text-[#111] placeholder:text-[#111]/40 focus:outline-none focus:border-[#111]/20 focus:ring-1 focus:ring-[#111]/10 transition-all resize-none mb-6 text-[14px]"
                            />

                            <button
                                onClick={handleGenerateCustom}
                                disabled={isGenerating || !customTopic.trim()}
                                className="w-full py-3.5 bg-[#111] text-white rounded-full font-bold hover:bg-[#333] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 active:scale-[0.98]"
                            >
                                {isGenerating ? <Loader2 className="animate-spin" size={18} /> : <Sparkles size={18} />}
                                {isGenerating ? 'Generating Neural Links...' : 'Generate Deck'}
                            </button>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}
