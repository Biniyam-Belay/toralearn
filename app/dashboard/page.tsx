import Link from "next/link";
import { ArrowRight, Play, Plus, Activity, Zap, Brain } from "lucide-react";
import { DeleteProjectButton } from "@/components/project/DeleteProjectButton";
import { EditProjectModal } from "@/components/project/EditProjectModal";
import { getProjects } from "@/lib/project-utils";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { getUserStats } from "@/app/actions";
import { createClient } from "@/lib/supabase/server";
import { db } from "@/lib/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

export default async function Dashboard() {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    // Fetch user profile from DB
    let dbUser = null;
    if (user) {
        // @ts-ignore - Drizzle types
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
    // Use DB name, then DB username, then email part
    const displayName = dbUser?.name || dbUser?.username || user?.email?.split('@')[0] || "Learner";

    // Prioritize enrolled projects for "Current Focus"
    const latestProject = enrolledProjects[0] || createdProjects[0];

    return (
        <div className="min-h-screen bg-background text-foreground font-sans selection:bg-primary selection:text-primary-foreground flex flex-col">
            <Navbar user={user} profile={dbUser} />

            <main className="flex-1 w-full max-w-5xl mx-auto px-6 py-16">

                {/* Header - Minimal & Typography Focused */}
                <header className="mb-20 animate-in fade-in slide-in-from-bottom-4 duration-700">
                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
                        <div>
                            <h1 className="text-5xl md:text-6xl font-medium tracking-tighter text-foreground mb-2">
                                {greeting}, <span className="text-muted-foreground">{displayName}</span>.
                            </h1>
                            <div className="flex items-center gap-6 text-sm font-medium text-muted-foreground mt-4">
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

                        <Link href="/new-path" className="group flex items-center gap-2 text-sm font-bold uppercase tracking-widest hover:text-primary transition-colors">
                            <Plus size={16} />
                            <span>New Project</span>
                        </Link>
                    </div>
                </header>

                {/* Active Project - Heroic, no card borders */}
                {latestProject && (
                    <section className="mb-24 animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-100">
                        <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-6">Current Focus</p>
                        <Link href={`/project/${latestProject.id}`} className="group block">
                            <div className="relative overflow-hidden rounded-2xl bg-primary text-primary-foreground p-10 md:p-16 transition-transform duration-500 hover:scale-[1.01]">
                                <div className="relative z-10 max-w-2xl">
                                    <h2 className="text-4xl md:text-5xl font-medium tracking-tight mb-6 group-hover:underline decoration-1 underline-offset-8">
                                        {latestProject.name}
                                    </h2>
                                    <p className="text-lg text-primary-foreground/80 font-light leading-relaxed mb-8">
                                        {latestProject.northStar}
                                    </p>
                                    <div className="flex items-center gap-3 text-sm font-medium">
                                        <span className="flex items-center justify-center w-8 h-8 rounded-full bg-primary-foreground text-primary">
                                            <Play size={12} fill="currentColor" />
                                        </span>
                                        <span>Continue Learning</span>
                                    </div>
                                </div>
                                {/* Subtle Abstract Art */}
                                <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-accent/20 rounded-full blur-[120px] -mr-20 -mt-20 pointer-events-none" />

                                <div className="absolute top-6 right-6 z-20 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <div className="bg-background/20 backdrop-blur-md rounded-full p-1 hover:bg-background/40 transition-colors">
                                        <DeleteProjectButton
                                            projectId={latestProject.id}
                                            projectName={latestProject.name}
                                            isCloned={!!latestProject.clonedFromId}
                                            className="text-white/70 hover:text-white hover:bg-white/20"
                                        />
                                    </div>
                                </div>
                            </div>
                        </Link>
                    </section>
                )}

                {/* Enrolled Projects (Learning Path) */}
                <section className="mb-16 animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-200">
                    <div className="flex items-end justify-between mb-8 border-b border-border pb-4">
                        <h3 className="text-xl font-medium tracking-tight">My Learning Path</h3>
                        <span className="text-sm text-muted-foreground">{enrolledProjects.length} Courses</span>
                    </div>

                    <div className="space-y-0">
                        {enrolledProjects.map((project) => (
                            <Link
                                key={project.id}
                                href={`/project/${project.id}`}
                                className="group flex items-center justify-between py-6 border-b border-border hover:border-ring transition-colors"
                            >
                                <div className="flex-1">
                                    <h4 className="text-lg font-medium text-foreground group-hover:text-primary transition-colors">{project.name}</h4>
                                    <p className="text-sm text-muted-foreground mt-1 line-clamp-1 max-w-md">{project.northStar}</p>
                                </div>
                                <div className="flex items-center gap-8">
                                    <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider hidden sm:block">
                                        {project.createdAt ? new Date(project.createdAt).toLocaleDateString() : 'Recent'}
                                    </span>
                                    <DeleteProjectButton projectId={project.id} projectName={project.name} isCloned={true} />
                                    <ArrowRight size={18} className="text-muted group-hover:text-primary group-hover:translate-x-1 transition-all" />
                                </div>
                            </Link>
                        ))}
                        {enrolledProjects.length === 0 && (
                            <div className="py-12 text-center text-muted-foreground italic">
                                You haven't enrolled in any courses yet. <Link href="/explore" className="text-primary hover:underline">Explore courses</Link>.
                            </div>
                        )}
                    </div>
                </section>

                {/* Created Projects */}
                <section className="mb-24 animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-300">
                    <div className="flex items-end justify-between mb-8 border-b border-border pb-4">
                        <h3 className="text-xl font-medium tracking-tight">Created Courses</h3>
                        <span className="text-sm text-muted-foreground">{createdProjects.length} Projects</span>
                    </div>

                    <div className="space-y-0">
                        {createdProjects.map((project) => (
                            <Link
                                key={project.id}
                                href={`/project/${project.id}`}
                                className="group flex items-center justify-between py-6 border-b border-border hover:border-ring transition-colors"
                            >
                                <div className="flex-1">
                                    <h4 className="text-lg font-medium text-foreground group-hover:text-primary transition-colors">{project.name}</h4>
                                    <p className="text-sm text-muted-foreground mt-1 line-clamp-1 max-w-md">{project.northStar}</p>
                                </div>
                                <div className="flex items-center gap-8">
                                    <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider hidden sm:block">
                                        {project.createdAt ? new Date(project.createdAt).toLocaleDateString() : 'Recent'}
                                    </span>
                                    <EditProjectModal projectId={project.id} initialName={project.name} initialNorthStar={project.northStar || ''} />
                                    <DeleteProjectButton projectId={project.id} projectName={project.name} isCloned={false} />
                                    <ArrowRight size={18} className="text-muted group-hover:text-primary group-hover:translate-x-1 transition-all" />
                                </div>
                            </Link>
                        ))}
                        {createdProjects.length === 0 && (
                            <div className="py-12 text-center text-muted-foreground italic">
                                You haven't created any courses yet.
                            </div>
                        )}
                    </div>
                </section>

                {/* Quick Links - Minimal Grid */}
                <section className="grid grid-cols-1 md:grid-cols-3 gap-8 animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-300">
                    <Link href="/brain" className="group block">
                        <div className="mb-4 w-12 h-12 rounded-full bg-muted flex items-center justify-center text-foreground group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                            <Brain size={20} />
                        </div>
                        <h4 className="text-lg font-medium mb-1 text-foreground">The Brain</h4>
                        <p className="text-sm text-muted-foreground">Review your knowledge base.</p>
                    </Link>

                    <Link href="/stats" className="group block">
                        <div className="mb-4 w-12 h-12 rounded-full bg-muted flex items-center justify-center text-foreground group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                            <Activity size={20} />
                        </div>
                        <h4 className="text-lg font-medium mb-1 text-foreground">Analytics</h4>
                        <p className="text-sm text-muted-foreground">Check your learning velocity.</p>
                    </Link>

                    <Link href="/new-path" className="group block">
                        <div className="mb-4 w-12 h-12 rounded-full bg-muted flex items-center justify-center text-foreground group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                            <Zap size={20} />
                        </div>
                        <h4 className="text-lg font-medium mb-1 text-foreground">New Path</h4>
                        <p className="text-sm text-muted-foreground">Start something new.</p>
                    </Link>
                </section>

            </main>
            <Footer />
        </div>
    );
}
