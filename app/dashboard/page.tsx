import Link from "next/link";
import { ArrowRight, Play, Plus, Activity, Zap, Brain, TrendingUp, Target } from "lucide-react";
import { DeleteProjectButton } from "@/components/project/DeleteProjectButton";
import { EditProjectModal } from "@/components/project/EditProjectModal";
import { getProjects } from "@/lib/project-utils";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { getUserStats } from "@/app/actions";
import { createClient } from "@/lib/supabase/server";
import { db } from "@/lib/db";
import { users } from "@/db/schema";

export const dynamic = "force-dynamic";

export default async function Dashboard() {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    let dbUser = null;
    if (user) {
        // @ts-ignore
        dbUser = await db.query.users.findFirst({
            where: (users, { eq }) => eq(users.clerkId, user.id),
        });
    }

    const projects = await getProjects(user?.id);
    const stats = await getUserStats();

    const enrolledProjects = projects.filter(p => p.clonedFromId);
    const createdProjects = projects.filter(p => !p.clonedFromId);

    const hour = new Date().getHours();
    const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
    const displayName = dbUser?.name || dbUser?.username || user?.email?.split('@')[0] || "Learner";

    const latestProject = enrolledProjects[0] || createdProjects[0];

    return (
        <div className="min-h-screen bg-[#050505] text-white font-sans selection:bg-[#FF4D29] selection:text-white flex flex-col">
            <Navbar user={user} profile={dbUser} />

            <main className="flex-1 w-full max-w-7xl mx-auto px-6 py-32">

                {/* Header with Stats Grid */}
                <header className="mb-16">
                    <h1 className="text-5xl md:text-6xl font-medium tracking-tighter text-white mb-2">
                        {greeting}, <span className="text-white/60">{displayName}</span>.
                    </h1>

                    {/* Stats Bento */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-12">
                        <div className="bg-[#111] rounded-2xl p-6 border border-white/5 hover:border-[#FF4D29]/30 transition-all hover:scale-[1.02]">
                            <div className="flex items-center gap-2 mb-2">
                                <TrendingUp size={16} className="text-[#FF4D29]" />
                                <span className="text-xs uppercase tracking-wider text-white/40">Streak</span>
                            </div>
                            <div className="text-3xl font-bold text-white">{stats.currentStreak}</div>
                            <div className="text-xs text-white/60 mt-1">Days</div>
                        </div>

                        <div className="bg-[#111] rounded-2xl p-6 border border-white/5 hover:border-[#FF4D29]/30 transition-all hover:scale-[1.02]">
                            <div className="flex items-center gap-2 mb-2">
                                <Zap size={16} className="text-[#FF4D29]" />
                                <span className="text-xs uppercase tracking-wider text-white/40">Total XP</span>
                            </div>
                            <div className="text-3xl font-bold text-white">{stats.totalXp.toLocaleString()}</div>
                            <div className="text-xs text-white/60 mt-1">Points</div>
                        </div>

                        <div className="bg-[#111] rounded-2xl p-6 border border-white/5 hover:border-[#FF4D29]/30 transition-all hover:scale-[1.02]">
                            <div className="flex items-center gap-2 mb-2">
                                <Target size={16} className="text-[#FF4D29]" />
                                <span className="text-xs uppercase tracking-wider text-white/40">Level</span>
                            </div>
                            <div className="text-3xl font-bold text-white">{Math.floor(stats.totalXp / 1000)}</div>
                            <div className="text-xs text-white/60 mt-1">Current</div>
                        </div>

                        {dbUser?.role === 'admin' && (
                            <Link href="/new-path" className="bg-[#FF4D29] rounded-2xl p-6 border border-[#FF4D29] hover:bg-[#FF4D29]/90 transition-all hover:scale-[1.02] group flex flex-col justify-center items-center shadow-lg shadow-[#FF4D29]/20">
                                <Plus size={24} className="text-white mb-2 group-hover:rotate-90 transition-transform duration-300" />
                                <span className="text-sm font-bold text-white">New Path</span>
                            </Link>
                        )}
                    </div>
                </header>

                {/* Active Project - Hero Card */}
                {latestProject && (
                    <section className="mb-16">
                        <div className="flex items-center gap-2 mb-6">
                            <span className="text-xs font-bold uppercase tracking-widest text-white/40">Current Focus</span>
                            <div className="h-px flex-1 bg-white/10" />
                        </div>
                        <Link href={`/project/${latestProject.id}`} className="group block">
                            <div className="relative overflow-hidden rounded-3xl bg-[#FF4D29] text-white p-12 transition-all duration-500 hover:scale-[1.02] shadow-2xl shadow-[#FF4D29]/20">
                                <div className="relative z-10 max-w-2xl">
                                    <h2 className="text-4xl md:text-5xl font-medium tracking-tight mb-6 group-hover:underline decoration-1 underline-offset-8">
                                        {latestProject.name}
                                    </h2>
                                    <p className="text-lg text-white/80 font-light leading-relaxed mb-8">
                                        {latestProject.northStar}
                                    </p>
                                    <div className="flex items-center gap-3 text-sm font-medium">
                                        <span className="flex items-center justify-center w-10 h-10 rounded-full bg-white text-[#FF4D29]">
                                            <Play size={14} fill="currentColor" />
                                        </span>
                                        <span>Continue Learning</span>
                                        <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                                    </div>
                                </div>
                                <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-black/10 rounded-full blur-[100px] -mr-20 -mt-20" />
                            </div>
                        </Link>
                    </section>
                )}

                {/* Learning Path - Bento Grid */}
                <section className="mb-16">
                    <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center gap-2">
                            <span className="text-xs font-bold uppercase tracking-widest text-white/40">My Learning Path</span>
                            <div className="h-px w-20 bg-white/10" />
                            <span className="text-xs text-white/40">{enrolledProjects.length} Courses</span>
                        </div>
                    </div>

                    {enrolledProjects.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {enrolledProjects.map((project) => (
                                <Link
                                    key={project.id}
                                    href={`/project/${project.id}`}
                                    className="group block"
                                >
                                    <div className="bg-[#111] rounded-2xl p-6 border border-white/5 hover:border-[#FF4D29]/30 transition-all h-full">
                                        <div className="flex justify-between items-start mb-4">
                                            <div className="w-10 h-10 rounded-full bg-[#FF4D29]/20 flex items-center justify-center">
                                                <Target size={20} className="text-[#FF4D29]" />
                                            </div>
                                            <DeleteProjectButton projectId={project.id} projectName={project.name} isCloned={true} />
                                        </div>
                                        <h3 className="text-lg font-medium text-white group-hover:text-[#FF4D29] transition-colors mb-2 line-clamp-1">
                                            {project.name}
                                        </h3>
                                        <p className="text-sm text-white/60 line-clamp-2 mb-4">
                                            {project.northStar}
                                        </p>
                                        <div className="flex items-center justify-between text-xs text-white/40 pt-4 border-t border-white/5">
                                            <span>{project.createdAt ? new Date(project.createdAt).toLocaleDateString() : 'Recent'}</span>
                                            <ArrowRight size={14} className="group-hover:translate-x-1 group-hover:text-[#FF4D29] transition-all" />
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    ) : (
                        <div className="bg-[#111] rounded-2xl p-12 border border-white/5 text-center">
                            <p className="text-white/60 mb-4">You haven't enrolled in any courses yet.</p>
                            <Link href="/explore" className="text-[#FF4D29] hover:underline font-medium">Explore courses</Link>
                        </div>
                    )}
                </section>

                {/* Created Projects */}
                {createdProjects.length > 0 && (
                    <section className="mb-16">
                        <div className="flex items-center justify-between mb-6">
                            <div className="flex items-center gap-2">
                                <span className="text-xs font-bold uppercase tracking-widest text-white/40">Created Courses</span>
                                <div className="h-px w-20 bg-white/10" />
                                <span className="text-xs text-white/40">{createdProjects.length} Projects</span>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {createdProjects.map((project) => (
                                <Link
                                    key={project.id}
                                    href={`/project/${project.id}`}
                                    className="group block"
                                >
                                    <div className="bg-[#111] rounded-2xl p-6 border border-white/5 hover:border-[#FF4D29]/30 transition-all h-full">
                                        <div className="flex justify-between items-start mb-4">
                                            <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center">
                                                <Brain size={20} className="text-white" />
                                            </div>
                                            <div className="flex gap-2">
                                                <EditProjectModal projectId={project.id} initialName={project.name} initialNorthStar={project.northStar || ''} />
                                                <DeleteProjectButton projectId={project.id} projectName={project.name} isCloned={false} />
                                            </div>
                                        </div>
                                        <h3 className="text-lg font-medium text-white group-hover:text-[#FF4D29] transition-colors mb-2 line-clamp-1">
                                            {project.name}
                                        </h3>
                                        <p className="text-sm text-white/60 line-clamp-2 mb-4">
                                            {project.northStar}
                                        </p>
                                        <div className="flex items-center justify-between text-xs text-white/40 pt-4 border-t border-white/5">
                                            <span>{project.createdAt ? new Date(project.createdAt).toLocaleDateString() : 'Recent'}</span>
                                            <ArrowRight size={14} className="group-hover:translate-x-1 group-hover:text-[#FF4D29] transition-all" />
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </section>
                )}

                {/* Quick Links */}
                <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <Link href="/brain" className="group block bg-[#111] rounded-2xl p-8 border border-white/5 hover:border-[#FF4D29]/30 transition-all hover:scale-[1.02]">
                        <div className="mb-4 w-12 h-12 rounded-full bg-white/10 flex items-center justify-center text-white group-hover:bg-[#FF4D29] transition-all">
                            <Brain size={24} />
                        </div>
                        <h4 className="text-lg font-medium mb-2 text-white">The Brain</h4>
                        <p className="text-sm text-white/60">Review your knowledge base</p>
                    </Link>

                    <Link href="/stats" className="group block bg-[#111] rounded-2xl p-8 border border-white/5 hover:border-[#FF4D29]/30 transition-all hover:scale-[1.02]">
                        <div className="mb-4 w-12 h-12 rounded-full bg-white/10 flex items-center justify-center text-white group-hover:bg-[#FF4D29] transition-all">
                            <Activity size={24} />
                        </div>
                        <h4 className="text-lg font-medium mb-2 text-white">Analytics</h4>
                        <p className="text-sm text-white/60">Check learning velocity</p>
                    </Link>

                    <Link href="/explore" className="group block bg-[#111] rounded-2xl p-8 border border-white/5 hover:border-[#FF4D29]/30 transition-all hover:scale-[1.02]">
                        <div className="mb-4 w-12 h-12 rounded-full bg-white/10 flex items-center justify-center text-white group-hover:bg-[#FF4D29] transition-all">
                            <Zap size={24} />
                        </div>
                        <h4 className="text-lg font-medium mb-2 text-white">Explore</h4>
                        <p className="text-sm text-white/60">Discover new paths</p>
                    </Link>
                </section>

            </main>
            <Footer />
        </div>
    );
}
