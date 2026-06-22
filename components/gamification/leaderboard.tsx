'use client';

import { motion } from 'framer-motion';
import { Trophy, Medal, Crown } from 'lucide-react';

interface LeaderboardUser {
    id: number;
    clerkId: string;
    email: string;
    xp: number;
    tier: string;
    name?: string | null;
    avatarUrl?: string | null;
}

interface LeaderboardProps {
    users: LeaderboardUser[];
    currentUserId?: string;
}

export function Leaderboard({ users, currentUserId }: LeaderboardProps) {
    return (
        <div className="w-full max-w-3xl mx-auto bg-white rounded-[2rem] border border-black/[0.04] overflow-hidden shadow-2xl shadow-black/[0.02]">
            
            {/* Header */}
            <div className="bg-black/[0.02] p-8 text-center border-b border-black/[0.04] relative overflow-hidden">
                <div className="relative z-10">
                    <h2 className="text-[2rem] font-bold text-[#111] flex items-center justify-center gap-3 mb-2 tracking-tight">
                        <div className="w-10 h-10 rounded-full bg-[#CCFF00] flex items-center justify-center">
                            <Trophy className="w-5 h-5 text-[#111]" />
                        </div>
                        Global Top 10
                    </h2>
                    <p className="text-[13px] text-[#111]/60 font-medium">Top learners this week</p>
                </div>
            </div>

            {/* List */}
            <div className="divide-y divide-black/[0.04]">
                {users.map((user, index) => {
                    const isCurrentUser = user.clerkId === currentUserId;

                    return (
                        <motion.div
                            key={user.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.05, ease: [0.23, 1, 0.32, 1] }}
                            className={`flex items-center p-5 sm:px-8 transition-colors group relative ${
                                isCurrentUser
                                    ? 'bg-[#CCFF00]/10 hover:bg-[#CCFF00]/20'
                                    : 'hover:bg-black/[0.02]'
                            }`}
                        >
                            {/* Current User left indicator */}
                            {isCurrentUser && (
                                <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-[#CCFF00]" />
                            )}

                            {/* Rank */}
                            <div className={`w-10 text-center font-bold text-lg mr-2 ${
                                index === 0 ? 'text-[#eab308]' :
                                index === 1 ? 'text-[#94a3b8]' :
                                index === 2 ? 'text-[#b45309]' :
                                'text-[#111]/30'
                            }`}>
                                {index + 1}
                            </div>

                            {/* Avatar & Name */}
                            <div className="flex-1 flex items-center gap-4">
                                <div className={`w-12 h-12 rounded-full flex items-center justify-center text-lg overflow-hidden border-2 ${
                                    index === 0 ? 'border-[#eab308] bg-[#eab308]/10' :
                                    index === 1 ? 'border-[#94a3b8] bg-[#94a3b8]/10' :
                                    index === 2 ? 'border-[#b45309] bg-[#b45309]/10' :
                                    'border-black/[0.04] bg-black/[0.02]'
                                }`}>
                                    {index === 0 && <Crown className="w-5 h-5 text-[#eab308]" />}
                                    {index === 1 && <Medal className="w-5 h-5 text-[#94a3b8]" />}
                                    {index === 2 && <Medal className="w-5 h-5 text-[#b45309]" />}
                                    {index > 2 && (
                                        user.avatarUrl ? (
                                            <img src={user.avatarUrl} alt={user.name || 'User'} className="w-full h-full object-cover" />
                                        ) : (
                                            <span className="text-[#111]/50 font-bold text-sm">{(user.name?.[0] || user.email.charAt(0)).toUpperCase()}</span>
                                        )
                                    )}
                                </div>

                                <div>
                                    <div className="font-bold text-[#111] text-[15px] flex items-center gap-2 tracking-tight">
                                        {user.name || user.email.split('@')[0]}
                                        {isCurrentUser && (
                                            <span className="text-[9px] bg-[#111] text-white px-1.5 py-0.5 rounded font-bold tracking-wider">YOU</span>
                                        )}
                                        {user.tier === 'pro' && (
                                            <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-bold bg-[#CCFF00] text-[#111] tracking-wider">
                                                PRO
                                            </span>
                                        )}
                                    </div>
                                    <div className="text-[12px] text-[#111]/60 font-medium">Level {Math.floor(user.xp / 1000) + 1}</div>
                                </div>
                            </div>

                            {/* XP */}
                            <div className="font-bold text-[#111] text-base tracking-tight text-right">
                                {user.xp.toLocaleString()} <span className="text-[#111]/40 text-[11px] uppercase tracking-wider ml-1">XP</span>
                            </div>
                        </motion.div>
                    );
                })}
            </div>
        </div>
    );
}
