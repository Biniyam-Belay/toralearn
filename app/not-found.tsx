'use client';

import Link from 'next/link';
import { Home, ArrowLeft, Ghost } from 'lucide-react';

export default function NotFound() {
    return (
        <div className="min-h-screen bg-[#050505] text-white flex flex-col items-center justify-center p-4 relative overflow-hidden">
            {/* Background Decorations */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
                <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-[#FF4D29]/5 rounded-full blur-[120px]" />
                <div className="absolute bottom-1/4 left-1/4 w-[500px] h-[500px] bg-[#FF4D29]/5 rounded-full blur-[150px]" />
            </div>

            <div className="relative z-10 text-center max-w-lg mx-auto">
                <div className="mb-8 flex justify-center">
                    <div className="w-24 h-24 bg-[#FF4D29]/10 rounded-full flex items-center justify-center border border-[#FF4D29]/20 animate-pulse">
                        <Ghost size={48} className="text-[#FF4D29]" />
                    </div>
                </div>

                <h1 className="text-8xl font-bold tracking-tighter mb-4 text-transparent bg-clip-text bg-gradient-to-b from-white to-white/40">
                    404
                </h1>

                <h2 className="text-2xl font-medium text-white mb-4">
                    Page Not Found
                </h2>

                <p className="text-white/60 mb-8 leading-relaxed">
                    The page you are looking for doesn't exist or has been moved.
                    Let's get you back on track.
                </p>

                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    <Link
                        href="/"
                        className="flex items-center justify-center gap-2 px-6 py-3 bg-[#FF4D29] text-white rounded-lg font-medium hover:bg-[#FF4D29]/90 transition-all hover:scale-[1.02] shadow-lg shadow-[#FF4D29]/20"
                    >
                        <Home size={18} />
                        Return Home
                    </Link>

                    <button
                        onClick={() => window.history.back()}
                        className="flex items-center justify-center gap-2 px-6 py-3 bg-white/5 text-white rounded-lg font-medium hover:bg-white/10 transition-all hover:scale-[1.02] border border-white/10"
                    >
                        <ArrowLeft size={18} />
                        Go Back
                    </button>
                </div>
            </div>

            <div className="absolute bottom-8 text-white/20 text-sm">
                ToraLearn
            </div>
        </div>
    );
}
