import React from 'react';
import Link from 'next/link';
import { ArrowRight, Code2, Layout, Server, Database, Terminal, Cpu } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { db } from '@/lib/db';

export default async function InterviewLandingPage() {
    const tracks = await db.query.interviewTracks.findMany({
        orderBy: (tracks, { asc }) => [asc(tracks.order)],
        with: {
            modules: {
                with: {
                    challenges: true
                }
            }
        }
    });

    return (
        <div className="min-h-screen bg-[var(--background)] text-[#111] font-sans selection:bg-[#CCFF00]/40 selection:text-[#111] flex flex-col relative overflow-hidden">
            <Navbar />

            <main className="flex-1 relative z-10 pt-32 pb-20 px-6 sm:px-8 max-w-7xl mx-auto w-full">
                {/* Hero Section */}
                <div className="text-center max-w-3xl mx-auto mb-24">
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-white border border-black/[0.04] rounded-full text-[11px] font-bold uppercase tracking-widest text-[#111]/70 mb-8 shadow-sm">
                        <Terminal size={14} />
                        Technical Interview Prep
                    </div>
                    <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-[#111] mb-8 leading-[1.05]">
                        Crush the <span className="bg-[#CCFF00] px-2 leading-none inline-block">Whiteboard</span>.
                    </h1>
                    <p className="text-[16px] md:text-xl text-[#111]/70 leading-relaxed font-medium">
                        Master the coding interview with expert-curated career paths. From behavioral to system design, we've got you covered.
                    </p>
                </div>

                {/* Tracks Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {tracks.map((track) => {
                        const Icon = track.icon === 'Layout' ? Layout : Server;
                        const challengeCount = track.modules.reduce((acc, mod) => acc + mod.challenges.length, 0);

                        return (
                            <Link
                                key={track.id}
                                href={`/interview/${track.id}`}
                                className="group relative bg-white border border-black/[0.04] rounded-[1.5rem] p-10 hover:border-black/[0.1] transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-black/5 overflow-hidden flex flex-col"
                            >
                                <div className="relative z-10 flex flex-col h-full">
                                    <div className="w-14 h-14 rounded-[1rem] bg-black/[0.02] border border-black/[0.04] flex items-center justify-center text-[#111] mb-8 group-hover:bg-[#CCFF00] group-hover:border-[#CCFF00] transition-colors duration-300">
                                        <Icon size={24} />
                                    </div>

                                    <h2 className="text-3xl font-bold text-[#111] mb-4 tracking-tight">
                                        {track.title}
                                    </h2>

                                    <p className="text-[#111]/60 text-[15px] mb-8 flex-1 leading-relaxed font-medium">
                                        {track.description}
                                    </p>

                                    <div className="flex items-center justify-between pt-6 border-t border-black/[0.04]">
                                        <div className="flex items-center gap-3">
                                            <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-[#111]/50 bg-black/[0.03] px-3 py-1.5 rounded-md">
                                                <Code2 size={14} />
                                                {challengeCount} Challenges
                                            </span>
                                        </div>

                                        <div className="w-10 h-10 rounded-full bg-black/[0.03] text-[#111]/50 flex items-center justify-center group-hover:bg-[#111] group-hover:text-[#CCFF00] transition-colors duration-300">
                                            <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                                        </div>
                                    </div>
                                </div>
                            </Link>
                        );
                    })}

                    {/* Coming Soon Card */}
                    <div className="group relative bg-black/[0.02] border border-black/[0.04] rounded-[1.5rem] p-10 opacity-70">
                        <div className="relative z-10 flex flex-col h-full">
                            <div className="w-14 h-14 rounded-[1rem] bg-black/[0.04] border border-black/[0.04] flex items-center justify-center text-[#111]/30 mb-8">
                                <Cpu size={24} />
                            </div>
                            <h2 className="text-3xl font-bold text-[#111]/40 mb-4 tracking-tight">System Design</h2>
                            <p className="text-[#111]/40 text-[15px] mb-8 flex-1 leading-relaxed font-medium">
                                Scalability, distributed systems, and architecture patterns.
                            </p>
                            <div className="pt-6 border-t border-black/[0.04]">
                                <span className="inline-block px-3 py-1.5 rounded-md bg-black/[0.03] text-[10px] font-bold uppercase tracking-widest text-[#111]/40">
                                    Coming Soon
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
}
