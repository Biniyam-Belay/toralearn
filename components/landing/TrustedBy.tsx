'use client';

import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';

const COMPANIES = [
    { name: "Google", icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/google/google-original.svg" },
    { name: "Meta", icon: "https://upload.wikimedia.org/wikipedia/commons/a/ab/Meta-Logo.png" },
    { name: "Amazon", icon: "https://upload.wikimedia.org/wikipedia/commons/4/4a/Amazon_icon.svg" },
    { name: "Netflix", icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/netflix/netflix-original.svg" },
    { name: "Stripe", icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/salesforce/salesforce-original.svg" }, // Placeholder for Stripe
];

export function TrustedBy() {
    return (
        <section className="py-32 bg-[var(--background)] text-[#111] border-t border-black/[0.04] overflow-hidden">
            <div className="container px-6 md:px-8 mx-auto max-w-7xl">
                
                {/* --- Header --- */}
                <div className="flex items-center justify-center md:justify-start gap-4 mb-16">
                    <span className="text-[#111]/40 text-[11px] font-bold tracking-widest font-mono">02</span>
                    <div className="h-px w-20 bg-black/[0.06]" />
                    <div className="px-4 py-1.5 bg-white border border-black/[0.04] shadow-sm rounded-full text-[10px] font-bold uppercase tracking-widest text-[#111]/60">Investors of Toralearn</div>
                </div>

                <h2 className="text-[2.5rem] md:text-6xl font-bold mb-24 tracking-tight leading-[1.05] text-center md:text-left max-w-3xl">
                    Our investors of <span className="inline-block w-4 h-4 md:w-5 md:h-5 bg-[#CCFF00] rounded-full mx-2 align-middle animate-pulse shadow-[0_0_10px_rgba(204,255,0,0.5)]" /> Network project
                </h2>

                {/* --- Logo Row --- */}
                <div className="flex flex-wrap justify-center md:justify-start gap-8 md:gap-10">
                    {/* Regular Logos */}
                    {COMPANIES.slice(0, 3).map((company, i) => (
                        <motion.div
                            key={i}
                            whileHover={{ scale: 1.05, y: -5 }}
                            transition={{ type: "spring", stiffness: 400, damping: 25 }}
                            className="w-32 h-32 md:w-40 md:h-40 rounded-full border border-black/[0.06] flex items-center justify-center bg-white hover:border-black/[0.1] shadow-xl shadow-black/[0.02] transition-colors cursor-pointer"
                        >
                            <img src={company.icon} alt={company.name} className="w-12 h-12 md:w-14 md:h-14 object-contain grayscale opacity-60 hover:opacity-100 hover:grayscale-0 transition-all duration-300" />
                        </motion.div>
                    ))}

                    {/* Featured Lime Circle */}
                    <motion.div
                        whileHover={{ scale: 1.05, y: -5 }}
                        transition={{ type: "spring", stiffness: 400, damping: 25 }}
                        className="w-36 h-36 md:w-48 md:h-48 rounded-full bg-[#CCFF00] flex items-center justify-center relative group cursor-pointer shadow-xl shadow-[#CCFF00]/20"
                    >
                        <span className="text-[#111] font-black text-2xl md:text-3xl -rotate-12 tracking-tight">SLICE</span>
                        <div className="absolute bottom-3 right-3 md:bottom-4 md:right-4 w-10 h-10 bg-[#111] rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                            <ArrowUpRight className="text-[#CCFF00]" size={16} />
                        </div>
                    </motion.div>

                    {/* More Logos */}
                    {COMPANIES.slice(3).map((company, i) => (
                        <motion.div
                            key={i + 3}
                            whileHover={{ scale: 1.05, y: -5 }}
                            transition={{ type: "spring", stiffness: 400, damping: 25 }}
                            className="w-32 h-32 md:w-40 md:h-40 rounded-full border border-black/[0.06] flex items-center justify-center bg-white hover:border-black/[0.1] shadow-xl shadow-black/[0.02] transition-colors cursor-pointer"
                        >
                            <img src={company.icon} alt={company.name} className="w-12 h-12 md:w-14 md:h-14 object-contain grayscale opacity-60 hover:opacity-100 hover:grayscale-0 transition-all duration-300" />
                        </motion.div>
                    ))}
                </div>

            </div>
        </section>
    );
}
