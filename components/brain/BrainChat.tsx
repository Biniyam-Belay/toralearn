"use client";

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Sparkles, User, Loader2 } from 'lucide-react';
import { readStreamableValue } from '@ai-sdk/rsc';
import { chatWithAI } from '@/app/actions';
import ReactMarkdown from 'react-markdown';

interface BrainChatProps {
    currentCard: any;
}

export function BrainChat({ currentCard }: BrainChatProps) {
    const [messages, setMessages] = useState<{ role: 'user' | 'assistant', content: string }[]>([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    // Initial greeting when card changes
    useEffect(() => {
        if (currentCard) {
            setMessages([{
                role: 'assistant',
                content: `I'm ready to help with this card about **${currentCard.question.slice(0, 30)}...**`
            }]);
        }
    }, [currentCard]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim() || isLoading) return;

        const userMsg = input;
        setInput('');
        setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
        setIsLoading(true);

        try {
            const context = currentCard ? `Current Flashcard:\nQuestion: ${currentCard.question}\nAnswer: ${currentCard.answer}` : '';
            const { text } = await chatWithAI([...messages, { role: 'user', content: userMsg }], context);

            let assistantMsg = '';
            setMessages(prev => [...prev, { role: 'assistant', content: '' }]);

            for await (const chunk of readStreamableValue(text)) {
                if (chunk) {
                    assistantMsg += chunk;
                    setMessages(prev => {
                        const newMsgs = [...prev];
                        newMsgs[newMsgs.length - 1].content = assistantMsg;
                        return newMsgs;
                    });
                }
            }
        } catch (error) {
            console.error(error);
            setMessages(prev => [...prev, { role: 'assistant', content: "Sorry, I'm having trouble connecting to the neural network." }]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="h-full flex flex-col bg-white border border-black/[0.04] rounded-[1.5rem] overflow-hidden shadow-xl shadow-black/[0.02]">
            {/* Header */}
            <div className="p-4 border-b border-black/[0.04] flex items-center gap-3 bg-black/[0.01]">
                <div className="w-8 h-8 rounded-[8px] bg-[#CCFF00] flex items-center justify-center text-[#111]">
                    <Sparkles size={16} />
                </div>
                <div>
                    <h3 className="text-sm font-bold text-[#111]">AI Tutor</h3>
                    <div className="flex items-center gap-1.5 mt-0.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#111] animate-pulse" />
                        <span className="text-[10px] font-bold text-[#111]/40 uppercase tracking-widest">Online</span>
                    </div>
                </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 no-scrollbar bg-white">
                {messages.map((msg, i) => (
                    <div key={i} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-1 ${msg.role === 'user' ? 'bg-[#111] text-[#CCFF00]' : 'bg-black/[0.04] text-[#111]'}`}>
                            {msg.role === 'user' ? <User size={14} /> : <Sparkles size={14} />}
                        </div>
                        <div className={`max-w-[85%] text-[13px] font-medium leading-relaxed p-4 rounded-2xl ${msg.role === 'user' ? 'bg-black/[0.03] text-[#111] rounded-tr-sm border border-black/[0.04]' : 'bg-white border border-black/[0.06] shadow-sm text-[#111] rounded-tl-sm'}`}>
                            <ReactMarkdown>{msg.content}</ReactMarkdown>
                        </div>
                    </div>
                ))}
                {isLoading && (
                    <div className="flex gap-3">
                        <div className="w-8 h-8 rounded-full bg-black/[0.04] flex items-center justify-center shrink-0 mt-1">
                            <Sparkles size={14} className="text-[#111]" />
                        </div>
                        <div className="bg-white border border-black/[0.06] shadow-sm px-4 py-3 rounded-2xl rounded-tl-sm">
                            <Loader2 size={16} className="animate-spin text-[#111]/40" />
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <form onSubmit={handleSubmit} className="p-4 border-t border-black/[0.04] bg-black/[0.01]">
                <div className="relative">
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Ask about this card..."
                        className="w-full bg-white border border-black/[0.06] shadow-sm rounded-xl py-3.5 pl-4 pr-12 text-[13px] font-medium text-[#111] focus:outline-none focus:border-[#111]/20 transition-colors placeholder:text-[#111]/30"
                    />
                    <button
                        type="submit"
                        disabled={!input.trim() || isLoading}
                        className="absolute right-2 top-2 p-2 bg-[#111] text-[#CCFF00] rounded-lg hover:scale-105 active:scale-95 disabled:opacity-50 disabled:hover:scale-100 disabled:cursor-not-allowed transition-all"
                    >
                        <Send size={14} />
                    </button>
                </div>
            </form>
        </div>
    );
}
