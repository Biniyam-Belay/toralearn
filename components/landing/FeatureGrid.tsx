'use client';

import { motion } from 'framer-motion';
import { Brain, Code2, Layers, Zap, Trophy, Rocket, Target, Sparkles, ArrowUpRight } from 'lucide-react';
import { cn } from '@/lib/utils';

const FEATURES = [
    {
        title: "Adaptive Intelligence",
        description: "Our AI doesn't just suggest courses. It builds a dynamic dependency graph tailored to your exact knowledge gaps.",
        icon: Brain,
        color: "text-[#111]",
        bg: "bg-white",
        border: "border-black/[0.06]",
        colSpan: "md:col-span-2",
        highlight: true,
    },
    {
        title: "Instant Feedback IDE",
        description: "Type code, get errors fixed, and understand 'why' instantly.",
        icon: Code2,
        color: "text-[#111]",
        bg: "bg-white",
        border: "border-black/[0.04]",
        colSpan: "md:col-span-1",
    },
    {
        title: "Spaced Repetition",
        description: "The 'Brain' engine ensures you never forget a concept.",
        icon: Layers,
        color: "text-[#111]",
        bg: "bg-white",
        border: "border-black/[0.04]",
        colSpan: "md:col-span-1",
    },
    {
        title: "Gamified Mastery",
        description: "Streaks, XP, and Leaderboards that actually motivate.",
        icon: Trophy,
        color: "text-[#111]",
        bg: "bg-white",
        border: "border-black/[0.04]",
        colSpan: "md:col-span-2",
    },
];

export function FeatureGrid() {
    return (
        <section id="features" className="py-32 bg-[var(--background)] relative overflow-hidden border-t border-black/[0.04]">
            <div className="container px-6 md:px-8 mx-auto">

                {/* Section Header */}
                <div className="text-center max-w-3xl mx-auto mb-20">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white border border-black/[0.04] text-[10px] font-bold uppercase tracking-widest mb-8 shadow-sm"
                    >
                        <Sparkles size={12} className="text-[#CCFF00]" />
                        <span className="text-[#111]/70">Why Toralearn?</span>
                    </motion.div>

                    <motion.h2
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.1 }}
                        className="text-4xl md:text-6xl font-bold tracking-tight mb-8 leading-[1.05] text-[#111]"
                    >
                        Engineered for <span className="bg-[#CCFF00] px-2 leading-none inline-block">Excellence</span>
                    </motion.h2>

                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.2 }}
                        className="text-[16px] md:text-lg text-[#111]/70 leading-relaxed font-medium"
                    >
                        We've deconstructed the learning process and rebuilt it with modern technology to help you learn faster and retain more.
                    </motion.p>
                </div>

                {/* Bento Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl mx-auto">
                    {FEATURES.map((feature, index) => (
                        <motion.div
                            key={feature.title}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.5, delay: index * 0.1 }}
                            className={cn(
                                "group relative overflow-hidden rounded-[1.5rem] border bg-white p-10 transition-all hover:border-[#111]/10 hover:shadow-2xl hover:shadow-black/5 hover:-translate-y-1",
                                feature.border,
                                feature.colSpan,
                                feature.highlight ? "bg-[#111] text-white border-[#111]" : "text-[#111]"
                            )}
                        >
                            <div className="relative z-10 flex flex-col h-full">
                                <div className="flex items-start justify-between mb-auto">
                                    <div className={cn(
                                        "mb-8 inline-flex h-16 w-16 items-center justify-center rounded-[1rem] border",
                                        feature.highlight ? "bg-white/10 border-white/10" : "bg-black/[0.02] border-black/[0.04]",
                                        feature.color
                                    )}>
                                        <feature.icon className={cn("h-7 w-7", feature.highlight ? "text-[#CCFF00]" : "text-[#111]")} />
                                    </div>
                                    <ArrowUpRight size={24} className={cn("opacity-0 group-hover:opacity-100 transition-all -translate-x-4 translate-y-4 group-hover:translate-x-0 group-hover:translate-y-0", feature.highlight ? "text-[#CCFF00]" : "text-[#111]/20")} />
                                </div>

                                <div className="mt-8">
                                    <h3 className="text-2xl font-bold mb-3 tracking-tight">{feature.title}</h3>
                                    <p className={cn("leading-relaxed text-[15px] font-medium", feature.highlight ? "text-white/60" : "text-[#111]/60")}>
                                        {feature.description}
                                    </p>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
}
