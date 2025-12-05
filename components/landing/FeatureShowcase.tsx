'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { ArrowUpRight, Shield, Zap, Target, Code2, Cpu, GitBranch } from 'lucide-react';

export function FeatureShowcase() {
    return (
        <section className="py-32 bg-[#050505] text-white">
            <div className="container px-4 md:px-6 mx-auto max-w-7xl">

                {/* --- Header --- */}
                <div className="mb-20">
                    <div className="flex items-center gap-4 mb-8">
                        <span className="text-white/40 text-sm font-mono">01</span>
                        <div className="h-px w-20 bg-white/20" />
                        <div className="px-3 py-1 bg-white/10 rounded-full text-xs uppercase tracking-wider">About Toralearn</div>
                    </div>

                    <h2 className="text-4xl md:text-6xl font-medium leading-tight max-w-5xl">
                        ToraLearn <span className="inline-flex items-center justify-center w-12 h-12 bg-[#FF4D29] rounded-lg mx-2 align-middle"><Target size={24} className="text-white" /></span> provides <span className="text-[#FF4D29]">⚡ the most advanced</span> <br />
                        AI-powered curriculum for <span className="bg-[#FF4D29] text-black px-2 rounded mx-1">Modern Engineers</span>.
                    </h2>
                </div>

                {/* --- Bento Grid --- */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 auto-rows-[280px]">

                    {/* Card 1: Large Square (Monitoring) */}
                    <Link href="/dashboard" className="md:col-span-2 block h-full">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5 }}
                            className="group relative bg-[#111] rounded-[2rem] border border-white/5 overflow-hidden hover:border-[#FF4D29]/30 transition-colors h-full"
                        >
                            <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                            <div className="absolute inset-0 p-10 flex flex-col justify-between z-10">
                                <div className="flex justify-between items-start">
                                    <div className="w-14 h-14 bg-[#FF4D29] rounded-2xl flex items-center justify-center text-white shadow-lg shadow-[#FF4D29]/20">
                                        <Target size={28} />
                                    </div>
                                    <ArrowUpRight className="text-white/20 group-hover:text-[#FF4D29] transition-colors" size={28} />
                                </div>

                                <div>
                                    <h3 className="text-3xl font-bold mb-3">Real-time Progress</h3>
                                    <p className="text-white/60 text-lg max-w-md">
                                        Track your skill acquisition velocity and retention rates.
                                    </p>
                                </div>
                            </div>

                            {/* Visual: Abstract Chart */}
                            <div className="absolute right-0 bottom-0 w-1/2 h-full opacity-20 pointer-events-none">
                                <svg viewBox="0 0 200 200" className="w-full h-full">
                                    <path d="M0 150 C 50 150, 50 50, 100 50 S 150 100, 200 100" fill="none" stroke="#FF4D29" strokeWidth="4" />
                                    <path d="M0 160 C 50 160, 50 60, 100 60 S 150 110, 200 110" fill="none" stroke="white" strokeWidth="2" opacity="0.5" />
                                </svg>
                            </div>
                        </motion.div>
                    </Link>

                    {/* Card 2: Tall Vertical (AI Detection) */}
                    <Link href="/brain" className="md:row-span-2 block h-full">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: 0.1 }}
                            className="group relative bg-[#111] rounded-[2rem] border border-white/5 overflow-hidden hover:border-[#FF4D29]/30 transition-colors h-full"
                        >
                            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-[#FF4D29]/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                            <div className="absolute inset-0 p-10 flex flex-col z-10">
                                <div className="w-14 h-14 bg-white/10 rounded-2xl flex items-center justify-center text-white mb-auto">
                                    <Shield size={28} />
                                </div>

                                <div className="mt-8">
                                    <h3 className="text-3xl font-bold mb-3">AI Code Review</h3>
                                    <p className="text-white/60 text-lg">
                                        Instant feedback on your code style and logic.
                                    </p>
                                </div>
                            </div>

                            {/* Visual: Scanning Effect */}
                            <div className="absolute inset-0 top-1/2">
                                <div className="w-full h-1 bg-[#FF4D29]/50 blur-sm animate-scan" />
                                <div className="absolute inset-0 flex items-center justify-center opacity-10">
                                    <Code2 size={200} />
                                </div>
                            </div>
                        </motion.div>
                    </Link>

                    {/* Card 3: Wide Horizontal (Triage/Automation) */}
                    <Link href="/explore" className="md:col-span-2 block h-full">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: 0.2 }}
                            className="group relative bg-[#111] rounded-[2rem] border border-white/5 overflow-hidden hover:border-[#FF4D29]/30 transition-colors h-full"
                        >
                            <div className="absolute inset-0 bg-gradient-to-l from-[#FF4D29]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                            <div className="absolute inset-0 p-10 flex flex-col justify-between z-10">
                                <div className="w-14 h-14 bg-white/10 rounded-2xl flex items-center justify-center text-white">
                                    <Zap size={28} />
                                </div>

                                <div className="flex justify-between items-end">
                                    <div>
                                        <h3 className="text-3xl font-bold mb-3">Adaptive Curriculum</h3>
                                        <p className="text-white/60 text-lg max-w-md">
                                            The system adapts to your pace, skipping what you know.
                                        </p>
                                    </div>
                                    <div className="hidden md:flex gap-2">
                                        <div className="px-4 py-2 bg-white/5 rounded-lg border border-white/10 text-xs font-mono">
                                            SKIPPED
                                        </div>
                                        <div className="px-4 py-2 bg-[#FF4D29]/20 text-[#FF4D29] rounded-lg border border-[#FF4D29]/20 text-xs font-mono">
                                            OPTIMIZED
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    </Link>

                </div>

            </div>
        </section>
    );
}
