'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';

export function HeroSection() {
    return (
        <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-[#050505] text-white pt-20">
            {/* --- Background Elements --- */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                {/* Central Red-Orange Glow */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#FF4D29] rounded-full blur-[150px] opacity-20" />

                {/* Large Circular Outlines */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] border border-white/5 rounded-full" />
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[1200px] h-[1200px] border border-white/5 rounded-full" />
            </div>

            <div className="container px-4 md:px-6 relative z-10 w-full max-w-7xl mx-auto">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">

                    {/* --- Left Stats --- */}
                    <motion.div
                        initial={{ opacity: 0, x: -50 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.8, delay: 0.2 }}
                        className="hidden lg:flex lg:col-span-2 flex-col gap-12 text-left"
                    >
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-full border border-white/10 flex items-center justify-center">
                                <ArrowRight className="rotate-180 text-white/40" size={16} />
                            </div>
                        </div>
                        <div>
                            <div className="text-3xl font-medium mb-1">10k+</div>
                            <div className="text-xs text-white/40 uppercase tracking-wider">Projects Built</div>
                        </div>
                        <div>
                            <div className="text-3xl font-medium mb-1">500+</div>
                            <div className="text-xs text-white/40 uppercase tracking-wider">Active Learners</div>
                        </div>
                    </motion.div>

                    {/* --- Center Content --- */}
                    <div className="lg:col-span-8 text-center flex flex-col items-center">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.8 }}
                            className="mb-8 text-xs text-white/60 uppercase tracking-[0.2em]"
                        >
                            AI-powered system suggests personalized content based on user preferences
                        </motion.div>

                        <motion.h1
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                            className="text-6xl md:text-8xl font-medium tracking-tight leading-tight mb-12"
                        >
                            Next level of <span className="text-[#FF4D29]">⚡ Full Stack</span> Engineering skills
                        </motion.h1>

                        {/* Central CTA Block */}
                        <Link href="/new-path" className="w-full max-w-2xl">
                            <motion.div
                                initial={{ opacity: 0, y: 30 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.8, delay: 0.4 }}
                                className="w-full bg-[#FF4D29] rounded-2xl p-2 flex items-center justify-between gap-4 pr-6 group cursor-pointer hover:bg-[#FF4D29]/90 transition-colors"
                            >
                                <div className="flex items-center gap-4">
                                    <div className="flex -space-x-2 pl-2">
                                        {[1, 2, 3].map((i) => (
                                            <div key={i} className="w-10 h-10 rounded-full bg-black border-2 border-[#FF4D29] flex items-center justify-center text-xs font-bold">
                                                {i}
                                            </div>
                                        ))}
                                    </div>
                                    <div className="text-left">
                                        <div className="text-black font-medium text-sm leading-tight">
                                            Join the fastest growing community <br />
                                            of full-stack engineers!
                                        </div>
                                    </div>
                                </div>
                                <div className="w-10 h-10 rounded-full bg-black/10 flex items-center justify-center group-hover:bg-black/20 transition-colors">
                                    <ArrowUpRight className="text-black" size={20} />
                                </div>
                            </motion.div>
                        </Link>
                    </div>

                    {/* --- Right Stats --- */}
                    <motion.div
                        initial={{ opacity: 0, x: 50 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.8, delay: 0.2 }}
                        className="hidden lg:flex lg:col-span-2 flex-col gap-12 text-right items-end"
                    >
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-full border border-white/10 flex items-center justify-center">
                                <ArrowRight className="text-white/40" size={16} />
                            </div>
                        </div>
                        <div>
                            <div className="text-3xl font-medium mb-1">50+</div>
                            <div className="text-xs text-white/40 uppercase tracking-wider">Modules</div>
                        </div>
                        <div>
                            <div className="text-3xl font-medium mb-1">1M+</div>
                            <div className="text-xs text-white/40 uppercase tracking-wider">Lines of Code</div>
                        </div>
                    </motion.div>
                </div>
            </div>
        </section>
    );
}