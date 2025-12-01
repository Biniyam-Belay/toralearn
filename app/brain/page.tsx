'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Brain, Check, X, RotateCcw, ThumbsUp, Loader2, Plus, Sparkles, Code2, ArrowRight } from 'lucide-react';
import { getDueFlashcards, submitFlashcardReview, generateCustomFlashcards } from '../actions';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ReactMarkdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { prism, vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { useTheme } from 'next-themes';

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

        if (currentIndex < cards.length - 1) {
            setCurrentIndex(prev => prev + 1);
            setIsFlipped(false);
        } else {
            setSessionComplete(true);
        }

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
                    <Loader2 className="animate-spin text-primary" size={24} />
                </div>
            );
        }

        if (cards.length === 0) {
            return (
                <div className="flex-1 flex flex-col items-center justify-center p-6 relative">
                    <AnimatePresence>
                        {isGeneratingCustom && (
                            <motion.div
                                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                                className="absolute inset-0 bg-background/90 backdrop-blur-md z-50 flex items-center justify-center p-6"
                            >
                                <motion.div
                                    initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
                                    className="w-full max-w-lg"
                                >
                                    <div className="flex justify-between items-center mb-8">
                                        <h2 className="text-2xl font-medium tracking-tight text-foreground">Generate Cards</h2>
                                        <button onClick={() => setIsGeneratingCustom(false)} className="text-muted-foreground hover:text-foreground transition-colors">
                                            <X size={24} />
                                        </button>
                                    </div>
                                    <p className="text-muted-foreground mb-6 font-light">
                                        Enter a topic or paste code. AI will generate 5 flashcards.
                                    </p>
                                    <textarea
                                        value={customTopic}
                                        onChange={(e) => setCustomTopic(e.target.value)}
                                        placeholder="e.g. React useEffect dependency array..."
                                        className="w-full h-40 p-6 rounded-2xl bg-muted border-0 focus:ring-2 focus:ring-primary outline-none resize-none mb-8 text-lg font-medium placeholder:text-muted-foreground/50 text-foreground"
                                    />
                                    <button
                                        onClick={handleGenerateCustom}
                                        disabled={isGenerating || !customTopic.trim()}
                                        className="w-full py-4 bg-primary text-primary-foreground rounded-full font-bold hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                    >
                                        {isGenerating ? <Loader2 className="animate-spin" size={20} /> : <Sparkles size={20} />}
                                        {isGenerating ? 'Generating...' : 'Generate'}
                                    </button>
                                </motion.div>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-6 text-foreground">
                        <Brain size={32} />
                    </div>
                    <h1 className="text-2xl font-medium text-foreground mb-2">All Caught Up</h1>
                    <p className="text-muted-foreground mb-8 text-center max-w-md font-light">
                        No cards due for review. Keep your memory sharp.
                    </p>
                    <button
                        onClick={() => setIsGeneratingCustom(true)}
                        className="px-8 py-3 bg-primary text-primary-foreground rounded-full font-medium hover:bg-primary/90 transition-colors flex items-center gap-2"
                    >
                        <Plus size={18} />
                        Generate Custom Cards
                    </button>
                </div>
            );
        }

        if (sessionComplete) {
            return (
                <div className="flex-1 flex flex-col items-center justify-center p-6">
                    <motion.div
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className="w-16 h-16 bg-emerald-500/20 rounded-full flex items-center justify-center mb-6 text-emerald-600 dark:text-emerald-400"
                    >
                        <Check size={32} />
                    </motion.div>
                    <h1 className="text-3xl font-medium text-foreground mb-2">Session Complete</h1>
                    <p className="text-muted-foreground mb-10 font-light">
                        You reviewed {cards.length} cards.
                    </p>
                    <div className="flex gap-4">
                        <button
                            onClick={() => window.location.reload()}
                            className="px-8 py-3 bg-muted text-foreground rounded-full font-medium hover:bg-muted/80 transition-colors"
                        >
                            Review More
                        </button>
                        <Link
                            href="/dashboard"
                            className="px-8 py-3 bg-primary text-primary-foreground rounded-full font-medium hover:bg-primary/90 transition-colors"
                        >
                            Dashboard
                        </Link>
                    </div>
                </div>
            );
        }

        const currentCard = cards[currentIndex];

        return (
            <div className="flex-1 flex flex-col items-center justify-center p-6 w-full max-w-4xl mx-auto">

                {/* Progress */}
                <div className="w-full flex justify-between items-center mb-8 px-4">
                    <div className="text-sm font-medium text-muted-foreground uppercase tracking-widest">
                        Card {currentIndex + 1} / {cards.length}
                    </div>
                </div>

                {/* Card Container */}
                <div className="w-full relative perspective-1000 min-h-[500px]">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={currentCard.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            transition={{ duration: 0.4, ease: "easeOut" }}
                            className="w-full h-full"
                        >
                            <div
                                className="w-full h-full min-h-[500px] bg-card rounded-[32px] border border-border shadow-xl shadow-muted/50 p-8 md:p-16 flex flex-col items-center justify-center text-center cursor-pointer transition-all hover:shadow-2xl hover:shadow-muted/60 relative overflow-hidden group"
                                onClick={() => !isFlipped && setIsFlipped(true)}
                            >
                                {/* Subtle Grid Background */}
                                <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-10 pointer-events-none" />

                                {!isFlipped ? (
                                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="relative z-10 max-w-2xl w-full">
                                        <div className="w-12 h-12 bg-muted rounded-2xl flex items-center justify-center mx-auto mb-8 text-muted-foreground">
                                            <Brain size={24} />
                                        </div>

                                        <div className="text-2xl md:text-4xl font-medium text-card-foreground leading-tight mb-8">
                                            <MarkdownContent content={currentCard.question} />
                                        </div>

                                        <div className="text-sm font-medium text-muted-foreground flex items-center justify-center gap-2 group-hover:text-primary transition-colors">
                                            <span>Tap to reveal</span>
                                            <ArrowRight size={14} />
                                        </div>
                                    </motion.div>
                                ) : (
                                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="relative z-10 w-full text-left">
                                        <div className="w-full max-w-3xl mx-auto">
                                            <MarkdownContent content={currentCard.answer} />
                                        </div>
                                    </motion.div>
                                )}
                            </div>
                        </motion.div>
                    </AnimatePresence>
                </div>

                {/* Controls */}
                <div className="mt-12 h-20 w-full max-w-2xl">
                    {isFlipped && (
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="grid grid-cols-4 gap-4"
                        >
                            <RatingButton label="Again" color="rose" onClick={() => handleRate(1)} />
                            <RatingButton label="Hard" color="orange" onClick={() => handleRate(3)} />
                            <RatingButton label="Good" color="blue" onClick={() => handleRate(4)} />
                            <RatingButton label="Easy" color="emerald" onClick={() => handleRate(5)} />
                        </motion.div>
                    )}
                </div>
            </div>
        );
    };

    return (
        <div className="min-h-screen bg-background flex flex-col font-sans text-foreground selection:bg-primary selection:text-primary-foreground">
            <Navbar />
            <main className="flex-1 flex flex-col relative">
                {renderContent()}
            </main>
            <Footer />
        </div>
    );
}

function RatingButton({ label, color, onClick }: { label: string, color: string, onClick: () => void }) {
    const colors: any = {
        rose: "hover:bg-rose-500/10 hover:text-rose-600 dark:hover:text-rose-400 border-rose-100 dark:border-rose-900/20",
        orange: "hover:bg-orange-500/10 hover:text-orange-600 dark:hover:text-orange-400 border-orange-100 dark:border-orange-900/20",
        blue: "hover:bg-blue-500/10 hover:text-blue-600 dark:hover:text-blue-400 border-blue-100 dark:border-blue-900/20",
        emerald: "hover:bg-emerald-500/10 hover:text-emerald-600 dark:hover:text-emerald-400 border-emerald-100 dark:border-emerald-900/20",
    };

    return (
        <button
            onClick={onClick}
            className={`flex flex-col items-center justify-center py-4 rounded-2xl bg-card border border-border shadow-sm transition-all hover:scale-105 hover:shadow-md ${colors[color]}`}
        >
            <span className="text-sm font-bold">{label}</span>
        </button>
    );
}

function MarkdownContent({ content }: { content: string }) {
    const { theme } = useTheme();
    const [mounted, setMounted] = useState(false);

    useEffect(() => setMounted(true), []);
    const syntaxTheme = mounted && theme === 'dark' ? vscDarkPlus : prism;

    return (
        <div className="prose prose-lg max-w-none dark:prose-invert prose-headings:font-medium prose-p:text-muted-foreground prose-code:text-primary prose-pre:bg-muted prose-pre:border prose-pre:border-border prose-pre:shadow-sm prose-pre:rounded-2xl prose-pre:p-0">
            <ReactMarkdown
                components={{
                    code({ node, inline, className, children, ...props }: any) {
                        const match = /language-(\w+)/.exec(className || '')
                        return !inline && match ? (
                            <div className="relative group">
                                <div className="absolute top-3 right-3 flex gap-1.5 z-10">
                                    <div className="w-2.5 h-2.5 rounded-full bg-muted-foreground/20" />
                                    <div className="w-2.5 h-2.5 rounded-full bg-muted-foreground/20" />
                                    <div className="w-2.5 h-2.5 rounded-full bg-muted-foreground/20" />
                                </div>
                                <SyntaxHighlighter
                                    style={syntaxTheme}
                                    language={match[1]}
                                    PreTag="div"
                                    customStyle={{
                                        background: 'transparent',
                                        padding: '1.5rem',
                                        fontSize: '0.9rem',
                                        lineHeight: '1.5',
                                        borderRadius: '1rem',
                                        margin: 0
                                    }}
                                    {...props}
                                >
                                    {String(children).replace(/\n$/, '')}
                                </SyntaxHighlighter>
                            </div>
                        ) : (
                            <code className={`${className} bg-muted text-muted-foreground px-1.5 py-0.5 rounded-md font-mono text-[0.9em]`} {...props}>
                                {children}
                            </code>
                        )
                    }
                }}
            >
                {content}
            </ReactMarkdown>
        </div>
    );
}
