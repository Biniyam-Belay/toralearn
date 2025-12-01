'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Trophy, Flame, Zap, Target, ArrowLeft, Activity, Calendar } from 'lucide-react';
import Link from 'next/link';
import { getUserStats } from '../actions';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { createClient } from '@/lib/supabase/client';

interface Stats {
    totalXp: number;
    lessonsCompleted: number;
    cardsReviewed: number;
    currentStreak: number;
    heatmap: Record<string, number>;
}

export default function AnalyticsPage() {
    const [stats, setStats] = useState<Stats | null>(null);
    const [user, setUser] = useState<any>(null);

    useEffect(() => {
        getUserStats().then(setStats);
        const supabase = createClient();
        supabase.auth.getUser().then(({ data }) => setUser(data.user));
    }, []);

    if (!stats) {
        return (
            <div className="min-h-screen bg-[#FAFAFA] flex items-center justify-center">
                <div className="animate-pulse text-slate-400 font-medium">Loading Analytics...</div>
            </div>
        );
    }

    // Generate last 365 days for heatmap
    const days = [];
    const today = new Date();
    for (let i = 364; i >= 0; i--) {
        const d = new Date(today);
        d.setDate(d.getDate() - i);
        const dateStr = d.toISOString().split('T')[0];
        days.push({
            date: dateStr,
            count: stats.heatmap[dateStr] || 0,
        });
    }

    return (
        <div className="min-h-screen bg-[#FAFAFA] text-slate-900 font-sans selection:bg-black selection:text-white flex flex-col">
            <Navbar user={user} />

            <main className="flex-1 w-full max-w-5xl mx-auto px-6 py-16">

                {/* Header */}
                <header className="mb-20 animate-in fade-in slide-in-from-bottom-4 duration-700">
                    <h1 className="text-5xl md:text-6xl font-medium tracking-tighter text-black mb-4">
                        Analytics.
                    </h1>
                    <p className="text-xl text-slate-500 font-light max-w-2xl leading-relaxed">
                        Track your learning velocity, consistency, and retention metrics over time.
                    </p>
                </header>

                {/* Key Metrics - Minimal Grid */}
                <section className="grid grid-cols-2 md:grid-cols-4 gap-12 mb-24 animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-100 border-b border-slate-100 pb-12">
                    <div className="group">
                        <div className="flex items-center gap-2 text-slate-400 mb-2 text-sm font-medium uppercase tracking-wider">
                            <Flame size={14} />
                            <span>Streak</span>
                        </div>
                        <div className="text-4xl md:text-5xl font-medium text-black group-hover:text-orange-600 transition-colors">
                            {stats.currentStreak}
                        </div>
                        <div className="text-sm text-slate-400 mt-1">Days active</div>
                    </div>

                    <div className="group">
                        <div className="flex items-center gap-2 text-slate-400 mb-2 text-sm font-medium uppercase tracking-wider">
                            <Zap size={14} />
                            <span>Total XP</span>
                        </div>
                        <div className="text-4xl md:text-5xl font-medium text-black group-hover:text-indigo-600 transition-colors">
                            {(stats.totalXp / 1000).toFixed(1)}k
                        </div>
                        <div className="text-sm text-slate-400 mt-1">Experience points</div>
                    </div>

                    <div className="group">
                        <div className="flex items-center gap-2 text-slate-400 mb-2 text-sm font-medium uppercase tracking-wider">
                            <Target size={14} />
                            <span>Lessons</span>
                        </div>
                        <div className="text-4xl md:text-5xl font-medium text-black group-hover:text-emerald-600 transition-colors">
                            {stats.lessonsCompleted}
                        </div>
                        <div className="text-sm text-slate-400 mt-1">Completed modules</div>
                    </div>

                    <div className="group">
                        <div className="flex items-center gap-2 text-slate-400 mb-2 text-sm font-medium uppercase tracking-wider">
                            <Activity size={14} />
                            <span>Reviews</span>
                        </div>
                        <div className="text-4xl md:text-5xl font-medium text-black group-hover:text-blue-600 transition-colors">
                            {stats.cardsReviewed}
                        </div>
                        <div className="text-sm text-slate-400 mt-1">Cards reviewed</div>
                    </div>
                </section>

                {/* Heatmap Section */}
                <section className="animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-200">
                    <div className="flex items-center justify-between mb-8">
                        <h2 className="text-xl font-medium tracking-tight">Activity Log</h2>
                        <div className="flex items-center gap-2 text-xs text-slate-400">
                            <span>Less</span>
                            <div className="w-2 h-2 bg-slate-100 rounded-sm" />
                            <div className="w-2 h-2 bg-black/20 rounded-sm" />
                            <div className="w-2 h-2 bg-black/40 rounded-sm" />
                            <div className="w-2 h-2 bg-black/60 rounded-sm" />
                            <div className="w-2 h-2 bg-black rounded-sm" />
                            <span>More</span>
                        </div>
                    </div>

                    <div className="w-full overflow-x-auto pb-4">
                        <div className="min-w-[800px]">
                            <div className="flex flex-wrap gap-1">
                                {days.map((day) => (
                                    <div
                                        key={day.date}
                                        title={`${day.date}: ${day.count} activities`}
                                        className={`w-3 h-3 rounded-[2px] transition-colors ${getColor(day.count)}`}
                                    />
                                ))}
                            </div>
                        </div>
                    </div>
                </section>

            </main>

            <Footer />
        </div>
    );
}

function getColor(count: number) {
    if (count === 0) return 'bg-slate-100';
    if (count <= 2) return 'bg-black/20';
    if (count <= 5) return 'bg-black/40';
    if (count <= 10) return 'bg-black/60';
    return 'bg-black';
}
