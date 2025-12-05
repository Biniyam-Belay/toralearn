'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { CheckCircle2, Circle, ArrowDown, ArrowUpRight } from 'lucide-react';

const MODULES = [
    {
        title: "Foundations",
        description: "HTML, CSS, Git, and the command line.",
        status: "completed",
        color: "bg-green-500"
    },
    {
        title: "JavaScript Mastery",
        description: "ES6+, Async/Await, DOM manipulation.",
        status: "completed",
        color: "bg-blue-500"
    },
    {
        title: "React Ecosystem",
        description: "Hooks, Context, Redux, Next.js.",
        status: "current",
        color: "bg-[#FF4D29]"
    },
    {
        title: "Backend Engineering",
        description: "Node.js, PostgreSQL, Redis, Docker.",
        status: "locked",
        color: "bg-white/20"
    }
];

export function CurriculumRoadmap() {
    return (
        <section className="py-32 bg-[#050505] text-white border-t border-white/5">
            <div className="container px-4 md:px-6 mx-auto max-w-4xl">

                {/* --- Header --- */}
                <div className="text-center mb-20">
                    <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/10 rounded-full text-xs uppercase tracking-wider mb-6">
                        <span className="w-2 h-2 rounded-full bg-[#FF4D29] animate-pulse" />
                        Live Curriculum
                    </div>
                    <h2 className="text-4xl md:text-5xl font-medium mb-6">
                        Your path to <span className="text-[#FF4D29]">Senior Engineer</span>
                    </h2>
                    <p className="text-white/60 text-lg max-w-2xl mx-auto">
                        A structured, project-based roadmap designed to take you from zero to production-ready.
                    </p>
                </div>

                {/* --- Roadmap --- */}
                <div className="relative">
                    {/* Connecting Line */}
                    <div className="absolute left-8 top-8 bottom-8 w-px bg-white/10 md:left-1/2 md:-translate-x-1/2" />

                    <div className="space-y-12">
                        {MODULES.map((module, index) => (
                            <motion.div
                                key={index}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.5, delay: index * 0.1 }}
                                className={`relative flex gap-8 md:gap-0 ${index % 2 === 0 ? 'md:flex-row' : 'md:flex-row-reverse'}`}
                            >
                                {/* Timeline Node */}
                                <div className="absolute left-8 md:left-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-[#050505] border-2 border-white/20 z-10 flex items-center justify-center">
                                    <div className={`w-2 h-2 rounded-full ${module.status === 'current' ? 'bg-[#FF4D29]' : module.status === 'completed' ? 'bg-green-500' : 'bg-white/20'}`} />
                                </div>

                                {/* Content Card */}
                                <div className={`w-full md:w-1/2 pl-20 md:pl-0 ${index % 2 === 0 ? 'md:pr-16 md:text-right' : 'md:pl-16 md:text-left'}`}>
                                    <div className="group p-6 rounded-2xl bg-[#111] border border-white/5 hover:border-[#FF4D29]/30 transition-colors">
                                        <div className={`text-xs font-mono uppercase tracking-wider mb-2 ${module.status === 'current' ? 'text-[#FF4D29]' : 'text-white/40'}`}>
                                            Module 0{index + 1}
                                        </div>
                                        <h3 className="text-xl font-bold mb-2 group-hover:text-[#FF4D29] transition-colors">{module.title}</h3>
                                        <p className="text-white/60 text-sm">{module.description}</p>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>

                    {/* Footer CTA */}
                    <div className="mt-20 text-center">
                        <Link href="/new-path" className="inline-flex items-center gap-2 px-8 py-4 bg-[#FF4D29] text-white rounded-full font-bold text-lg hover:bg-[#FF4D29]/90 transition-colors shadow-lg shadow-[#FF4D29]/20 group">
                            Start Full Curriculum
                            <ArrowUpRight size={20} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                        </Link>
                    </div>
                </div>

            </div>
        </section>
    );
}
