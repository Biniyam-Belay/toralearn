import Link from "next/link";
import { ArrowRight, ArrowUpRight, Play, Plus, Activity, Zap, Brain, TrendingUp, Target, Flame, BookOpen, Code2 } from "lucide-react";
import { DeleteProjectButton } from "@/components/project/DeleteProjectButton";
import { EditProjectModal } from "@/components/project/EditProjectModal";
import { getProjects } from "@/lib/project-utils";
import Navbar from "@/components/Navbar";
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
    const level = Math.floor(stats.totalXp / 1000);

    return (
        <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)] flex flex-col font-sans">
            <Navbar user={user} profile={dbUser} />

            <main className="flex-1 w-full max-w-[1440px] mx-auto px-6 sm:px-8 pt-10 pb-24">

                {/* ─── Greeting ─── */}
                <header className="mb-14">
                    <p className="text-[10px] font-bold text-[#111]/70 uppercase tracking-[0.2em] mb-4">
                        Dashboard
                    </p>
                    <h1 className="text-[clamp(2.2rem,4.5vw,3.8rem)] font-bold tracking-[-0.03em] text-[#111] leading-[1.06]">
                        {greeting},{' '}
                        <span className="text-[#111]/70">{displayName}.</span>
                    </h1>
                </header>

                {/* ─── Stats Row ─── */}
                <section className="mb-14">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {/* Streak */}
                        <div className="card-hover bg-white rounded-[1.5rem] p-6 border border-black/[0.04]">
                            <div className="flex items-center gap-2 mb-5">
                                <div className="w-8 h-8 rounded-full bg-[#CCFF00] flex items-center justify-center">
                                    <Flame size={14} className="text-[#111]" />
                                </div>
                                <span className="text-[10px] font-bold text-[#111]/70 uppercase tracking-wider">Streak</span>
                            </div>
                            <div className="text-3xl font-bold text-[#111] tracking-tight">{stats.currentStreak}</div>
                            <div className="text-[11px] text-[#111]/70 mt-1 font-medium">Days</div>
                        </div>

                        {/* XP */}
                        <div className="card-hover bg-white rounded-[1.5rem] p-6 border border-black/[0.04]">
                            <div className="flex items-center gap-2 mb-5">
                                <div className="w-8 h-8 rounded-full bg-[#111] flex items-center justify-center">
                                    <Zap size={14} className="text-white" />
                                </div>
                                <span className="text-[10px] font-bold text-[#111]/70 uppercase tracking-wider">Total XP</span>
                            </div>
                            <div className="text-3xl font-bold text-[#111] tracking-tight">{stats.totalXp.toLocaleString()}</div>
                            <div className="text-[11px] text-[#111]/70 mt-1 font-medium">Points earned</div>
                        </div>

                        {/* Level */}
                        <div className="card-hover bg-white rounded-[1.5rem] p-6 border border-black/[0.04]">
                            <div className="flex items-center gap-2 mb-5">
                                <div className="w-8 h-8 rounded-full bg-[#111] flex items-center justify-center">
                                    <Target size={14} className="text-white" />
                                </div>
                                <span className="text-[10px] font-bold text-[#111]/70 uppercase tracking-wider">Level</span>
                            </div>
                            <div className="text-3xl font-bold text-[#111] tracking-tight">{level}</div>
                            <div className="text-[11px] text-[#111]/70 mt-1 font-medium">
                                <div className="mt-2 h-1 bg-black/[0.04] rounded-full overflow-hidden w-full max-w-[100px]">
                                    <div className="h-full bg-[#CCFF00] rounded-full" style={{ width: `${((stats.totalXp % 1000) / 1000) * 100}%` }} />
                                </div>
                            </div>
                        </div>

                        {/* Admin: New Path */}
                        {dbUser?.role === 'admin' ? (
                            <Link href="/new-path" className="card-hover bg-[#CCFF00] rounded-[1.5rem] p-6 group flex flex-col items-center justify-center text-center cursor-pointer">
                                <Plus size={22} className="text-[#111] mb-2 group-hover:rotate-90 transition-transform duration-500" />
                                <span className="text-[13px] font-bold text-[#111]">Create New Path</span>
                            </Link>
                        ) : (
                            <div className="card-hover bg-white rounded-[1.5rem] p-6 border border-black/[0.04]">
                                <div className="flex items-center gap-2 mb-5">
                                    <div className="w-8 h-8 rounded-full bg-[#111] flex items-center justify-center">
                                        <BookOpen size={14} className="text-white" />
                                    </div>
                                    <span className="text-[10px] font-bold text-[#111]/70 uppercase tracking-wider">Courses</span>
                                </div>
                                <div className="text-3xl font-bold text-[#111] tracking-tight">{enrolledProjects.length}</div>
                                <div className="text-[11px] text-[#111]/70 mt-1 font-medium">Enrolled</div>
                            </div>
                        )}
                    </div>
                </section>

                {/* ─── Active / Continue Project – Hero Card ─── */}
                {latestProject && (
                    <section className="mb-14">
                        <div className="flex items-center gap-3 mb-6">
                            <span className="text-[10px] font-bold text-[#111]/70 uppercase tracking-[0.2em]">Current Focus</span>
                            <div className="h-px flex-1 bg-black/[0.05]" />
                        </div>

                        <Link href={`/project/${latestProject.id}`} className="group block">
                            <div className="card-hover relative overflow-hidden rounded-[2rem] bg-[#111] text-white p-10 sm:p-12">
                                {/* Dot texture */}
                                <div
                                    className="absolute inset-0 opacity-[0.04] pointer-events-none"
                                    style={{
                                        backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)',
                                        backgroundSize: '24px 24px',
                                    }}
                                />
                                {/* Gradient glow */}
                                <div className="absolute top-0 right-0 w-[350px] h-[350px] bg-[#CCFF00]/20 rounded-full blur-[120px] -mr-20 -mt-20 pointer-events-none" />

                                <div className="relative z-10 max-w-2xl">
                                    <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-white/[0.08] rounded-full text-[10px] font-bold uppercase tracking-wider text-white/80 mb-8 border border-white/[0.06]">
                                        <span className="w-1.5 h-1.5 rounded-full bg-[#CCFF00] animate-pulse-soft" />
                                        In Progress
                                    </div>

                                    <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-[-0.03em] mb-5 leading-[1.08]">
                                        {latestProject.name}
                                    </h2>
                                    <p className="text-base text-white/80 leading-relaxed mb-10 max-w-lg">
                                        {latestProject.northStar}
                                    </p>

                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-full bg-[#CCFF00] text-[#111] flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                                            <Play size={14} fill="currentColor" />
                                        </div>
                                        <span className="text-[13px] font-semibold text-white/90 group-hover:text-white transition-colors">
                                            Continue Learning
                                        </span>
                                        <ArrowRight size={16} className="text-white/90 group-hover:text-[#CCFF00] group-hover:translate-x-1 transition-all duration-300" />
                                    </div>
                                </div>
                            </div>
                        </Link>
                    </section>
                )}

                {/* ─── Enrolled Courses ─── */}
                <section className="mb-14">
                    <div className="flex items-center gap-3 mb-6">
                        <span className="text-[10px] font-bold text-[#111]/70 uppercase tracking-[0.2em]">My Learning Path</span>
                        <div className="h-px flex-1 bg-black/[0.05]" />
                        <span className="text-[11px] font-semibold text-[#111]/70">{enrolledProjects.length} Courses</span>
                    </div>

                    {enrolledProjects.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                            {enrolledProjects.map((project) => (
                                <div key={project.id} className="card-hover bg-white rounded-[1.5rem] border border-black/[0.04] overflow-hidden">
                                    {/* Card top accent */}
                                    <div className="h-1.5 bg-[#CCFF00]" />

                                    <div className="p-6">
                                        <div className="flex justify-between items-start mb-5">
                                            <div className="w-10 h-10 rounded-full bg-[#CCFF00]/20 flex items-center justify-center">
                                                <Target size={16} className="text-[#111]" />
                                            </div>
                                            <DeleteProjectButton projectId={project.id} projectName={project.name} isCloned={true} className="p-2 rounded-full text-[#111]/70 hover:text-red-500 hover:bg-red-50 transition-colors" />
                                        </div>

                                        <Link href={`/project/${project.id}`} className="group block">
                                            <h3 className="text-lg font-bold text-[#111] group-hover:text-[#111]/70 transition-colors mb-2 line-clamp-1 tracking-tight">
                                                {project.name}
                                            </h3>
                                            <p className="text-[13px] text-[#111]/70 line-clamp-2 mb-5 leading-relaxed">
                                                {project.northStar}
                                            </p>
                                            <div className="flex items-center justify-between text-[11px] text-[#111]/70 pt-4 border-t border-black/[0.04]">
                                                <span className="font-medium">{project.createdAt ? new Date(project.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'Recent'}</span>
                                                <div className="flex items-center gap-1.5 font-semibold text-[#111]/80 group-hover:text-[#111] transition-colors">
                                                    Continue
                                                    <ArrowRight size={12} className="group-hover:translate-x-0.5 transition-transform" />
                                                </div>
                                            </div>
                                        </Link>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="bg-white rounded-[1.5rem] p-12 border border-black/[0.04] text-center">
                            <div className="w-14 h-14 rounded-full bg-[#CCFF00]/20 flex items-center justify-center mx-auto mb-5">
                                <BookOpen size={22} className="text-[#111]/70" />
                            </div>
                            <p className="text-[#111]/70 mb-4 text-[15px]">You haven't enrolled in any courses yet.</p>
                            <Link href="/explore" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#111] text-white text-[13px] font-semibold hover:bg-[#333] transition-colors">
                                Explore courses <ArrowUpRight size={13} />
                            </Link>
                        </div>
                    )}
                </section>

                {/* ─── Created Projects (admin) ─── */}
                {createdProjects.length > 0 && (
                    <section className="mb-14">
                        <div className="flex items-center gap-3 mb-6">
                            <span className="text-[10px] font-bold text-[#111]/70 uppercase tracking-[0.2em]">Created Courses</span>
                            <div className="h-px flex-1 bg-black/[0.05]" />
                            <span className="text-[11px] font-semibold text-[#111]/70">{createdProjects.length} Projects</span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                            {createdProjects.map((project) => (
                                <div key={project.id} className="card-hover bg-white rounded-[1.5rem] border border-black/[0.04] overflow-hidden">
                                    {/* Card top accent */}
                                    <div className="h-1.5 bg-[#111]" />

                                    <div className="p-6">
                                        <div className="flex justify-between items-start mb-5">
                                            <div className="w-10 h-10 rounded-full bg-black/[0.05] flex items-center justify-center">
                                                <Code2 size={16} className="text-[#111]/60" />
                                            </div>
                                            <div className="flex items-center gap-1">
                                                <EditProjectModal projectId={project.id} initialName={project.name} initialNorthStar={project.northStar || ''} />
                                                <DeleteProjectButton projectId={project.id} projectName={project.name} isCloned={false} className="p-2 rounded-full text-[#111]/70 hover:text-red-500 hover:bg-red-50 transition-colors" />
                                            </div>
                                        </div>

                                        <Link href={`/project/${project.id}`} className="group block">
                                            <h3 className="text-lg font-bold text-[#111] group-hover:text-[#111]/70 transition-colors mb-2 line-clamp-1 tracking-tight">
                                                {project.name}
                                            </h3>
                                            <p className="text-[13px] text-[#111]/70 line-clamp-2 mb-5 leading-relaxed">
                                                {project.northStar}
                                            </p>
                                            <div className="flex items-center justify-between text-[11px] text-[#111]/70 pt-4 border-t border-black/[0.04]">
                                                <span className="font-medium">{project.createdAt ? new Date(project.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'Recent'}</span>
                                                <div className="flex items-center gap-1.5 font-semibold text-[#111]/80 group-hover:text-[#111] transition-colors">
                                                    Open
                                                    <ArrowRight size={12} className="group-hover:translate-x-0.5 transition-transform" />
                                                </div>
                                            </div>
                                        </Link>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>
                )}

                {/* ─── Quick Actions ─── */}
                <section>
                    <div className="flex items-center gap-3 mb-6">
                        <span className="text-[10px] font-bold text-[#111]/70 uppercase tracking-[0.2em]">Quick Actions</span>
                        <div className="h-px flex-1 bg-black/[0.05]" />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <Link href="/brain" className="card-hover group bg-white rounded-[1.5rem] p-7 border border-black/[0.04] flex items-start gap-5">
                            <div className="w-11 h-11 rounded-full bg-[#CCFF00] flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform duration-300">
                                <Brain size={18} className="text-[#111]" />
                            </div>
                            <div>
                                <h4 className="text-[15px] font-bold text-[#111] mb-1 tracking-tight">The Brain</h4>
                                <p className="text-[12px] text-[#111]/70 leading-relaxed">Review your knowledge base & flashcards</p>
                            </div>
                        </Link>

                        <Link href="/stats" className="card-hover group bg-white rounded-[1.5rem] p-7 border border-black/[0.04] flex items-start gap-5">
                            <div className="w-11 h-11 rounded-full bg-[#111] flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform duration-300">
                                <Activity size={18} className="text-white" />
                            </div>
                            <div>
                                <h4 className="text-[15px] font-bold text-[#111] mb-1 tracking-tight">Analytics</h4>
                                <p className="text-[12px] text-[#111]/70 leading-relaxed">Track your learning velocity & progress</p>
                            </div>
                        </Link>

                        <Link href="/explore" className="card-hover group bg-white rounded-[1.5rem] p-7 border border-black/[0.04] flex items-start gap-5">
                            <div className="w-11 h-11 rounded-full bg-[#111] flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform duration-300">
                                <Zap size={18} className="text-white" />
                            </div>
                            <div>
                                <h4 className="text-[15px] font-bold text-[#111] mb-1 tracking-tight">Explore</h4>
                                <p className="text-[12px] text-[#111]/70 leading-relaxed">Discover new paths & courses</p>
                            </div>
                        </Link>
                    </div>
                </section>
            </main>
        </div>
    );
}
