'use client';

import Link from 'next/link';
import { Home, ArrowLeft, Ghost } from 'lucide-react';

export default function NotFound() {
    return (
        <div className="min-h-screen bg-[var(--background)] text-[#111] flex flex-col items-center justify-center p-4 relative overflow-hidden font-sans">
            {/* Background Decorations */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
                <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-[#CCFF00]/20 rounded-full blur-[120px]" />
                <div className="absolute bottom-1/4 left-1/4 w-[500px] h-[500px] bg-black/[0.02] rounded-full blur-[150px]" />
            </div>

            <div className="relative z-10 text-center max-w-lg mx-auto">
                <div className="mb-10 flex justify-center">
                    <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center border border-black/[0.04] shadow-xl shadow-black/[0.02] animate-pulse">
                        <Ghost size={48} className="text-[#111]" />
                    </div>
                </div>

                <h1 className="text-8xl md:text-9xl font-bold tracking-tighter mb-4 text-[#111]">
                    404
                </h1>

                <h2 className="text-2xl font-bold text-[#111] mb-4 tracking-tight">
                    Page Not Found
                </h2>

                <p className="text-[#111]/60 mb-10 leading-relaxed font-medium">
                    The page you are looking for doesn't exist or has been moved.
                    Let's get you back on track.
                </p>

                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    <Link
                        href="/"
                        className="flex items-center justify-center gap-2 px-8 py-4 bg-[#111] text-[#CCFF00] rounded-full font-bold hover:bg-[#333] transition-all hover:scale-[1.02] active:scale-95 shadow-xl shadow-black/10"
                    >
                        <Home size={18} />
                        Return Home
                    </Link>

                    <button
                        onClick={() => window.history.back()}
                        className="flex items-center justify-center gap-2 px-8 py-4 bg-white text-[#111] rounded-full font-bold hover:bg-black/[0.02] transition-all hover:scale-[1.02] active:scale-95 border border-black/[0.06] shadow-sm"
                    >
                        <ArrowLeft size={18} />
                        Go Back
                    </button>
                </div>
            </div>

            <div className="absolute bottom-8 text-[#111]/30 text-[11px] font-bold uppercase tracking-widest">
                ToraLearn
            </div>
        </div>
    );
}
