'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { ArrowUpRight, Cpu, GitBranch, Target, Code2, Shield, Zap } from 'lucide-react';

const PROCESS_STEPS = [
    { num: '01', title: 'Set your goal', desc: 'Describe where you want to be as an engineer. Any goal, any skill level.' },
    { num: '02', title: 'Get your curriculum', desc: 'AI generates a full structured path with modules, lessons, and projects.' },
    { num: '03', title: 'Build and ship', desc: 'Work through real coding challenges. Get feedback. Build your portfolio.' },
    { num: '04', title: 'Track mastery', desc: 'Spaced repetition flashcards reinforce what you learn. No forgetting.' },
];

export function FeatureShowcase() {
    return (
        <>
            {/* Features Section */}
            <section className="py-28 bg-[var(--background)] border-t border-black/[0.04]">
                <div className="max-w-7xl mx-auto px-6 md:px-8">
                    <div className="mb-16">
                        <p className="text-[11px] font-bold text-[#111]/40 uppercase tracking-widest mb-4">Why ToraLearn</p>
                        <h2 className="text-4xl sm:text-6xl font-bold tracking-tight text-[#111] max-w-2xl leading-[1.05]">
                            Built for engineers who ship.
                        </h2>
                    </div>

                    {/* Asymmetric bento */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {/* Large card — left */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.5 }}
                            className="md:col-span-2"
                        >
                            <Link href="/dashboard" className="group flex flex-col h-full min-h-[320px] bg-[#111] text-white rounded-[1.5rem] p-10 relative overflow-hidden hover:bg-black transition-colors shadow-2xl shadow-black/10">
                                <div
                                    className="absolute inset-0 opacity-[0.04]"
                                    style={{
                                        backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)',
                                        backgroundSize: '24px 24px',
                                    }}
                                />
                                <div className="relative z-10 flex flex-col h-full">
                                    <div className="flex items-start justify-between mb-auto">
                                        <div className="w-12 h-12 rounded-[1rem] bg-white/10 flex items-center justify-center border border-white/5">
                                            <Target size={20} className="text-[#CCFF00]" />
                                        </div>
                                        <ArrowUpRight size={24} className="text-white/20 group-hover:text-[#CCFF00] group-hover:translate-x-1 group-hover:-translate-y-1 transition-all" />
                                    </div>
                                    <div className="mt-16">
                                        <p className="text-[10px] font-bold uppercase tracking-widest text-white/40 mb-3">Goal-Driven</p>
                                        <h3 className="text-3xl font-bold mb-4 tracking-tight">Your north star shapes everything.</h3>
                                        <p className="text-white/50 text-[15px] font-medium leading-relaxed max-w-lg">
                                            Tell us where you want to be. ToraLearn builds a complete, structured curriculum around that single goal — nothing irrelevant, nothing missing.
                                        </p>
                                    </div>
                                </div>
                            </Link>
                        </motion.div>

                        {/* Tall card — right (spans 2 rows) */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.5, delay: 0.1 }}
                            className="md:row-span-2"
                        >
                            <Link href="/brain" className="group flex flex-col h-full min-h-[600px] bg-white border border-black/[0.04] rounded-[1.5rem] p-10 relative overflow-hidden hover:border-black/[0.1] hover:shadow-xl transition-all">
                                <div className="flex items-start justify-between mb-auto">
                                    <div className="w-12 h-12 rounded-[1rem] bg-black/[0.02] border border-black/[0.04] flex items-center justify-center">
                                        <Shield size={20} className="text-[#111]" />
                                    </div>
                                    <ArrowUpRight size={24} className="text-[#111]/20 group-hover:text-[#111] group-hover:translate-x-1 group-hover:-translate-y-1 transition-all" />
                                </div>

                                {/* Mock code review UI */}
                                <div className="my-10 rounded-[1rem] bg-[#111] p-6 text-[13px] font-mono leading-relaxed shadow-2xl shadow-black/10">
                                    <div className="text-white/40 mb-3">// your submission</div>
                                    <div className="text-[#CCFF00]">function <span className="text-white">fibonacci</span>(n) {'{'}</div>
                                    <div className="text-white/60 pl-4">if (n &lt;= 1) return n;</div>
                                    <div className="text-white/60 pl-4">return fibonacci(n-1) + fibonacci(n-2);</div>
                                    <div className="text-white/60">{'}'}</div>
                                    <div className="mt-4 pt-4 border-t border-white/10">
                                        <div className="text-[#CCFF00] flex items-center gap-2"><Zap size={12} fill="currentColor"/> Consider memoization</div>
                                        <div className="text-white/40 mt-1">O(n²) → O(n) with cache</div>
                                    </div>
                                </div>

                                <div className="mt-auto">
                                    <p className="text-[10px] font-bold uppercase tracking-widest text-[#111]/40 mb-3">AI Review</p>
                                    <h3 className="text-2xl font-bold mb-3 text-[#111] tracking-tight">Instant expert feedback.</h3>
                                    <p className="text-[#111]/60 text-[15px] font-medium leading-relaxed">
                                        Submit code and get line-level AI feedback within seconds. Performance, style, correctness.
                                    </p>
                                </div>
                            </Link>
                        </motion.div>

                        {/* Wide card — bottom left */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.5, delay: 0.15 }}
                            className="md:col-span-2"
                        >
                            <Link href="/brain" className="group flex flex-col sm:flex-row h-full min-h-[260px] bg-white border border-black/[0.04] rounded-[1.5rem] p-10 relative overflow-hidden hover:border-black/[0.1] hover:shadow-xl transition-all gap-10">
                                <div className="flex-1 flex flex-col">
                                    <div className="w-12 h-12 rounded-[1rem] bg-black/[0.02] border border-black/[0.04] flex items-center justify-center mb-auto">
                                        <Cpu size={20} className="text-[#111]" />
                                    </div>
                                    <div className="mt-12">
                                        <p className="text-[10px] font-bold uppercase tracking-widest text-[#111]/40 mb-3">Adaptive Engine</p>
                                        <h3 className="text-2xl font-bold mb-3 text-[#111] tracking-tight">It learns how you learn.</h3>
                                        <p className="text-[#111]/60 text-[15px] font-medium leading-relaxed max-w-sm">
                                            Spaced repetition flashcards reinforce every concept. The system accelerates where you're strong, slows where you're not.
                                        </p>
                                    </div>
                                </div>

                                {/* Visual: progress bars */}
                                <div className="hidden sm:flex flex-col justify-center gap-4 min-w-[200px]">
                                    {[
                                        { skill: 'React', pct: 85 },
                                        { skill: 'TypeScript', pct: 72 },
                                        { skill: 'Node.js', pct: 60 },
                                        { skill: 'PostgreSQL', pct: 48 },
                                    ].map(({ skill, pct }) => (
                                        <div key={skill} className="flex flex-col gap-2">
                                            <div className="flex justify-between text-[11px] font-bold">
                                                <span className="text-[#111]/70 uppercase tracking-widest">{skill}</span>
                                                <span className="text-[#111]">{pct}%</span>
                                            </div>
                                            <div className="h-1.5 bg-black/[0.04] rounded-full overflow-hidden">
                                                <div
                                                    className="h-full bg-[#111] rounded-full"
                                                    style={{ width: `${pct}%` }}
                                                />
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <ArrowUpRight size={24} className="absolute top-10 right-10 text-[#111]/20 group-hover:text-[#111] group-hover:translate-x-1 group-hover:-translate-y-1 transition-all" />
                            </Link>
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* How it Works */}
            <section className="py-28 bg-white border-t border-black/[0.04]">
                <div className="max-w-7xl mx-auto px-6 md:px-8">
                    <div className="mb-16">
                        <p className="text-[11px] font-bold text-[#111]/40 uppercase tracking-widest mb-4">Process</p>
                        <h2 className="text-4xl sm:text-6xl font-bold tracking-tight text-[#111]">
                            How it works
                        </h2>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-1 bg-black/[0.04] rounded-[1.5rem] overflow-hidden border border-black/[0.04]">
                        {PROCESS_STEPS.map(({ num, title, desc }, i) => (
                            <motion.div
                                key={num}
                                initial={{ opacity: 0 }}
                                whileInView={{ opacity: 1 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.4, delay: i * 0.08 }}
                                className="bg-white p-10 flex flex-col gap-5 hover:bg-black/[0.01] transition-colors"
                            >
                                <span className="text-[13px] font-bold text-[#111]/20 font-mono tracking-widest">{num}</span>
                                <h3 className="text-lg font-bold text-[#111]">{title}</h3>
                                <p className="text-[15px] font-medium text-[#111]/60 leading-relaxed">{desc}</p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA Band */}
            <section className="py-32 bg-[#111] border-t border-[#111]">
                <div className="max-w-4xl mx-auto px-6 text-center">
                    <motion.div
                        initial={{ opacity: 0, y: 24 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.6 }}
                    >
                        <p className="text-[11px] font-bold text-white/40 uppercase tracking-widest mb-6">Get started today</p>
                        <h2 className="text-4xl sm:text-7xl font-bold tracking-tight text-white mb-8 leading-[1.05]">
                            The path to senior
                            <br />
                            <span className="text-[#CCFF00]">starts here.</span>
                        </h2>
                        <p className="text-white/60 text-lg font-medium mb-12 max-w-lg mx-auto leading-relaxed">
                            Join engineers using ToraLearn to learn faster, build more, and reach their goals.
                        </p>
                        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                            <Link
                                href="/login"
                                id="cta-band-start"
                                className="inline-flex h-14 items-center justify-center gap-2 rounded-full bg-[#CCFF00] px-10 text-[15px] font-bold text-[#111] hover:bg-white hover:scale-105 active:scale-95 transition-all shadow-xl shadow-[#CCFF00]/20"
                            >
                                Start for free
                                <ArrowUpRight size={18} />
                            </Link>
                            <Link
                                href="/explore"
                                id="cta-band-explore"
                                className="inline-flex h-14 items-center justify-center gap-2 rounded-full border border-white/20 px-10 text-[15px] font-bold text-white hover:border-white hover:bg-white/5 active:scale-95 transition-all"
                            >
                                Explore courses
                            </Link>
                        </div>
                    </motion.div>
                </div>
            </section>
        </>
    );
}
