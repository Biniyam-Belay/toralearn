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
        <div className="h-full flex flex-col bg-[#111] border border-white/5 rounded-2xl overflow-hidden">
            {/* Header */}
            <div className="p-4 border-b border-white/5 flex items-center gap-3 bg-[#151515]">
                <div className="w-8 h-8 rounded-lg bg-[#FF4D29]/10 flex items-center justify-center text-[#FF4D29]">
                    <Sparkles size={16} />
                </div>
                <div>
                    <h3 className="text-sm font-bold text-white">AI Tutor</h3>
                    <div className="flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        <span className="text-[10px] text-white/40 uppercase tracking-wider">Online</span>
                    </div>
                </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 no-scrollbar">
                {messages.map((msg, i) => (
                    <div key={i} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-1 ${msg.role === 'user' ? 'bg-[#FF4D29] text-white' : 'bg-white/10 text-white/60'}`}>
                            {msg.role === 'user' ? <User size={12} /> : <Sparkles size={12} />}
                        </div>
                        <div className={`max-w-[85%] text-sm p-3 rounded-2xl ${msg.role === 'user' ? 'bg-[#FF4D29]/10 text-white border border-[#FF4D29]/20 rounded-tr-sm' : 'bg-white/5 text-gray-300 rounded-tl-sm'}`}>
                            <ReactMarkdown>{msg.content}</ReactMarkdown>
                        </div>
                    </div>
                ))}
                {isLoading && (
                    <div className="flex gap-3">
                        <div className="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center shrink-0 mt-1">
                            <Sparkles size={12} />
                        </div>
                        <div className="bg-white/5 px-3 py-2 rounded-2xl rounded-tl-sm">
                            <Loader2 size={14} className="animate-spin text-white/40" />
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <form onSubmit={handleSubmit} className="p-3 border-t border-white/5 bg-[#151515]">
                <div className="relative">
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Ask about this card..."
                        className="w-full bg-[#0A0A0A] border border-white/10 rounded-xl py-3 pl-4 pr-12 text-sm text-white focus:outline-none focus:border-[#FF4D29]/50 transition-colors placeholder:text-white/20"
                    />
                    <button
                        type="submit"
                        disabled={!input.trim() || isLoading}
                        className="absolute right-1.5 top-1.5 p-1.5 bg-[#FF4D29] text-white rounded-lg hover:bg-[#FF4D29]/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                        <Send size={14} />
                    </button>
                </div>
            </form>
        </div>
    );
}
