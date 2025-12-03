'use client';

import { motion } from 'framer-motion';
import { Trophy, Medal, Crown } from 'lucide-react';

interface LeaderboardUser {
    id: number;
    email: string;
    xp: number;
    tier: string;
    name?: string | null;
    avatarUrl?: string | null;
}

interface LeaderboardProps {
    users: LeaderboardUser[];
}

export function Leaderboard({ users }: LeaderboardProps) {
    return (
        <div className="w-full max-w-2xl mx-auto bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="bg-indigo-600 p-6 text-center">
                <h2 className="text-2xl font-bold text-white flex items-center justify-center gap-2">
                    <Trophy className="w-8 h-8 text-yellow-300" />
                    Global Leaderboard
                </h2>
                <p className="text-indigo-100 mt-2">Top learners this week</p>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {users.map((user, index) => (
                    <motion.div
                        key={user.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="flex items-center p-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                    >
                        <div className="w-12 text-center font-bold text-slate-400">
                            {index + 1}
                        </div>

                        <div className="flex-1 flex items-center gap-4">
                            <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-lg overflow-hidden">
                                {index === 0 && <Crown className="w-6 h-6 text-yellow-500" />}
                                {index === 1 && <Medal className="w-6 h-6 text-slate-400" />}
                                {index === 2 && <Medal className="w-6 h-6 text-amber-600" />}
                                {index > 2 && (
                                    user.avatarUrl ? (
                                        <img src={user.avatarUrl} alt={user.name || 'User'} className="w-full h-full object-cover" />
                                    ) : (
                                        <span className="text-slate-500 font-medium">{(user.name?.[0] || user.email.charAt(0)).toUpperCase()}</span>
                                    )
                                )}
                            </div>

                            <div>
                                <div className="font-medium text-slate-900 dark:text-white">
                                    {user.name || user.email.split('@')[0]}
                                    {user.tier === 'pro' && (
                                        <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200">
                                            PRO
                                        </span>
                                    )}
                                </div>
                                <div className="text-sm text-slate-500">Level {Math.floor(user.xp / 1000) + 1}</div>
                            </div>
                        </div>

                        <div className="font-bold text-indigo-600 dark:text-indigo-400">
                            {user.xp.toLocaleString()} XP
                        </div>
                    </motion.div>
                ))}
            </div>
        </div>
    );
}
