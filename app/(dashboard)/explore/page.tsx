import { getPublicProjects, cloneProject } from '@/app/actions/public-projects';
import { BookOpen, Users, GitFork, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

import { createClient } from '@/lib/supabase/server';

export default async function ExplorePage() {
    const projects = await getPublicProjects();
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    const userId = user ? user.id : 'guest_user';

    async function handleClone(formData: FormData) {
        'use server';
        const projectId = parseInt(formData.get('projectId') as string);
        const newProjectId = await cloneProject(projectId);
        redirect(`/project/${newProjectId}`);
    }

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto">
                <div className="text-center mb-16">
                    <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-4">Explore Community Courses</h1>
                    <p className="text-xl text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
                        Discover learning paths created by others. Clone them to start your own journey.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {projects.map((project) => (
                        <div key={project.id} className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden hover:shadow-md transition-shadow flex flex-col">
                            <div className="p-6 flex-1">
                                <div className="flex items-center justify-between mb-4">
                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200">
                                        Course
                                    </span>
                                    <div className="flex items-center text-slate-500 text-xs">
                                        <Users className="w-3 h-3 mr-1" />
                                        {project.enrollments} enrolled
                                    </div>
                                </div>
                                <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2 line-clamp-2">
                                    {project.name}
                                </h3>
                                <p className="text-slate-600 dark:text-slate-400 text-sm line-clamp-3 mb-4">
                                    {project.northStar}
                                </p>
                            </div>

                            <div className="p-6 pt-0 mt-auto border-t border-slate-100 dark:border-slate-800">
                                {project.userId === userId ? (
                                    <button
                                        disabled
                                        className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 rounded-lg font-medium cursor-not-allowed mt-4"
                                    >
                                        <Users className="w-4 h-4" />
                                        Owned by You
                                    </button>
                                ) : (
                                    <form action={handleClone} className="mt-4">
                                        <input type="hidden" name="projectId" value={project.id} />
                                        <button
                                            type="submit"
                                            className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-lg font-medium hover:opacity-90 transition-opacity"
                                        >
                                            <GitFork className="w-4 h-4" />
                                            Start Course
                                        </button>
                                    </form>
                                )}
                            </div>
                        </div>
                    ))}

                    {projects.length === 0 && (
                        <div className="col-span-full text-center py-20 text-slate-500">
                            No public courses yet. Be the first to publish one!
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
