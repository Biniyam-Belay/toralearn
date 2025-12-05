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
        <section className="py-32 bg-[#050505] text-white border-t border-white/5">
            <div className="container px-4 md:px-6 mx-auto max-w-7xl">
                
                {/* --- Header --- */}
                <div className="flex items-center gap-4 mb-16">
                    <span className="text-white/40 text-sm font-mono">02</span>
                    <div className="h-px w-20 bg-white/20" />
                    <div className="px-3 py-1 bg-white/10 rounded-full text-xs uppercase tracking-wider">Investors of Toralearn</div>
                </div>

                <h2 className="text-4xl md:text-5xl font-medium mb-20">
                    Our investors of <span className="inline-block w-4 h-4 bg-white rounded-full mx-2 align-middle animate-pulse" /> Network project
                </h2>

                {/* --- Logo Row --- */}
                <div className="flex flex-wrap justify-center gap-8 md:gap-12">
                    {/* Regular Logos */}
                    {COMPANIES.slice(0, 3).map((company, i) => (
                        <motion.div
                            key={i}
                            whileHover={{ scale: 1.05 }}
                            className="w-32 h-32 md:w-40 md:h-40 rounded-full border border-white/10 flex items-center justify-center bg-white/5 hover:bg-white/10 transition-colors cursor-pointer"
                        >
                            <img src={company.icon} alt={company.name} className="w-12 h-12 object-contain grayscale opacity-70 hover:opacity-100 transition-all" />
                        </motion.div>
                    ))}

                    {/* Featured Orange Circle */}
                    <motion.div
                        whileHover={{ scale: 1.05 }}
                        className="w-40 h-40 md:w-48 md:h-48 rounded-full bg-[#FF4D29] flex items-center justify-center relative group cursor-pointer"
                    >
                        <span className="text-black font-black text-2xl -rotate-12">SLICE</span>
                        <div className="absolute bottom-4 right-4 w-8 h-8 bg-black rounded-full flex items-center justify-center">
                            <ArrowUpRight className="text-white" size={14} />
                        </div>
                    </motion.div>

                    {/* More Logos */}
                    {COMPANIES.slice(3).map((company, i) => (
                        <motion.div
                            key={i + 3}
                            whileHover={{ scale: 1.05 }}
                            className="w-32 h-32 md:w-40 md:h-40 rounded-full border border-white/10 flex items-center justify-center bg-white/5 hover:bg-white/10 transition-colors cursor-pointer"
                        >
                            <img src={company.icon} alt={company.name} className="w-12 h-12 object-contain grayscale opacity-70 hover:opacity-100 transition-all" />
                        </motion.div>
                    ))}
                </div>

            </div>
        </section>
    );
}
