import Link from 'next/link';
import { Github, Twitter } from 'lucide-react';

const NAV = [
    {
        title: 'Platform',
        links: [
            { label: 'Dashboard', href: '/dashboard' },
            { label: 'Explore Courses', href: '/explore' },
            { label: 'The Brain', href: '/brain' },
            { label: 'Leaderboard', href: '/leaderboard' },
        ],
    },
    {
        title: 'Resources',
        links: [
            { label: 'Documentation', href: '#' },
            { label: 'Blog', href: '#' },
            { label: 'Community', href: '#' },
        ],
    },
    {
        title: 'Legal',
        links: [
            { label: 'Privacy Policy', href: '#' },
            { label: 'Terms of Service', href: '#' },
        ],
    },
];

export default function Footer() {
    return (
        <footer className="bg-white border-t border-zinc-200">
            <div className="mx-auto max-w-7xl px-6 py-16">
                <div className="grid grid-cols-2 md:grid-cols-5 gap-10 mb-14">
                    {/* Brand */}
                    <div className="col-span-2">
                        <Link href="/" className="inline-flex items-center gap-2.5 mb-5 group">
                            <div className="w-7 h-7 bg-zinc-950 rounded-lg flex items-center justify-center group-hover:bg-zinc-700 transition-colors">
                                <span className="text-white font-bold text-xs tracking-tight">TL</span>
                            </div>
                            <span className="font-semibold text-zinc-950 text-base tracking-tight">ToraLearn</span>
                        </Link>
                        <p className="text-sm text-zinc-500 leading-relaxed max-w-xs">
                            The AI-powered engineering education platform. Master real skills through adaptive, goal-driven curriculums.
                        </p>
                    </div>

                    {/* Nav columns */}
                    {NAV.map((col) => (
                        <div key={col.title}>
                            <h3 className="text-xs font-semibold text-zinc-950 uppercase tracking-widest mb-5">{col.title}</h3>
                            <ul className="space-y-3">
                                {col.links.map((link) => (
                                    <li key={link.label}>
                                        <Link
                                            href={link.href}
                                            className="text-sm text-zinc-500 hover:text-zinc-950 transition-colors"
                                        >
                                            {link.label}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>

                {/* Bottom bar */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-8 border-t border-zinc-100">
                    <p className="text-xs text-zinc-400">
                        &copy; {new Date().getFullYear()} ToraLearn. All rights reserved.
                    </p>
                    <div className="flex items-center gap-5">
                        <a href="#" className="text-zinc-400 hover:text-zinc-950 transition-colors" aria-label="GitHub">
                            <Github size={16} />
                        </a>
                        <a href="#" className="text-zinc-400 hover:text-zinc-950 transition-colors" aria-label="Twitter">
                            <Twitter size={16} />
                        </a>
                    </div>
                </div>
            </div>
        </footer>
    );
}
