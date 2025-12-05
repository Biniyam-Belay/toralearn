'use client';

import { motion } from 'framer-motion';
import { Brain, Code2, Layers, Zap, Trophy, Rocket, Target, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';

const FEATURES = [
    {
        title: "Adaptive Intelligence",
        description: "Our AI doesn't just suggest courses. It builds a dynamic dependency graph tailored to your exact knowledge gaps.",
        icon: Brain,
        color: "text-purple-400",
        bg: "bg-purple-500/10",
        border: "border-purple-500/20",
        colSpan: "md:col-span-2",
    },
    {
        title: "Instant Feedback IDE",
        description: "Type code, get errors fixed, and understand 'why' instantly.",
        icon: Code2,
        color: "text-blue-400",
        bg: "bg-blue-500/10",
        border: "border-blue-500/20",
        colSpan: "md:col-span-1",
    },
    {
        title: "Spaced Repetition",
        description: "The 'Brain' engine ensures you never forget a concept.",
        icon: Layers,
        color: "text-green-400",
        bg: "bg-green-500/10",
        border: "border-green-500/20",
        colSpan: "md:col-span-1",
    },
    {
        title: "Gamified Mastery",
        description: "Streaks, XP, and Leaderboards that actually motivate.",
        icon: Trophy,
        color: "text-yellow-400",
        bg: "bg-yellow-500/10",
        border: "border-yellow-500/20",
        colSpan: "md:col-span-2",
    },
];

export function FeatureGrid() {
    return (
        <section id="features" className="py-32 bg-background relative overflow-hidden">
            {/* Background Blurs */}
            <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-primary/5 rounded-full blur-[120px] -z-10" />
            <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-blue-500/5 rounded-full blur-[100px] -z-10" />

            <div className="container px-4 md:px-6 mx-auto">

                {/* Section Header */}
                <div className="text-center max-w-3xl mx-auto mb-20">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-muted/50 border border-white/10 text-xs font-medium uppercase tracking-widest mb-6"
                    >
                        <Sparkles size={12} className="text-primary" />
                        <span>Why Toralearn?</span>
                    </motion.div>

                    <motion.h2
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.1 }}
                        className="font-serif text-5xl md:text-6xl font-bold tracking-tight mb-6"
                    >
                        Engineered for <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-purple-500">Excellence</span>
                    </motion.h2>

                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.2 }}
                        className="text-lg text-muted-foreground leading-relaxed"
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
                                "group relative overflow-hidden rounded-3xl border bg-card/30 backdrop-blur-sm p-8 transition-all hover:bg-card/50 hover:shadow-2xl hover:-translate-y-1",
                                feature.border,
                                feature.colSpan
                            )}
                        >
                            {/* Hover Glow Effect */}
                            <div className={cn(
                                "absolute -right-20 -top-20 h-64 w-64 rounded-full blur-3xl opacity-0 group-hover:opacity-20 transition-opacity duration-500",
                                feature.bg.replace('/10', '')
                            )} />

                            <div className="relative z-10">
                                <div className={cn(
                                    "mb-6 inline-flex h-14 w-14 items-center justify-center rounded-2xl shadow-inner",
                                    feature.bg,
                                    feature.color
                                )}>
                                    <feature.icon className="h-7 w-7" />
                                </div>

                                <h3 className="text-2xl font-bold mb-3 tracking-tight">{feature.title}</h3>
                                <p className="text-muted-foreground leading-relaxed text-base">
                                    {feature.description}
                                </p>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
}
