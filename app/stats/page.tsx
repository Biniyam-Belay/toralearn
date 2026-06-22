'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Flame, Zap, Target, Activity } from 'lucide-react';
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
            <div className="min-h-screen bg-[var(--background)] flex items-center justify-center">
                <div className="animate-pulse text-[#111]/40 font-bold tracking-widest uppercase text-sm">Loading Analytics...</div>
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
        <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)] font-sans flex flex-col">
            <Navbar user={user} />

            <main className="flex-1 w-full max-w-[1440px] mx-auto px-6 sm:px-8 pt-10 pb-24">

                {/* Header */}
                <header className="mb-14 text-center max-w-2xl mx-auto">
                    <p className="text-[10px] font-bold text-[#111]/50 uppercase tracking-[0.2em] mb-4">
                        Performance
                    </p>
                    <h1 className="text-[clamp(2.5rem,5vw,4.5rem)] font-bold tracking-[-0.03em] text-[#111] leading-[1.06] mb-6">
                        Learning <span className="text-[#111]/30">Analytics</span>
                    </h1>
                    <p className="text-[15px] text-[#111]/70 leading-relaxed pb-2">
                        Track your learning velocity, consistency, and retention metrics over time.
                    </p>
                </header>

                {/* Key Metrics - Minimal Grid */}
                <section className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-16">
                    <div className="card-hover bg-white rounded-[2rem] p-8 border border-black/[0.04] text-center group">
                        <div className="w-12 h-12 rounded-full bg-orange-50 text-orange-600 flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform">
                            <Flame size={20} />
                        </div>
                        <div className="text-4xl md:text-5xl font-bold text-[#111] tracking-tight mb-2">
                            {stats.currentStreak}
                        </div>
                        <div className="text-[11px] font-bold text-[#111]/50 uppercase tracking-widest">Day Streak</div>
                    </div>

                    <div className="card-hover bg-white rounded-[2rem] p-8 border border-black/[0.04] text-center group">
                        <div className="w-12 h-12 rounded-full bg-violet-50 text-violet-600 flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform">
                            <Zap size={20} />
                        </div>
                        <div className="text-4xl md:text-5xl font-bold text-[#111] tracking-tight mb-2">
                            {(stats.totalXp / 1000).toFixed(1)}k
                        </div>
                        <div className="text-[11px] font-bold text-[#111]/50 uppercase tracking-widest">Total XP</div>
                    </div>

                    <div className="card-hover bg-white rounded-[2rem] p-8 border border-black/[0.04] text-center group">
                        <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform">
                            <Target size={20} />
                        </div>
                        <div className="text-4xl md:text-5xl font-bold text-[#111] tracking-tight mb-2">
                            {stats.lessonsCompleted}
                        </div>
                        <div className="text-[11px] font-bold text-[#111]/50 uppercase tracking-widest">Lessons Done</div>
                    </div>

                    <div className="card-hover bg-white rounded-[2rem] p-8 border border-black/[0.04] text-center group">
                        <div className="w-12 h-12 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform">
                            <Activity size={20} />
                        </div>
                        <div className="text-4xl md:text-5xl font-bold text-[#111] tracking-tight mb-2">
                            {stats.cardsReviewed}
                        </div>
                        <div className="text-[11px] font-bold text-[#111]/50 uppercase tracking-widest">Cards Reviewed</div>
                    </div>
                </section>

                {/* Heatmap Section */}
                <section className="bg-white rounded-[2rem] p-8 sm:p-12 border border-black/[0.04] max-w-5xl mx-auto shadow-xl shadow-black/[0.02]">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 mb-10">
                        <div>
                            <h2 className="text-2xl font-bold text-[#111] tracking-tight mb-1">Activity Log</h2>
                            <p className="text-[13px] text-[#111]/60 font-medium">Your daily learning contributions</p>
                        </div>
                        <div className="flex items-center gap-2 text-[11px] font-bold text-[#111]/50 uppercase tracking-widest">
                            <span>Less</span>
                            <div className="w-3 h-3 bg-black/[0.04] rounded-[3px]" />
                            <div className="w-3 h-3 bg-[#CCFF00]/40 rounded-[3px]" />
                            <div className="w-3 h-3 bg-[#CCFF00]/70 rounded-[3px]" />
                            <div className="w-3 h-3 bg-[#CCFF00] rounded-[3px]" />
                            <div className="w-3 h-3 bg-lime-500 rounded-[3px]" />
                            <span>More</span>
                        </div>
                    </div>

                    <div className="w-full overflow-x-auto pb-6 custom-scrollbar">
                        <div className="min-w-[800px]">
                            <div className="flex flex-wrap gap-1.5 flex-col h-[110px]" style={{ alignContent: 'flex-start' }}>
                                {days.map((day) => (
                                    <div
                                        key={day.date}
                                        title={`${day.date}: ${day.count} activities`}
                                        className={`w-[11px] h-[11px] rounded-[3px] transition-colors cursor-pointer hover:ring-2 hover:ring-offset-1 hover:ring-[#111]/20 ${getColor(day.count)}`}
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
    if (count === 0) return 'bg-black/[0.04]';
    if (count <= 2) return 'bg-[#CCFF00]/40';
    if (count <= 5) return 'bg-[#CCFF00]/70';
    if (count <= 10) return 'bg-[#CCFF00]';
    return 'bg-lime-500';
}
