import Link from 'next/link';
import { Github, Twitter } from 'lucide-react';

export default function Footer() {
    return (
        <footer className="bg-[#050505] border-t border-white/5 py-12 sm:py-20 text-white">
            <div className="mx-auto max-w-7xl px-6">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">

                    {/* Brand */}
                    <div className="col-span-1 md:col-span-1">
                        <div className="flex items-center gap-2 mb-6 group">
                            <div className="w-8 h-8 bg-[#FF4D29] rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                                <span className="text-white font-bold text-lg">T</span>
                            </div>
                            <span className="font-bold text-xl tracking-tight text-white">ToraLearn</span>
                        </div>
                        <p className="text-white/60 text-sm leading-relaxed max-w-xs">
                            The AI-powered learning engine. Master any skill with personalized, adaptive curriculums.
                        </p>
                    </div>

                    {/* Links */}
                    <div>
                        <h3 className="text-xs font-bold text-white tracking-widest uppercase mb-6">Platform</h3>
                        <ul className="space-y-4">
                            <li><Link href="/" className="text-white/60 hover:text-[#FF4D29] text-sm transition-colors">Dashboard</Link></li>
                            <li><Link href="/new-path" className="text-white/60 hover:text-[#FF4D29] text-sm transition-colors">New Path</Link></li>
                            <li><Link href="/brain" className="text-white/60 hover:text-[#FF4D29] text-sm transition-colors">The Brain</Link></li>
                            <li><Link href="/stats" className="text-white/60 hover:text-[#FF4D29] text-sm transition-colors">Analytics</Link></li>
                        </ul>
                    </div>

                    <div>
                        <h3 className="text-xs font-bold text-white tracking-widest uppercase mb-6">Resources</h3>
                        <ul className="space-y-4">
                            <li><a href="#" className="text-white/60 hover:text-[#FF4D29] text-sm transition-colors">Documentation</a></li>
                            <li><a href="#" className="text-white/60 hover:text-[#FF4D29] text-sm transition-colors">Blog</a></li>
                            <li><a href="#" className="text-white/60 hover:text-[#FF4D29] text-sm transition-colors">Community</a></li>
                        </ul>
                    </div>

                    <div>
                        <h3 className="text-xs font-bold text-white tracking-widest uppercase mb-6">Legal</h3>
                        <ul className="space-y-4">
                            <li><a href="#" className="text-white/60 hover:text-[#FF4D29] text-sm transition-colors">Privacy</a></li>
                            <li><a href="#" className="text-white/60 hover:text-[#FF4D29] text-sm transition-colors">Terms</a></li>
                        </ul>
                    </div>
                </div>

                <div className="border-t border-white/5 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
                    <p className="text-white/40 text-sm">
                        &copy; {new Date().getFullYear()} ToraLearn. All rights reserved.
                    </p>
                    <div className="flex items-center gap-6">
                        <a href="#" className="text-white/40 hover:text-[#FF4D29] transition-colors" aria-label="GitHub"><Github size={20} /></a>
                        <a href="#" className="text-white/40 hover:text-[#FF4D29] transition-colors" aria-label="Twitter"><Twitter size={20} /></a>
                    </div>
                </div>
            </div>
        </footer>
    );
}
