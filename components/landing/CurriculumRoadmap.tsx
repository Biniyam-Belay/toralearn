'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { CheckCircle2, Circle, ArrowDown, ArrowUpRight } from 'lucide-react';

const MODULES = [
    {
        title: "Foundations",
        description: "HTML, CSS, Git, and the command line.",
        status: "completed",
        color: "bg-emerald-500"
    },
    {
        title: "JavaScript Mastery",
        description: "ES6+, Async/Await, DOM manipulation.",
        status: "completed",
        color: "bg-[#111]"
    },
    {
        title: "React Ecosystem",
        description: "Hooks, Context, Redux, Next.js.",
        status: "current",
        color: "bg-[#CCFF00]"
    },
    {
        title: "Backend Engineering",
        description: "Node.js, PostgreSQL, Redis, Docker.",
        status: "locked",
        color: "bg-black/[0.04]"
    }
];

export function CurriculumRoadmap() {
    return (
        <section className="py-32 bg-[var(--background)] text-[#111] border-t border-black/[0.04]">
            <div className="container px-6 md:px-8 mx-auto max-w-[1200px]">

                {/* --- Header --- */}
                <div className="text-center mb-20">
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-white border border-black/[0.04] rounded-full text-[11px] font-bold uppercase tracking-widest mb-8 shadow-sm">
                        <span className="w-2 h-2 rounded-full bg-[#CCFF00] animate-pulse shadow-[0_0_8px_rgba(204,255,0,0.5)]" />
                        Live Curriculum
                    </div>
                    <h2 className="text-4xl md:text-6xl font-bold mb-6 tracking-tight leading-[1.05]">
                        Your path to <span className="bg-[#CCFF00] px-2 leading-none inline-block">Senior Engineer</span>
                    </h2>
                    <p className="text-[#111]/70 text-lg md:text-xl font-medium max-w-2xl mx-auto leading-relaxed">
                        A structured, project-based roadmap designed to take you from zero to production-ready.
                    </p>
                </div>

                {/* --- Roadmap --- */}
                <div className="relative">
                    {/* Connecting Line */}
                    <div className="absolute left-8 top-8 bottom-8 w-1 bg-black/[0.04] rounded-full md:left-1/2 md:-translate-x-1/2" />

                    <div className="space-y-12">
                        {MODULES.map((module, index) => (
                            <motion.div
                                key={index}
                                initial={{ opacity: 0, y: 30 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.6, delay: index * 0.1, ease: [0.23, 1, 0.32, 1] }}
                                className={`relative flex gap-8 md:gap-0 ${index % 2 === 0 ? 'md:flex-row' : 'md:flex-row-reverse'}`}
                            >
                                {/* Timeline Node */}
                                <div className="absolute left-[1.6rem] md:left-1/2 -translate-x-1/2 w-5 h-5 rounded-full bg-white border-[3px] border-black/[0.06] z-10 flex items-center justify-center shadow-sm">
                                    <div className={`w-2.5 h-2.5 rounded-full ${module.status === 'current' ? 'bg-[#CCFF00] shadow-[0_0_8px_rgba(204,255,0,0.5)]' : module.status === 'completed' ? 'bg-[#111]' : 'bg-transparent'}`} />
                                </div>

                                {/* Content Card */}
                                <div className={`w-full md:w-1/2 pl-20 md:pl-0 ${index % 2 === 0 ? 'md:pr-20 md:text-right' : 'md:pl-20 md:text-left'}`}>
                                    <div className={`group p-8 rounded-[1.5rem] bg-white border border-black/[0.04] transition-all duration-300 shadow-xl shadow-black/[0.02] ${module.status === 'current' ? 'border-[#111] shadow-2xl shadow-black/5 scale-[1.02]' : 'hover:border-black/[0.1]'}`}>
                                        <div className={`text-[11px] font-bold uppercase tracking-widest mb-3 ${module.status === 'current' ? 'text-[#111]' : 'text-[#111]/40'}`}>
                                            Module 0{index + 1}
                                        </div>
                                        <h3 className="text-2xl font-bold mb-3 tracking-tight text-[#111]">{module.title}</h3>
                                        <p className="text-[#111]/60 text-[15px] font-medium leading-relaxed">{module.description}</p>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>

                    {/* Footer CTA */}
                    <div className="mt-28 text-center relative z-10">
                        <Link href="/new-path" className="inline-flex items-center gap-3 px-10 py-5 bg-[#111] text-white rounded-full font-bold text-[15px] tracking-wide hover:bg-[#333] transition-all shadow-xl shadow-black/10 hover:shadow-2xl active:scale-95 group">
                            Start Full Curriculum
                            <ArrowUpRight size={20} className="text-[#CCFF00] group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                        </Link>
                    </div>
                </div>

            </div>
        </section>
    );
}
