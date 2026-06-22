'use client';

import Link from 'next/link';
import { ArrowRight, ArrowLeft, Code2, Server, Database, Cloud } from 'lucide-react';
import { motion, AnimatePresence, useMotionValue, useTransform, useSpring } from 'framer-motion';
import { useRef, useState, useCallback, useEffect } from 'react';

const PROGRAMS = [
    {
        id: 'frontend',
        level: 'Beginner',
        category: 'Foundations',
        title: 'Frontend\nEngineering',
        desc: 'Master HTML, CSS, and React to build beautiful, interactive web applications from scratch.',
        bgColor: '#CCFF00',
        icon: Code2,
        image: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&q=80&w=800',
    },
    {
        id: 'backend',
        level: 'Intermediate',
        category: 'Scalability',
        title: 'Backend\nSystems',
        desc: 'Build robust APIs and design efficient databases using Node.js, Express, and PostgreSQL.',
        bgColor: '#E8E4DC',
        icon: Server,
        image: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&q=80&w=800',
    },
    {
        id: 'fullstack',
        level: 'Advanced',
        category: 'Full Stack',
        title: 'Full Stack\nArchitecture',
        desc: 'Connect the pieces. End-to-end development covering complex client state and server logic.',
        bgColor: '#E8E4DC',
        icon: Database,
        image: 'https://images.unsplash.com/photo-1573164713988-8665fc963095?auto=format&fit=crop&q=80&w=800',
    },
    {
        id: 'devops',
        level: 'Expert',
        category: 'Infrastructure',
        title: 'DevOps\n& Cloud',
        desc: 'Learn to deploy, monitor, and scale applications globally using modern cloud providers.',
        bgColor: '#E8E4DC',
        icon: Cloud,
        image: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&q=80&w=800',
    },
];

function ProgramCard({ program, index }: { program: typeof PROGRAMS[0]; index: number }) {
    const Icon = program.icon;
    const [hovered, setHovered] = useState(false);

    return (
        <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{
                duration: 0.7,
                delay: 0.15 + index * 0.12,
                ease: [0.23, 1, 0.32, 1],
            }}
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            className="card-hover shrink-0 w-[320px] sm:w-[350px] h-[500px] rounded-[2rem] flex flex-col relative overflow-hidden snap-start cursor-pointer select-none"
            style={{ backgroundColor: program.bgColor }}
        >
            {/* Top Content */}
            <div className="p-7 pb-0 flex-1 z-10 relative">
                {/* Badges Row */}
                <div className="flex items-center gap-2 mb-10">
                    <motion.span
                        animate={{ y: hovered ? -2 : 0 }}
                        transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
                        className="px-3.5 py-1.5 bg-white/90 backdrop-blur-sm rounded-full text-[11px] font-bold text-[#111] shadow-sm"
                    >
                        {program.level}
                    </motion.span>
                    <motion.span
                        animate={{ y: hovered ? -2 : 0 }}
                        transition={{ duration: 0.4, delay: 0.04, ease: [0.23, 1, 0.32, 1] }}
                        className="px-3.5 py-1.5 bg-white/90 backdrop-blur-sm rounded-full text-[11px] font-bold text-[#111] shadow-sm"
                    >
                        {program.category}
                    </motion.span>
                    <motion.div
                        animate={{ rotate: hovered ? 90 : 0 }}
                        transition={{ duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
                        className="ml-auto w-8 h-8 rounded-full bg-black/[0.07] flex items-center justify-center"
                    >
                        <Icon size={13} className="text-[#111]/60" />
                    </motion.div>
                </div>

                {/* Title */}
                <h3 className="text-[2.3rem] leading-[1.02] font-bold tracking-[-0.02em] text-[#111] mb-3 whitespace-pre-line">
                    {program.title}
                </h3>
                <p className="text-[13px] text-[#111]/80 leading-relaxed max-w-[220px]">
                    {program.desc}
                </p>
            </div>

            {/* Bottom Image */}
            <div className="absolute bottom-0 left-0 right-0 h-[48%] overflow-hidden rounded-b-[2rem]">
                {/* Gradient overlay for text readability */}
                <div className="absolute inset-0 z-10 bg-gradient-to-b from-transparent via-transparent to-black/40 pointer-events-none" />

                <img
                    src={program.image}
                    alt={program.title}
                    className="card-image w-full h-full object-cover"
                    loading="lazy"
                />

                {/* Read More CTA */}
                <div className="absolute bottom-5 left-5 right-5 z-20">
                    <Link
                        href="/explore"
                        className="glass-btn flex items-center justify-between w-full p-1.5 pl-5 bg-white/20 backdrop-blur-xl border border-white/20 rounded-full text-white font-semibold text-[13px]"
                    >
                        <span>Read More</span>
                        <motion.div
                            animate={{ x: hovered ? 2 : 0 }}
                            transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
                            className="w-9 h-9 bg-white text-[#111] rounded-full flex items-center justify-center shrink-0"
                        >
                            <ArrowRight size={14} />
                        </motion.div>
                    </Link>
                </div>
            </div>
        </motion.div>
    );
}

export function HeroSection() {
    const scrollRef = useRef<HTMLDivElement>(null);
    const [canScrollLeft, setCanScrollLeft] = useState(false);
    const [canScrollRight, setCanScrollRight] = useState(true);

    const updateScrollState = useCallback(() => {
        if (!scrollRef.current) return;
        const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
        setCanScrollLeft(scrollLeft > 10);
        setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10);
    }, []);

    useEffect(() => {
        const el = scrollRef.current;
        if (!el) return;
        el.addEventListener('scroll', updateScrollState, { passive: true });
        updateScrollState();
        return () => el.removeEventListener('scroll', updateScrollState);
    }, [updateScrollState]);

    const scroll = (dir: 'left' | 'right') => {
        if (!scrollRef.current) return;
        const card = scrollRef.current.querySelector('.snap-start');
        const cardWidth = card ? card.getBoundingClientRect().width + 24 : 374;
        scrollRef.current.scrollBy({
            left: dir === 'left' ? -cardWidth : cardWidth,
            behavior: 'smooth',
        });
    };

    return (
        <section className="w-full max-w-[1440px] mx-auto px-6 sm:px-8 pt-10 pb-20">

            {/* Header */}
            <div className="mb-14">
                <motion.p
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
                    className="text-[10px] font-bold text-[#111]/80 uppercase tracking-[0.2em] mb-5"
                >
                    Elevate Your Career
                </motion.p>

                <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
                    <motion.h1
                        initial={{ opacity: 0, y: 24 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.7, delay: 0.1, ease: [0.23, 1, 0.32, 1] }}
                        className="text-[clamp(2.5rem,5vw,4.5rem)] font-bold tracking-[-0.03em] text-[#111] max-w-3xl leading-[1.06]"
                    >
                        Comprehensive Engineering{' '}
                        <span className="text-[#111]/80">Training</span> for Everyone
                    </motion.h1>

                    {/* Carousel Buttons */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.5, delay: 0.4 }}
                        className="flex gap-2 shrink-0 pb-1"
                    >
                        <button
                            onClick={() => scroll('left')}
                            disabled={!canScrollLeft}
                            className="w-12 h-12 rounded-full bg-[#111] flex items-center justify-center text-white hover:bg-[#333] active:scale-90 transition-all duration-300 disabled:opacity-20 disabled:pointer-events-none"
                        >
                            <ArrowLeft size={18} />
                        </button>
                        <button
                            onClick={() => scroll('right')}
                            disabled={!canScrollRight}
                            className="w-12 h-12 rounded-full bg-[#111] flex items-center justify-center text-white hover:bg-[#333] active:scale-90 transition-all duration-300 disabled:opacity-20 disabled:pointer-events-none"
                        >
                            <ArrowRight size={18} />
                        </button>
                    </motion.div>
                </div>
            </div>

            {/* Carousel */}
            <div
                ref={scrollRef}
                className="flex gap-6 overflow-x-auto pb-6 snap-x snap-mandatory no-scrollbar scroll-smooth"
            >
                {PROGRAMS.map((program, i) => (
                    <ProgramCard key={program.id} program={program} index={i} />
                ))}

                {/* Spacer at end so last card isn't flush */}
                <div className="shrink-0 w-4" />
            </div>

            {/* Progress dots */}
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.8 }}
                className="flex justify-center gap-2 mt-6"
            >
                {PROGRAMS.map((_, i) => (
                    <button
                        key={i}
                        onClick={() => {
                            if (!scrollRef.current) return;
                            const card = scrollRef.current.querySelectorAll('.snap-start')[i];
                            card?.scrollIntoView({ behavior: 'smooth', inline: 'start', block: 'nearest' });
                        }}
                        className="w-2 h-2 rounded-full bg-[#111]/15 hover:bg-[#111]/40 transition-colors duration-300"
                    />
                ))}
            </motion.div>
        </section>
    );
}