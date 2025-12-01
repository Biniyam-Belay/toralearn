import Link from "next/link";
import { ArrowRight, Play, Plus, Activity, Zap, Brain } from "lucide-react";
import { getProjects } from "@/lib/project-utils";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { getUserStats } from "@/app/actions";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function Dashboard() {
    const projects = await getProjects();
    const stats = await getUserStats();
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    const hour = new Date().getHours();
    const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
    const displayName = user?.email?.split('@')[0] || "Learner";
    const latestProject = projects[0];

    return (
        <div className="min-h-screen bg-[#FAFAFA] text-slate-900 font-sans selection:bg-black selection:text-white flex flex-col">
            <Navbar user={user} />

            <main className="flex-1 w-full max-w-5xl mx-auto px-6 py-16">

                {/* Header - Minimal & Typography Focused */}
                <header className="mb-20 animate-in fade-in slide-in-from-bottom-4 duration-700">
                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
                        <div>
                            <h1 className="text-5xl md:text-6xl font-medium tracking-tighter text-black mb-2">
                                {greeting}, <span className="text-slate-400">{displayName}</span>.
                            </h1>
                            <div className="flex items-center gap-6 text-sm font-medium text-slate-500 mt-4">
                                <div className="flex items-center gap-2">
                                    <span className="w-1.5 h-1.5 rounded-full bg-orange-500" />
                                    <span>{stats.currentStreak} Day Streak</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                                    <span>{stats.totalXp.toLocaleString()} XP</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                                    <span>Level {Math.floor(stats.totalXp / 1000)}</span>
                                </div>
                            </div>
                        </div>

                        <Link href="/new-path" className="group flex items-center gap-2 text-sm font-bold uppercase tracking-widest hover:text-indigo-600 transition-colors">
                            <Plus size={16} />
                            <span>New Project</span>
                        </Link>
                    </div>
                </header>

                {/* Active Project - Heroic, no card borders */}
                {latestProject && (
                    <section className="mb-24 animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-100">
                        <p className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-6">Current Focus</p>
                        <Link href={`/project/${latestProject.id}`} className="group block">
                            <div className="relative overflow-hidden rounded-2xl bg-black text-white p-10 md:p-16 transition-transform duration-500 hover:scale-[1.01]">
                                <div className="relative z-10 max-w-2xl">
                                    <h2 className="text-4xl md:text-5xl font-medium tracking-tight mb-6 group-hover:underline decoration-1 underline-offset-8">
                                        {latestProject.name}
                                    </h2>
                                    <p className="text-lg text-slate-400 font-light leading-relaxed mb-8">
                                        {latestProject.northStar}
                                    </p>
                                    <div className="flex items-center gap-3 text-sm font-medium">
                                        <span className="flex items-center justify-center w-8 h-8 rounded-full bg-white text-black">
                                            <Play size={12} fill="currentColor" />
                                        </span>
                                        <span>Continue Learning</span>
                                    </div>
                                </div>
                                {/* Subtle Abstract Art */}
                                <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-900/20 rounded-full blur-[120px] -mr-20 -mt-20 pointer-events-none" />
                            </div>
                        </Link>
                    </section>
                )}

                {/* Project List - Minimal Table Style */}
                <section className="mb-24 animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-200">
                    <div className="flex items-end justify-between mb-8 border-b border-slate-200 pb-4">
                        <h3 className="text-xl font-medium tracking-tight">Your Library</h3>
                        <span className="text-sm text-slate-400">{projects.length} Projects</span>
                    </div>

                    <div className="space-y-0">
                        {projects.slice(1).map((project) => (
                            <Link
                                key={project.id}
                                href={`/project/${project.id}`}
                                className="group flex items-center justify-between py-6 border-b border-slate-100 hover:border-slate-300 transition-colors"
                            >
                                <div className="flex-1">
                                    <h4 className="text-lg font-medium text-slate-900 group-hover:text-indigo-600 transition-colors">{project.name}</h4>
                                    <p className="text-sm text-slate-500 mt-1 line-clamp-1 max-w-md">{project.northStar}</p>
                                </div>
                                <div className="flex items-center gap-8">
                                    <span className="text-xs font-medium text-slate-400 uppercase tracking-wider hidden sm:block">
                                        {project.createdAt ? new Date(project.createdAt).toLocaleDateString() : 'Recent'}
                                    </span>
                                    <ArrowRight size={18} className="text-slate-300 group-hover:text-indigo-600 group-hover:translate-x-1 transition-all" />
                                </div>
                            </Link>
                        ))}
                        {projects.length <= 1 && (
                            <div className="py-12 text-center text-slate-400 italic">
                                No other projects yet.
                            </div>
                        )}
                    </div>
                </section>

                {/* Quick Links - Minimal Grid */}
                <section className="grid grid-cols-1 md:grid-cols-3 gap-8 animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-300">
                    <Link href="/brain" className="group block">
                        <div className="mb-4 w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-900 group-hover:bg-black group-hover:text-white transition-colors">
                            <Brain size={20} />
                        </div>
                        <h4 className="text-lg font-medium mb-1">The Brain</h4>
                        <p className="text-sm text-slate-500">Review your knowledge base.</p>
                    </Link>

                    <Link href="/stats" className="group block">
                        <div className="mb-4 w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-900 group-hover:bg-black group-hover:text-white transition-colors">
                            <Activity size={20} />
                        </div>
                        <h4 className="text-lg font-medium mb-1">Analytics</h4>
                        <p className="text-sm text-slate-500">Check your learning velocity.</p>
                    </Link>

                    <Link href="/new-path" className="group block">
                        <div className="mb-4 w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-900 group-hover:bg-black group-hover:text-white transition-colors">
                            <Zap size={20} />
                        </div>
                        <h4 className="text-lg font-medium mb-1">New Path</h4>
                        <p className="text-sm text-slate-500">Start something new.</p>
                    </Link>
                </section>

            </main>
            <Footer />
        </div>
    );
}
