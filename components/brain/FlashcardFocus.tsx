"use client";

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Brain, ArrowRight, Check } from 'lucide-react';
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
                        transition={{ duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
                        className="w-full h-full absolute inset-0"
                        onClick={() => !isFlipped && setIsFlipped(true)}
                    >
                        <div className={`
                            w-full h-full rounded-[2.5rem] border border-black/[0.04] p-8 md:p-14 flex flex-col relative overflow-hidden group cursor-pointer transition-all shadow-xl shadow-black/[0.02]
                            ${isFlipped ? 'bg-white' : 'bg-[#111] hover:shadow-2xl hover:shadow-black/10'}
                        `}>
                            {/* Content */}
                            <div className="relative z-10 flex-1 flex flex-col items-center justify-center text-center">
                                {!isFlipped ? (
                                    <>
                                        <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-[#CCFF00]/10 rounded-full blur-[120px] -mt-20 -mr-20 pointer-events-none" />
                                        
                                        <div className="w-20 h-20 bg-[#CCFF00] rounded-full flex items-center justify-center mb-10 text-[#111] group-hover:scale-110 transition-transform duration-500 shadow-xl shadow-[#CCFF00]/10">
                                            <Brain size={32} />
                                        </div>
                                        <div className="prose prose-invert prose-2xl max-w-3xl font-bold tracking-tight leading-[1.2]">
                                            <MarkdownContent content={card.question} isFlipped={isFlipped} />
                                        </div>
                                        <div className="mt-14 flex items-center gap-3 text-white/40 text-[12px] font-bold uppercase tracking-[0.2em] group-hover:text-[#CCFF00] transition-colors">
                                            <span>Press Space to Reveal</span>
                                            <ArrowRight size={16} className="group-hover:translate-x-2 transition-transform" />
                                        </div>
                                    </>
                                ) : (
                                    <div className="w-full h-full flex flex-col text-left">
                                        <div className="mb-8 pb-8 border-b border-black/[0.04]">
                                            <div className="text-[11px] font-bold text-[#111]/30 uppercase tracking-[0.2em] mb-3 flex items-center gap-2">
                                                <Brain size={14} className="text-[#111]/40" />
                                                Question
                                            </div>
                                            <div className="text-[#111] text-xl font-bold tracking-tight line-clamp-2 leading-[1.3]">{card.question}</div>
                                        </div>
                                        <div className="flex-1 overflow-y-auto pr-6 custom-scrollbar">
                                            <div className="text-[11px] font-bold text-[#111]/30 uppercase tracking-[0.2em] mb-6 flex items-center gap-2">
                                                <div className="w-5 h-5 rounded-full bg-[#CCFF00] flex items-center justify-center">
                                                    <Check size={12} className="text-[#111]" />
                                                </div>
                                                Answer
                                            </div>
                                            <div className={`prose max-w-none text-[#111]/90 font-medium leading-[1.7] ${
                                                card.answer.length < 100 ? 'prose-2xl font-bold tracking-tight' :
                                                card.answer.length < 300 ? 'prose-xl' :
                                                card.answer.length < 600 ? 'prose-lg' :
                                                'prose-base'
                                            }`}>
                                                <MarkdownContent content={card.answer} isFlipped={isFlipped} />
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
            <div className="h-20 mt-5">
                <AnimatePresence>
                    {isFlipped && (
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 10 }}
                            transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
                            className="grid grid-cols-4 gap-3 h-full"
                        >
                            <RatingButton label="Again" sub="1" color="bg-rose-50 text-rose-600 border-rose-100 hover:bg-rose-100" onClick={() => onRate(1)} />
                            <RatingButton label="Hard" sub="2" color="bg-orange-50 text-orange-600 border-orange-100 hover:bg-orange-100" onClick={() => onRate(3)} />
                            <RatingButton label="Good" sub="3" color="bg-[#111] text-white border-[#111] hover:bg-black shadow-lg shadow-black/10" onClick={() => onRate(4)} />
                            <RatingButton label="Easy" sub="4" color="bg-[#CCFF00] text-[#111] border-[#CCFF00] hover:bg-[#b3e600] shadow-lg shadow-[#CCFF00]/20" onClick={() => onRate(5)} />
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
}

function RatingButton({ label, sub, color, onClick }: any) {
    return (
        <button
            onClick={onClick}
            className={`
                h-full rounded-2xl border flex flex-col items-center justify-center gap-1 transition-all active:scale-95
                ${color}
            `}
        >
            <span className="text-[15px] font-bold tracking-tight">{label}</span>
            <span className="text-[10px] font-bold opacity-50 uppercase tracking-widest">Key: {sub}</span>
        </button>
    );
}

function MarkdownContent({ content, isFlipped }: { content: string, isFlipped: boolean }) {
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
                            customStyle={{ background: '#111', borderRadius: '1rem', border: '1px solid rgba(0,0,0,0.05)', marginTop: '1.5em', marginBottom: '1.5em' }}
                            {...props}
                        >
                            {String(children).replace(/\n$/, '')}
                        </SyntaxHighlighter>
                    ) : (
                        <code className={`px-1.5 py-0.5 rounded font-mono text-[0.9em] font-semibold ${isFlipped ? 'bg-black/[0.04] text-[#111]' : 'bg-white/10 text-[#CCFF00]'}`} {...props}>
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
