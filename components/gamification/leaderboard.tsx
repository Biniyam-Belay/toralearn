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
        <div className="w-full max-w-2xl mx-auto bg-[#111] rounded-2xl shadow-2xl border border-white/5 overflow-hidden">
            <div className="bg-gradient-to-r from-[#FF4D29]/20 to-[#FF4D29]/5 p-8 text-center border-b border-white/5 relative overflow-hidden">
                <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-20"></div>
                <div className="relative z-10">
                    <h2 className="text-3xl font-bold text-white flex items-center justify-center gap-3 mb-2">
                        <Trophy className="w-8 h-8 text-[#FF4D29]" />
                        Global Top 10
                    </h2>
                    <p className="text-gray-400">Top learners this week</p>
                </div>
            </div>

            <div className="divide-y divide-white/5">
                {users.map((user, index) => {
                    const isCurrentUser = user.clerkId === currentUserId;

                    return (
                        <motion.div
                            key={user.id}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.1 }}
                            className={`flex items-center p-5 transition-colors group relative ${isCurrentUser
                                ? 'bg-[#FF4D29]/10 hover:bg-[#FF4D29]/15 border-l-4 border-[#FF4D29]'
                                : 'hover:bg-white/5 border-l-4 border-transparent'
                                }`}
                        >
                            <div className={`w-12 text-center font-bold text-lg ${index === 0 ? 'text-[#FFD700]' :
                                index === 1 ? 'text-[#C0C0C0]' :
                                    index === 2 ? 'text-[#CD7F32]' :
                                        'text-gray-500'
                                }`}>
                                {index + 1}
                            </div>

                            <div className="flex-1 flex items-center gap-4">
                                <div className={`w-12 h-12 rounded-full flex items-center justify-center text-lg overflow-hidden border-2 ${index === 0 ? 'border-[#FFD700] bg-[#FFD700]/10' :
                                    index === 1 ? 'border-[#C0C0C0] bg-[#C0C0C0]/10' :
                                        index === 2 ? 'border-[#CD7F32] bg-[#CD7F32]/10' :
                                            'border-white/10 bg-white/5'
                                    }`}>
                                    {index === 0 && <Crown className="w-6 h-6 text-[#FFD700]" />}
                                    {index === 1 && <Medal className="w-6 h-6 text-[#C0C0C0]" />}
                                    {index === 2 && <Medal className="w-6 h-6 text-[#CD7F32]" />}
                                    {index > 2 && (
                                        user.avatarUrl ? (
                                            <img src={user.avatarUrl} alt={user.name || 'User'} className="w-full h-full object-cover" />
                                        ) : (
                                            <span className="text-gray-400 font-bold">{(user.name?.[0] || user.email.charAt(0)).toUpperCase()}</span>
                                        )
                                    )}
                                </div>

                                <div>
                                    <div className="font-bold text-white text-lg flex items-center gap-2">
                                        {user.name || user.email.split('@')[0]}
                                        {isCurrentUser && (
                                            <span className="text-xs bg-[#FF4D29] text-white px-1.5 py-0.5 rounded font-bold">YOU</span>
                                        )}
                                        {user.tier === 'pro' && (
                                            <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-[#FF4D29]/20 text-[#FF4D29] border border-[#FF4D29]/20">
                                                PRO
                                            </span>
                                        )}
                                    </div>
                                    <div className="text-sm text-gray-500">Level {Math.floor(user.xp / 1000) + 1}</div>
                                </div>
                            </div>

                            <div className="font-bold text-[#FF4D29] text-lg tabular-nums">
                                {user.xp.toLocaleString()} XP
                            </div>
                        </motion.div>
                    );
                })}
            </div>
        </div>
    );
}
