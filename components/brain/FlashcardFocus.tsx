"use client";

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Brain, ArrowRight, Check, RotateCcw } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';

interface FlashcardFocusProps {
    card: any;
    onRate: (rating: number) => void;
}

export function FlashcardFocus({ card, onRate }: FlashcardFocusProps) {
    const [isFlipped, setIsFlipped] = useState(false);

    // Reset flip state when card changes
    useEffect(() => {
        setIsFlipped(false);
    }, [card]);

    // Keyboard shortcuts
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.code === 'Space') {
                if (!isFlipped) {
                    e.preventDefault(); // Prevent scrolling
                    setIsFlipped(true);
                }
            } else if (isFlipped) {
                if (e.key === '1') onRate(1);
                if (e.key === '2') onRate(3);
                if (e.key === '3') onRate(4);
                if (e.key === '4') onRate(5);
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isFlipped, onRate]);

    return (
        <div className="h-full flex flex-col">
            {/* Card Area */}
            <div className="flex-1 relative perspective-1000">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={card.id + (isFlipped ? '-flipped' : '')}
                        initial={{ rotateX: -10, opacity: 0, scale: 0.95 }}
                        animate={{ rotateX: 0, opacity: 1, scale: 1 }}
                        exit={{ rotateX: 10, opacity: 0, scale: 0.95 }}
                        transition={{ duration: 0.4, ease: "backOut" }}
                        className="w-full h-full absolute inset-0"
                        onClick={() => !isFlipped && setIsFlipped(true)}
                    >
                        <div className={`
                            w-full h-full rounded-3xl border border-white/10 p-8 md:p-12 flex flex-col relative overflow-hidden group cursor-pointer transition-all
                            ${isFlipped ? 'bg-[#111]' : 'bg-gradient-to-br from-[#111] to-[#0A0A0A] hover:border-[#FF4D29]/30'}
                        `}>
                            {/* Background Effects */}
                            <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-5 pointer-events-none" />
                            {!isFlipped && (
                                <div className="absolute inset-0 bg-gradient-to-br from-[#FF4D29]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                            )}

                            {/* Content */}
                            <div className="relative z-10 flex-1 flex flex-col items-center justify-center text-center">
                                {!isFlipped ? (
                                    <>
                                        <div className="w-16 h-16 bg-[#FF4D29]/10 rounded-2xl flex items-center justify-center mb-8 text-[#FF4D29] group-hover:scale-110 transition-transform duration-500">
                                            <Brain size={32} />
                                        </div>
                                        <div className="prose prose-invert prose-lg max-w-2xl">
                                            <MarkdownContent content={card.question} />
                                        </div>
                                        <div className="mt-12 flex items-center gap-2 text-white/40 text-sm font-medium uppercase tracking-widest group-hover:text-[#FF4D29] transition-colors">
                                            <span>Press Space to Reveal</span>
                                            <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                                        </div>
                                    </>
                                ) : (
                                    <div className="w-full h-full flex flex-col text-left">
                                        <div className="mb-6 pb-6 border-b border-white/5">
                                            <div className="text-xs font-bold text-white/40 uppercase tracking-wider mb-2">Question</div>
                                            <div className="text-white/80 text-sm line-clamp-2">{card.question}</div>
                                        </div>
                                        <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
                                            <div className="text-xs font-bold text-[#FF4D29] uppercase tracking-wider mb-4 flex items-center gap-2">
                                                <Check size={14} /> Answer
                                            </div>
                                            <div className={`prose prose-invert max-w-none ${card.answer.length < 100 ? 'prose-xl leading-relaxed' :
                                                    card.answer.length < 300 ? 'prose-lg leading-relaxed' :
                                                        card.answer.length < 600 ? 'prose-base' :
                                                            'prose-sm'
                                                }`}>
                                                <MarkdownContent content={card.answer} />
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </motion.div>
                </AnimatePresence>
            </div>

            {/* Controls */}
            <div className="h-24 mt-6">
                <AnimatePresence>
                    {isFlipped && (
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 20 }}
                            className="grid grid-cols-4 gap-4 h-full"
                        >
                            <RatingButton label="Again" sub="1" color="rose" onClick={() => onRate(1)} />
                            <RatingButton label="Hard" sub="2" color="orange" onClick={() => onRate(3)} />
                            <RatingButton label="Good" sub="3" color="blue" onClick={() => onRate(4)} />
                            <RatingButton label="Easy" sub="4" color="emerald" onClick={() => onRate(5)} />
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
}

function RatingButton({ label, sub, color, onClick }: any) {
    const colors: any = {
        rose: "hover:bg-rose-500/20 hover:border-rose-500/50 text-rose-500",
        orange: "hover:bg-orange-500/20 hover:border-orange-500/50 text-orange-500",
        blue: "hover:bg-blue-500/20 hover:border-blue-500/50 text-blue-500",
        emerald: "hover:bg-emerald-500/20 hover:border-emerald-500/50 text-emerald-500",
    };

    return (
        <button
            onClick={onClick}
            className={`
                h-full rounded-2xl bg-[#111] border border-white/10 flex flex-col items-center justify-center gap-1 transition-all hover:scale-105 active:scale-95
                ${colors[color]}
            `}
        >
            <span className="text-lg font-bold">{label}</span>
            <span className="text-[10px] font-mono opacity-50 bg-white/5 px-2 py-0.5 rounded">Key: {sub}</span>
        </button>
    );
}

function MarkdownContent({ content }: { content: string }) {
    return (
        <ReactMarkdown
            components={{
                code({ node, inline, className, children, ...props }: any) {
                    const match = /language-(\w+)/.exec(className || '')
                    return !inline && match ? (
                        <SyntaxHighlighter
                            style={vscDarkPlus}
                            language={match[1]}
                            PreTag="div"
                            customStyle={{ background: '#050505', borderRadius: '0.75rem', border: '1px solid rgba(255,255,255,0.1)' }}
                            {...props}
                        >
                            {String(children).replace(/\n$/, '')}
                        </SyntaxHighlighter>
                    ) : (
                        <code className="bg-white/10 text-[#FF4D29] px-1.5 py-0.5 rounded font-mono text-sm" {...props}>
                            {children}
                        </code>
                    )
                }
            }}
        >
            {content}
        </ReactMarkdown>
    );
}
