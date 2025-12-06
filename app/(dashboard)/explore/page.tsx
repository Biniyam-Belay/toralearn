import { getPublicProjects, cloneProject } from '@/app/actions/public-projects';
import { db } from '@/lib/db';
import { projects as projectsTable } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { Users, GitFork, ArrowRight, Sparkles, TrendingUp } from 'lucide-react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

export const dynamic = 'force-dynamic';

import { createClient } from '@/lib/supabase/server';

export default async function ExplorePage() {
    const publicProjects = await getPublicProjects();
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    const userId = user ? user.id : 'guest_user';

    // Fetch user's enrolled projects to check status
    const userProjects = await db.query.projects.findMany({
        where: eq(projectsTable.userId, userId),
    });

    const enrolledMap = new Map<number, number>(); // SourceID -> UserProjectID
    userProjects.forEach(p => {
        if (p.clonedFromId) {
            enrolledMap.set(p.clonedFromId, p.id);
        }
    });

    async function handleClone(formData: FormData) {
        'use server';
        const projectId = parseInt(formData.get('projectId') as string);
        const newProjectId = await cloneProject(projectId);
        redirect(`/project/${newProjectId}`);
    }

    return (
        <div className="min-h-screen bg-[#050505] text-white flex flex-col">
            <Navbar />

            <div className="flex-1 py-32 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
                {/* Background Decorations */}
                <div className="absolute inset-0 pointer-events-none overflow-hidden">
                    <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-[#FF4D29]/5 rounded-full blur-[120px]" />
                    <div className="absolute bottom-1/4 left-1/4 w-[500px] h-[500px] bg-[#FF4D29]/5 rounded-full blur-[150px]" />
                </div>

                <div className="max-w-7xl mx-auto relative z-10">
                    {/* Header */}
                    <div className="text-center mb-16">
                        <div className="inline-flex items-center gap-2 px-4 py-2 bg-[#FF4D29]/10 border border-[#FF4D29]/20 rounded-full text-xs uppercase tracking-wider text-[#FF4D29] mb-8">
                            <Sparkles size={14} />
                            Community Courses
                        </div>
                        <h1 className="text-5xl md:text-6xl font-medium tracking-tighter text-white mb-6">
                            Explore & <span className="text-[#FF4D29]">Learn</span>
                        </h1>
                        <p className="text-xl text-white/60 max-w-2xl mx-auto font-light leading-relaxed">
                            Discover learning paths created by the community. Clone and customize them for your journey.
                        </p>
                    </div>

                    {/* Projects Grid - Bento Style */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {publicProjects.map((project, index) => {
                            // Make some cards larger for visual interest
                            const isFeatured = index % 7 === 0;
                            const isWide = index % 5 === 0 && !isFeatured;

                            return (
                                <div
                                    key={project.id}
                                    className={`
                                        ${isFeatured ? 'md:col-span-2 md:row-span-2' : ''}
                                        ${isWide ? 'md:col-span-2' : ''}
                                        group bg-[#111] rounded-2xl border border-white/5 hover:border-[#FF4D29]/30 transition-all hover:scale-[1.02] overflow-hidden flex flex-col
                                    `}
                                >
                                    <div className="p-6 md:p-8 flex-1 flex flex-col">
                                        {/* Header */}
                                        <div className="flex items-center justify-between mb-4">
                                            <div className="flex items-center gap-2 text-xs text-white/40">
                                                <Users size={14} />
                                                <span>{project.enrollments} enrolled</span>
                                            </div>
                                            {isFeatured && (
                                                <div className="flex items-center gap-1 px-2 py-1 bg-[#FF4D29]/20 text-[#FF4D29] rounded-full text-xs font-medium">
                                                    <TrendingUp size={12} />
                                                    Featured
                                                </div>
                                            )}
                                        </div>

                                        {/* Title */}
                                        <h3 className={`font-medium text-white mb-3 line-clamp-2 group-hover:text-[#FF4D29] transition-colors ${isFeatured ? 'text-3xl' : 'text-xl'}`}>
                                            {project.name}
                                        </h3>

                                        {/* Description */}
                                        <p className={`text-white/60 mb-6 flex-1 ${isFeatured ? 'text-base line-clamp-4' : 'text-sm line-clamp-3'}`}>
                                            {project.northStar}
                                        </p>

                                        {/* Action */}
                                        <div className="mt-auto">
                                            {project.userId === userId ? (
                                                <div className="flex items-center gap-2 px-4 py-3 bg-white/5 text-white/40 rounded-lg text-sm font-medium">
                                                    <Users size={16} />
                                                    Your Course
                                                </div>
                                            ) : enrolledMap.has(project.id) ? (
                                                <Link
                                                    href={`/project/${enrolledMap.get(project.id)}`}
                                                    className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-white/10 text-white rounded-lg font-medium hover:bg-white/20 transition-all hover:scale-[1.02]"
                                                >
                                                    <ArrowRight size={16} />
                                                    Continue Learning
                                                </Link>
                                            ) : (
                                                <form action={handleClone}>
                                                    <input type="hidden" name="projectId" value={project.id} />
                                                    <button
                                                        type="submit"
                                                        className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-[#FF4D29] text-white rounded-lg font-medium hover:bg-[#FF4D29]/90 transition-all hover:scale-[1.02] shadow-lg shadow-[#FF4D29]/20"
                                                    >
                                                        <GitFork size={16} />
                                                        Start Course
                                                        <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                                                    </button>
                                                </form>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}

                        {publicProjects.length === 0 && (
                            <div className="col-span-full text-center py-20">
                                <div className="bg-[#111] rounded-2xl p-12 border border-white/5">
                                    <Sparkles className="mx-auto mb-4 text-white/20" size={48} />
                                    <p className="text-white/60 text-lg">
                                        No public courses yet. Be the first to publish one!
                                    </p>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <Footer />
        </div>
    );
}
