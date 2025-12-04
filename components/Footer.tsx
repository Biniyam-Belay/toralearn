import Link from 'next/link';
import { Sparkles, Github, Twitter, Heart } from 'lucide-react';

export default function Footer() {
    return (
        <footer className="bg-muted/30 border-t border-border py-12 sm:py-16">
            <div className="mx-auto max-w-[1200px] px-6">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">

                    {/* Brand */}
                    <div className="col-span-1 md:col-span-1">
                        <div className="flex items-center gap-2 mb-4">
                            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                                <Sparkles className="h-4 w-4" />
                            </div>
                            <span className="font-semibold text-lg text-foreground">ToraLearn</span>
                        </div>
                        <p className="text-muted-foreground text-sm leading-relaxed">
                            The AI-powered learning engine. Master any skill with personalized curriculums.
                        </p>
                    </div>

                    {/* Links */}
                    <div>
                        <h3 className="text-xs font-semibold text-foreground tracking-wider uppercase mb-4">Platform</h3>
                        <ul className="space-y-3">
                            <li><Link href="/" className="text-muted-foreground hover:text-foreground text-sm transition-colors">Dashboard</Link></li>
                            <li><Link href="/new-path" className="text-muted-foreground hover:text-foreground text-sm transition-colors">New Path</Link></li>
                            <li><Link href="/brain" className="text-muted-foreground hover:text-foreground text-sm transition-colors">The Brain</Link></li>
                            <li><Link href="/stats" className="text-muted-foreground hover:text-foreground text-sm transition-colors">Analytics</Link></li>
                        </ul>
                    </div>

                    <div>
                        <h3 className="text-xs font-semibold text-foreground tracking-wider uppercase mb-4">Resources</h3>
                        <ul className="space-y-3">
                            <li><a href="#" className="text-muted-foreground hover:text-foreground text-sm transition-colors">Documentation</a></li>
                            <li><a href="#" className="text-muted-foreground hover:text-foreground text-sm transition-colors">Blog</a></li>
                            <li><a href="#" className="text-muted-foreground hover:text-foreground text-sm transition-colors">Community</a></li>
                        </ul>
                    </div>

                    <div>
                        <h3 className="text-xs font-semibold text-foreground tracking-wider uppercase mb-4">Legal</h3>
                        <ul className="space-y-3">
                            <li><a href="#" className="text-muted-foreground hover:text-foreground text-sm transition-colors">Privacy</a></li>
                            <li><a href="#" className="text-muted-foreground hover:text-foreground text-sm transition-colors">Terms</a></li>
                        </ul>
                    </div>
                </div>

                <div className="border-t border-border pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
                    <p className="text-muted-foreground text-sm">
                        &copy; {new Date().getFullYear()} ToraLearn. All rights reserved.
                    </p>
                    <div className="flex items-center gap-6">
                        <a href="#" className="text-muted-foreground hover:text-foreground transition-colors" aria-label="GitHub"><Github size={20} /></a>
                        <a href="#" className="text-muted-foreground hover:text-foreground transition-colors" aria-label="Twitter"><Twitter size={20} /></a>
                    </div>
                </div>
            </div>
        </footer>
    );
}
