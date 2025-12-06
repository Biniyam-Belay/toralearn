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
        <div className="min-h-screen bg-[#050505] text-white font-sans selection:bg-[#FF4D29] selection:text-white flex flex-col relative overflow-hidden">
            <Navbar />

            <main className="flex-1 relative z-10 pt-32 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
                {/* Hero Section */}
                <div className="text-center max-w-3xl mx-auto mb-24">
                    <div className="inline-flex items-center gap-2 px-4 py-2 bg-[#FF4D29]/10 border border-[#FF4D29]/20 rounded-full text-xs font-bold uppercase tracking-widest text-[#FF4D29] mb-8">
                        <Terminal size={14} />
                        Technical Interview Prep
                    </div>
                    <h1 className="text-5xl md:text-7xl font-bold tracking-tighter text-white mb-8">
                        Crush the <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FF4D29] to-[#FF8066]">Whiteboard</span>.
                    </h1>
                    <p className="text-xl text-gray-400 leading-relaxed">
                        Master the coding interview with expert-curated career paths. From behavioral to system design, we've got you covered.
                    </p>
                </div>

                {/* Tracks Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {tracks.map((track) => {
                        const Icon = track.icon === 'Layout' ? Layout : Server;
                        const challengeCount = track.modules.reduce((acc, mod) => acc + mod.challenges.length, 0);

                        return (
                            <Link
                                key={track.id}
                                href={`/interview/${track.id}`}
                                className="group relative bg-[#111] border border-white/5 rounded-3xl p-10 hover:border-[#FF4D29]/30 transition-all duration-300 hover:-translate-y-1 overflow-hidden"
                            >
                                {/* Hover Glow */}
                                <div className="absolute inset-0 bg-gradient-to-br from-[#FF4D29]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                                <div className="relative z-10 flex flex-col h-full">
                                    <div className="w-16 h-16 rounded-2xl bg-[#FF4D29]/10 border border-[#FF4D29]/20 flex items-center justify-center text-[#FF4D29] mb-8 group-hover:scale-110 transition-transform duration-300 shadow-[0_0_30px_rgba(255,77,41,0.1)]">
                                        <Icon size={32} />
                                    </div>

                                    <h2 className="text-3xl font-bold text-white mb-4 group-hover:text-[#FF4D29] transition-colors">
                                        {track.title}
                                    </h2>

                                    <p className="text-gray-400 text-lg mb-8 flex-1 leading-relaxed">
                                        {track.description}
                                    </p>

                                    <div className="flex items-center justify-between pt-8 border-t border-white/5">
                                        <div className="flex items-center gap-3">
                                            <span className="flex items-center gap-1.5 text-sm font-medium text-gray-300 bg-white/5 px-3 py-1.5 rounded-full">
                                                <Code2 size={14} />
                                                {challengeCount} Challenges
                                            </span>
                                        </div>

                                        <div className="w-10 h-10 rounded-full bg-white text-black flex items-center justify-center group-hover:bg-[#FF4D29] group-hover:text-white transition-colors duration-300">
                                            <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                                        </div>
                                    </div>
                                </div>
                            </Link>
                        );
                    })}

                    {/* Coming Soon Card */}
                    <div className="group relative bg-[#0A0A0A] border border-white/5 rounded-3xl p-10 opacity-60 hover:opacity-100 transition-opacity">
                        <div className="relative z-10 flex flex-col h-full">
                            <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center text-gray-500 mb-8">
                                <Cpu size={32} />
                            </div>
                            <h2 className="text-3xl font-bold text-gray-500 mb-4">System Design</h2>
                            <p className="text-gray-600 text-lg mb-8 flex-1 leading-relaxed">
                                Scalability, distributed systems, and architecture patterns.
                            </p>
                            <div className="pt-8 border-t border-white/5">
                                <span className="inline-block px-4 py-2 rounded-full bg-white/5 text-xs font-bold uppercase tracking-widest text-gray-500">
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
