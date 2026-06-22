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
        <div className="h-full flex flex-col gap-5">
            {/* Profile / Level */}
            <div className="card-hover bg-white border border-black/[0.04] rounded-[1.5rem] p-6 relative overflow-hidden group">
                <div className="absolute inset-0 bg-gradient-to-br from-[#CCFF00]/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <div className="flex items-center gap-4 relative z-10">
                    <div className="w-12 h-12 bg-[#111] rounded-full flex items-center justify-center text-[#CCFF00] shadow-xl shadow-black/5">
                        <Brain size={20} />
                    </div>
                    <div>
                        <h3 className="font-bold text-[#111] tracking-tight text-[15px]">{userStats?.name || 'Loading...'}</h3>
                        <p className="text-[12px] font-medium text-[#111]/60">
                            Level {userStats?.level || 1} {userStats?.title || 'Apprentice'}
                        </p>
                    </div>
                </div>
            </div>

            {/* Decks List */}
            <div className="flex-1 overflow-y-auto min-h-0 custom-scrollbar pr-2">
                <h4 className="text-[10px] font-bold text-[#111]/40 uppercase tracking-[0.15em] mb-4 pl-2">Your Decks</h4>
                <div className="space-y-1.5">
                    <button
                        onClick={() => onSelectDeck(null)}
                        className={`w-full text-left px-5 py-3.5 rounded-2xl transition-all flex items-center justify-between group font-semibold text-[13px] ${
                            selectedDeckId === null 
                            ? 'bg-[#111] text-[#CCFF00]' 
                            : 'bg-white text-[#111]/70 hover:text-[#111] hover:bg-black/[0.02] border border-black/[0.04]'
                        }`}
                    >
                        <span>All Cards</span>
                        {selectedDeckId === null && <div className="w-1.5 h-1.5 rounded-full bg-[#CCFF00]" />}
                    </button>

                    {decks.map((deck) => (
                        <button
                            key={deck.id}
                            onClick={() => onSelectDeck(deck.id)}
                            className={`w-full text-left px-5 py-3.5 rounded-2xl transition-all flex items-center justify-between group font-semibold text-[13px] ${
                                selectedDeckId === deck.id 
                                ? 'bg-[#111] text-[#CCFF00]' 
                                : 'bg-white text-[#111]/70 hover:text-[#111] hover:bg-black/[0.02] border border-black/[0.04]'
                            }`}
                        >
                            <span className="truncate pr-4">{deck.title}</span>
                            {selectedDeckId === deck.id && <div className="w-1.5 h-1.5 rounded-full bg-[#CCFF00] shrink-0" />}
                        </button>
                    ))}
                </div>
            </div>

            {/* Session Progress */}
            <div className="bg-white border border-black/[0.04] rounded-[1.5rem] p-6">
                <h4 className="text-[10px] font-bold text-[#111]/40 uppercase tracking-[0.15em] mb-5 text-center">Session Progress</h4>
                <div className="relative w-full aspect-square max-w-[120px] mx-auto mb-2">
                    <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                        <circle
                            cx="50" cy="50" r="45"
                            fill="none"
                            stroke="#111111"
                            strokeWidth="8"
                            strokeOpacity="0.05"
                        />
                        <motion.circle
                            cx="50" cy="50" r="45"
                            fill="none"
                            stroke="#CCFF00"
                            strokeWidth="8"
                            strokeLinecap="round"
                            initial={{ pathLength: 0 }}
                            animate={{ pathLength: sessionProgress }}
                            transition={{ duration: 0.8, ease: [0.23, 1, 0.32, 1] }}
                            style={{ pathLength: sessionProgress }}
                            strokeDasharray="1 1"
                        />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center flex-col">
                        <span className="text-2xl font-bold text-[#111] tracking-tight">{Math.round(sessionProgress * 100)}%</span>
                        <span className="text-[9px] font-bold tracking-wider text-[#111]/50 uppercase mt-0.5">Complete</span>
                    </div>
                </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-2 gap-3">
                <StatCard icon={Target} label="Accuracy" value={`${stats?.accuracy || 0}%`} color="bg-white text-[#111] border-black/[0.04]" />
                <StatCard icon={Zap} label="Streak" value={`${userStats?.currentStreak || 0}d`} color="bg-white text-[#111] border-black/[0.04]" />
                <StatCard icon={Clock} label="Time" value="14m" color="bg-[#111] text-[#CCFF00] border-[#111]" />
                <StatCard icon={TrendingUp} label="XP" value={`+${userStats?.totalXp || 0}`} color="bg-white text-[#111] border-black/[0.04]" />
            </div>

            {/* Actions */}
            <button
                onClick={onGenerateCustom}
                className="w-full py-4 bg-white hover:bg-black/[0.02] border border-black/[0.04] rounded-full text-[#111] transition-all flex items-center justify-center gap-2 group font-bold text-[13px] active:scale-[0.98]"
            >
                <div className="w-6 h-6 rounded-full bg-[#CCFF00] flex items-center justify-center group-hover:rotate-90 transition-transform duration-300">
                    <Plus size={14} className="text-[#111]" />
                </div>
                <span>New Deck</span>
            </button>
        </div>
    );
}

function StatCard({ icon: Icon, label, value, color }: any) {
    return (
        <div className={`p-4 rounded-2xl border ${color} flex flex-col items-center justify-center text-center shadow-sm`}>
            <Icon size={16} className="mb-2 opacity-60" />
            <div className="text-xl font-bold tracking-tight leading-none mb-1.5">{value}</div>
            <div className="text-[9px] font-bold opacity-40 uppercase tracking-[0.2em]">{label}</div>
        </div>
    );
}
