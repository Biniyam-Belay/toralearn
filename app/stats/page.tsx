'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Trophy, Flame, Zap, Target, ArrowLeft, Activity } from 'lucide-react';
import Link from 'next/link';
import { getUserStats } from '../actions';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

interface Stats {
    totalXp: number;
    lessonsCompleted: number;
    cardsReviewed: number;
    currentStreak: number;
    heatmap: Record<string, number>;
}

export default function AnalyticsPage() {
    const [stats, setStats] = useState<Stats | null>(null);

    useEffect(() => {
        getUserStats().then(setStats);
    }, []);

    if (!stats) {
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center">
                <div className="animate-pulse text-indigo-600 font-medium">Calculating Metrics...</div>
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
        <div className="min-h-screen bg-[#F5F5F7] text-slate-900 font-sans selection:bg-indigo-100 selection:text-indigo-900 flex flex-col">
            <Navbar />

            <main className="flex-1 p-6 sm:p-12">
                <div className="max-w-6xl mx-auto">

                    {/* Header */}
                    <div className="flex items-center justify-between mb-12">
                        <div>
                            <h1 className="text-3xl font-bold text-slate-900">Quantified Self</h1>
                            <p className="text-slate-500">Your learning velocity and retention metrics.</p>
                        </div>
                        <div className="flex items-center gap-2 px-4 py-2 bg-indigo-50 text-indigo-700 rounded-full font-mono text-sm font-bold">
                            <Trophy size={16} />
                            <span>Level {Math.floor(stats.totalXp / 1000) + 1}</span>
                        </div>
                    </div>

                    {/* Big Stats Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
                        <StatCard
                            icon={<Flame className="text-orange-500" />}
                            label="Current Streak"
                            value={`${stats.currentStreak} Days`}
                            subtext="Keep the fire burning!"
                            color="orange"
                        />
                        <StatCard
                            icon={<Zap className="text-yellow-500" />}
                            label="Total XP"
                            value={stats.totalXp.toLocaleString()}
                            subtext="Experience Points"
                            color="yellow"
                        />
                        <StatCard
                            icon={<Target className="text-emerald-500" />}
                            label="Lessons Crushed"
                            value={stats.lessonsCompleted}
                            subtext="Modules Completed"
                            color="emerald"
                        />
                        <StatCard
                            icon={<Activity className="text-indigo-500" />}
                            label="Cards Reviewed"
                            value={stats.cardsReviewed}
                            subtext="Spaced Repetition"
                            color="indigo"
                        />
                    </div>

                    {/* Heatmap Section */}
                    <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm mb-12">
                        <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
                            <Activity size={20} className="text-slate-400" />
                            Activity Heatmap
                        </h2>
                        <div className="flex flex-wrap gap-1 justify-center sm:justify-start">
                            {days.map((day) => (
                                <div
                                    key={day.date}
                                    title={`${day.date}: ${day.count} activities`}
                                    className={`w-3 h-3 rounded-sm transition-colors ${getColor(day.count)}`}
                                />
                            ))}
                        </div>
                        <div className="flex items-center gap-2 mt-4 text-xs text-slate-400 justify-end">
                            <span>Less</span>
                            <div className="w-3 h-3 bg-slate-100 rounded-sm" />
                            <div className="w-3 h-3 bg-indigo-200 rounded-sm" />
                            <div className="w-3 h-3 bg-indigo-400 rounded-sm" />
                            <div className="w-3 h-3 bg-indigo-600 rounded-sm" />
                            <div className="w-3 h-3 bg-indigo-800 rounded-sm" />
                            <span>More</span>
                        </div>
                    </div>

                </div>
            </main>

            <Footer />
        </div>
    );
}

function StatCard({ icon, label, value, subtext, color }: any) {
    const colors: any = {
        orange: "bg-orange-50 border-orange-100",
        yellow: "bg-yellow-50 border-yellow-100",
        emerald: "bg-emerald-50 border-emerald-100",
        indigo: "bg-indigo-50 border-indigo-100",
    };

    return (
        <motion.div
            whileHover={{ y: -4 }}
            className={`p-6 rounded-3xl border ${colors[color]} transition-all`}
        >
            <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-white rounded-xl shadow-sm">
                    {icon}
                </div>
            </div>
            <div className="text-3xl font-bold text-slate-900 mb-1">{value}</div>
            <div className="text-sm font-medium text-slate-900">{label}</div>
            <div className="text-xs text-slate-500 mt-1">{subtext}</div>
        </motion.div>
    );
}

function getColor(count: number) {
    if (count === 0) return 'bg-slate-100';
    if (count <= 2) return 'bg-indigo-200';
    if (count <= 5) return 'bg-indigo-400';
    if (count <= 10) return 'bg-indigo-600';
    return 'bg-indigo-800';
}
