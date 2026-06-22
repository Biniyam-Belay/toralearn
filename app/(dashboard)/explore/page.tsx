import { getPublicProjects, cloneProject } from '@/app/actions/public-projects';
import { db } from '@/lib/db';
import { projects as projectsTable } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { Users, GitFork, ArrowRight, ArrowUpRight, TrendingUp, BookOpen } from 'lucide-react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import Navbar from '@/components/Navbar';
import { createClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export default async function ExplorePage() {
    const publicProjects = await getPublicProjects();
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    const userId = user ? user.id : 'guest_user';

    // Fetch user's enrolled projects to check status
    const userProjects = await db.query.projects.findMany({
        where: eq(projectsTable.userId, userId),
    });

    const enrolledMap = new Map<string, string>(); // SourceID -> UserProjectID
    userProjects.forEach(p => {
        if (p.clonedFromId) {
            enrolledMap.set(p.clonedFromId, p.id);
        }
    });

    async function handleClone(formData: FormData) {
        'use server';
        const projectId = formData.get('projectId') as string;
        const newProjectId = await cloneProject(projectId);
        redirect(`/project/${newProjectId}`);
    }

    return (
        <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)] flex flex-col font-sans">
            <Navbar user={user} />

            <main className="flex-1 w-full max-w-[1440px] mx-auto px-6 sm:px-8 pt-10 pb-24">
                
                {/* ─── Header ─── */}
                <header className="mb-14">
                    <p className="text-[10px] font-bold text-[#111]/50 uppercase tracking-[0.2em] mb-4">
                        Explore
                    </p>
                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                        <h1 className="text-[clamp(2.5rem,5vw,4.5rem)] font-bold tracking-[-0.03em] text-[#111] max-w-2xl leading-[1.06]">
                            Community <span className="text-[#111]/30">Courses</span>
                        </h1>
                        <p className="text-[15px] text-[#111]/70 max-w-sm leading-relaxed pb-2">
                            Discover learning paths created by the community. Clone and customize them for your own journey.
                        </p>
                    </div>
                </header>

                {/* ─── Projects Grid ─── */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {publicProjects.map((project, index) => {
                        // Dynamic layout
                        const isFeatured = index % 7 === 0;
                        const isWide = index % 5 === 0 && !isFeatured;

                        return (
                            <div
                                key={project.id}
                                className={`
                                    card-hover bg-white rounded-[2rem] border border-black/[0.04] overflow-hidden flex flex-col
                                    ${isFeatured ? 'md:col-span-2 md:row-span-2' : ''}
                                    ${isWide ? 'md:col-span-2' : ''}
                                `}
                            >
                                <div className="p-8 flex-1 flex flex-col relative z-10">
                                    {/* Header Badges */}
                                    <div className="flex items-center justify-between mb-8">
                                        <div className="flex items-center gap-2 px-3 py-1.5 bg-black/[0.03] rounded-full text-[11px] font-bold text-[#111]/70">
                                            <Users size={12} />
                                            <span>{project.enrollments} enrolled</span>
                                        </div>
                                        {isFeatured && (
                                            <div className="flex items-center gap-1.5 px-3 py-1.5 bg-[#CCFF00] rounded-full text-[11px] font-bold text-[#111]">
                                                <TrendingUp size={12} />
                                                Featured
                                            </div>
                                        )}
                                    </div>

                                    {/* Typography */}
                                    <h3 className={`font-bold tracking-[-0.02em] text-[#111] mb-4 leading-[1.05] ${isFeatured ? 'text-[2.5rem]' : 'text-2xl'}`}>
                                        {project.name}
                                    </h3>
                                    
                                    <p className={`text-[#111]/70 leading-relaxed mb-8 flex-1 ${isFeatured ? 'text-lg max-w-xl' : 'text-[13px] line-clamp-3'}`}>
                                        {project.northStar}
                                    </p>

                                    {/* Action Buttons */}
                                    <div className="mt-auto">
                                        {project.userId === userId ? (
                                            <div className="flex items-center justify-center gap-2 px-5 py-3.5 bg-black/[0.03] text-[#111]/50 rounded-full text-[13px] font-bold">
                                                <Users size={14} />
                                                Your Course
                                            </div>
                                        ) : enrolledMap.has(project.id) ? (
                                            <Link
                                                href={`/project/${enrolledMap.get(project.id)}`}
                                                className="w-full flex items-center justify-center gap-2 px-5 py-3.5 bg-black/[0.03] text-[#111] rounded-full text-[13px] font-bold hover:bg-black/[0.06] transition-all active:scale-[0.98]"
                                            >
                                                <ArrowUpRight size={14} className="opacity-70" />
                                                Continue Learning
                                            </Link>
                                        ) : (
                                            <form action={handleClone}>
                                                <input type="hidden" name="projectId" value={project.id} />
                                                <button
                                                    type="submit"
                                                    className="w-full flex items-center justify-center gap-2 px-5 py-3.5 bg-[#111] text-white rounded-full text-[13px] font-bold hover:bg-[#333] transition-all active:scale-[0.98] group"
                                                >
                                                    <GitFork size={14} className="opacity-70 group-hover:opacity-100 transition-opacity" />
                                                    Start Course
                                                    <ArrowRight size={14} className="opacity-70 group-hover:translate-x-1 group-hover:opacity-100 transition-all" />
                                                </button>
                                            </form>
                                        )}
                                    </div>
                                </div>

                                {/* Abstract styling for featured cards */}
                                {isFeatured && (
                                    <div className="absolute bottom-0 right-0 w-[400px] h-[400px] bg-[#CCFF00]/10 rounded-full blur-[100px] -mb-20 -mr-20 pointer-events-none" />
                                )}
                            </div>
                        );
                    })}

                    {publicProjects.length === 0 && (
                        <div className="col-span-full text-center py-32 bg-white rounded-[2rem] border border-black/[0.04]">
                            <div className="w-16 h-16 rounded-full bg-[#CCFF00]/20 flex items-center justify-center mx-auto mb-6">
                                <BookOpen size={24} className="text-[#111]/50" />
                            </div>
                            <h3 className="text-xl font-bold text-[#111] mb-2">No Courses Yet</h3>
                            <p className="text-[15px] text-[#111]/70 max-w-sm mx-auto">
                                Be the first to create and publish a community course!
                            </p>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}
