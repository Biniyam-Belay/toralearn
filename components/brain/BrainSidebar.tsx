"use client";

import React from 'react';
import { motion } from 'framer-motion';
import { Brain, TrendingUp, Clock, Target, Zap, Plus } from 'lucide-react';

interface BrainSidebarProps {
    stats: any;
    userStats: any;
    sessionProgress: number;
    onGenerateCustom: () => void;
    decks: any[];
    selectedDeckId: number | null;
    onSelectDeck: (deckId: number | null) => void;
}

export function BrainSidebar({ stats, userStats, sessionProgress, onGenerateCustom, decks, selectedDeckId, onSelectDeck }: BrainSidebarProps) {
    return (
        <div className="h-full flex flex-col gap-6">
            {/* Profile / Level */}
            <div className="bg-[#111] border border-white/5 rounded-2xl p-6 relative overflow-hidden group">
                <div className="absolute inset-0 bg-gradient-to-br from-[#FF4D29]/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="flex items-center gap-4 relative z-10">
                    <div className="w-12 h-12 bg-[#FF4D29] rounded-xl flex items-center justify-center text-white shadow-lg shadow-[#FF4D29]/20">
                        <Brain size={24} />
                    </div>
                    <div>
                        <h3 className="font-bold text-white">{userStats?.name || 'Loading...'}</h3>
                        <p className="text-xs text-white/40">
                            Level {userStats?.level || 1} {userStats?.title || 'Apprentice'}
                        </p>
                    </div>
                </div>
            </div>

            {/* Decks List */}
            <div className="flex-1 overflow-y-auto min-h-0">
                <h4 className="text-xs font-bold text-white/40 uppercase tracking-wider mb-4">Your Decks</h4>
                <div className="space-y-2">
                    <button
                        onClick={() => onSelectDeck(null)}
                        className={`w-full text-left px-4 py-3 rounded-xl transition-all flex items-center justify-between group ${selectedDeckId === null ? 'bg-white/10 text-white' : 'text-white/40 hover:text-white hover:bg-white/5'}`}
                    >
                        <span className="font-medium">All Cards</span>
                        {selectedDeckId === null && <div className="w-1.5 h-1.5 rounded-full bg-[#FF4D29]" />}
                    </button>

                    {decks.map((deck) => (
                        <button
                            key={deck.id}
                            onClick={() => onSelectDeck(deck.id)}
                            className={`w-full text-left px-4 py-3 rounded-xl transition-all flex items-center justify-between group ${selectedDeckId === deck.id ? 'bg-white/10 text-white' : 'text-white/40 hover:text-white hover:bg-white/5'}`}
                        >
                            <span className="truncate">{deck.title}</span>
                            {selectedDeckId === deck.id && <div className="w-1.5 h-1.5 rounded-full bg-[#FF4D29]" />}
                        </button>
                    ))}
                </div>
            </div>

            {/* Session Progress */}
            <div className="bg-[#111] border border-white/5 rounded-2xl p-6">
                <h4 className="text-xs font-bold text-white/40 uppercase tracking-wider mb-4">Session Progress</h4>
                <div className="relative w-full aspect-square max-w-[150px] mx-auto mb-4">
                    <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                        <circle
                            cx="50" cy="50" r="45"
                            fill="none"
                            stroke="#ffffff"
                            strokeWidth="8"
                            strokeOpacity="0.05"
                        />
                        <motion.circle
                            cx="50" cy="50" r="45"
                            fill="none"
                            stroke="#FF4D29"
                            strokeWidth="8"
                            strokeLinecap="round"
                            initial={{ pathLength: 0 }}
                            animate={{ pathLength: sessionProgress }}
                            transition={{ duration: 0.5, ease: "easeOut" }}
                            style={{ pathLength: sessionProgress }}
                            strokeDasharray="1 1"
                        />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center flex-col">
                        <span className="text-3xl font-bold text-white">{Math.round(sessionProgress * 100)}%</span>
                        <span className="text-[10px] text-white/40 uppercase">Complete</span>
                    </div>
                </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-2 gap-3">
                <StatCard icon={Target} label="Accuracy" value={`${stats?.accuracy || 0}%`} color="emerald" />
                <StatCard icon={Zap} label="Streak" value={`${userStats?.currentStreak || 0} Days`} color="orange" />
                <StatCard icon={Clock} label="Time" value="14m" color="blue" />
                <StatCard icon={TrendingUp} label="XP" value={`+${userStats?.totalXp || 0}`} color="purple" />
            </div>

            {/* Actions */}
            <button
                onClick={onGenerateCustom}
                className="w-full py-4 bg-white/5 hover:bg-white/10 border border-white/5 rounded-2xl text-white/60 hover:text-white transition-all flex items-center justify-center gap-2 group"
            >
                <Plus size={18} className="group-hover:rotate-90 transition-transform" />
                <span className="font-medium">New Deck</span>
            </button>
        </div>
    );
}

function StatCard({ icon: Icon, label, value, color }: any) {
    const colors: any = {
        emerald: "text-emerald-500 bg-emerald-500/10 border-emerald-500/20",
        orange: "text-orange-500 bg-orange-500/10 border-orange-500/20",
        blue: "text-blue-500 bg-blue-500/10 border-blue-500/20",
        purple: "text-purple-500 bg-purple-500/10 border-purple-500/20",
    };

    return (
        <div className={`p-3 rounded-xl border ${colors[color]} flex flex-col items-center justify-center text-center`}>
            <Icon size={16} className="mb-1 opacity-80" />
            <div className="text-lg font-bold leading-none mb-1">{value}</div>
            <div className="text-[10px] opacity-60 uppercase tracking-wide">{label}</div>
        </div>
    );
}
