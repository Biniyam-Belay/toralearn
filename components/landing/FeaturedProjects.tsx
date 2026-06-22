import { getFeaturedProjects } from '@/app/actions/public-projects';
import { Clock, Zap, ArrowUpRight } from 'lucide-react';
import Link from 'next/link';
import { Curriculum } from '@/lib/project-utils';

const DIFFICULTY_CONFIG: Record<string, { label: string; color: string }> = {
    Beginner:     { label: 'Beginner',     color: 'bg-emerald-50 text-emerald-600 border-emerald-100' },
    Intermediate: { label: 'Intermediate', color: 'bg-blue-50 text-blue-600 border-blue-100' },
    Advanced:     { label: 'Advanced',     color: 'bg-rose-50 text-rose-600 border-rose-100' },
};

export async function FeaturedProjects() {
    const projects = await getFeaturedProjects();
    if (projects.length === 0) return null;

    return (
        <section className="py-28 bg-[var(--background)] border-t border-black/[0.04]">
            <div className="max-w-7xl mx-auto px-6 md:px-8">

                {/* Header row */}
                <div className="flex items-end justify-between mb-16">
                    <div>
                        <p className="text-[11px] font-bold text-[#111]/40 uppercase tracking-widest mb-4">Featured courses</p>
                        <h2 className="text-4xl sm:text-6xl font-bold tracking-tight text-[#111] leading-[1.05]">
                            Start your path
                        </h2>
                    </div>
                    <Link
                        href="/explore"
                        className="hidden sm:inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-white border border-black/[0.04] text-[13px] font-bold text-[#111]/70 hover:text-[#111] hover:border-black/[0.1] hover:shadow-sm transition-all group active:scale-95"
                    >
                        View all
                        <ArrowUpRight size={16} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform text-[#111]/40 group-hover:text-[#111]" />
                    </Link>
                </div>

                {/* Course grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {projects.map((project, index) => {
                        const curriculum = project.curriculum as unknown as Curriculum;
                        const lessonCount = curriculum?.modules?.reduce((acc, mod) => acc + mod.lessons.length, 0) || 0;
                        const moduleCount = curriculum?.modules?.length || 0;
                        const durationWeeks = Math.max(1, Math.ceil(lessonCount / 5));
                        const diffConfig = DIFFICULTY_CONFIG[project.rigour ?? ''] ?? { label: project.rigour ?? '', color: 'bg-black/[0.02] text-[#111]/60 border-black/[0.04]' };

                        return (
                            <Link
                                key={project.id}
                                href={`/project/${project.id}`}
                                className="group flex flex-col rounded-[1.5rem] border border-black/[0.04] bg-white overflow-hidden hover:border-[#111]/10 hover:shadow-2xl hover:shadow-black/5 hover:-translate-y-1 transition-all duration-300"
                            >
                                {/* Card header */}
                                <div className={`bg-[#111] relative h-48 p-8 flex flex-col justify-between overflow-hidden`}>
                                    {/* Subtle dot texture */}
                                    <div
                                        className="absolute inset-0 opacity-[0.04]"
                                        style={{
                                            backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)',
                                            backgroundSize: '20px 20px',
                                        }}
                                    />
                                    <div className="relative z-10 flex justify-between items-start">
                                        <span className="text-[10px] font-bold text-white/50 uppercase tracking-widest px-3 py-1 rounded-full border border-white/10 bg-white/5 backdrop-blur-sm">
                                            {moduleCount} modules
                                        </span>
                                        <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center group-hover:bg-[#CCFF00] transition-colors border border-white/5">
                                            <ArrowUpRight size={18} className="text-white group-hover:text-[#111] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                                        </div>
                                    </div>
                                    <h3 className="relative z-10 text-2xl font-bold text-white leading-tight tracking-tight group-hover:text-[#CCFF00] transition-colors">
                                        {project.name}
                                    </h3>
                                </div>

                                {/* Card body */}
                                <div className="flex-1 flex flex-col p-8">
                                    <p className="text-[15px] font-medium text-[#111]/60 leading-relaxed line-clamp-2 mb-6 flex-1">
                                        {project.northStar}
                                    </p>

                                    <div className="flex items-center justify-between pt-6 border-t border-black/[0.04]">
                                        <div className="flex items-center gap-4">
                                            <span className="flex items-center gap-1.5 text-[12px] font-bold text-[#111]/40 uppercase tracking-widest">
                                                <Clock size={14} /> {durationWeeks}w
                                            </span>
                                            <span className="flex items-center gap-1.5 text-[12px] font-bold text-[#111]/40 uppercase tracking-widest">
                                                <Zap size={14} className="text-[#CCFF00]" /> {lessonCount} lessons
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            {project.rigour && (
                                                <span className={`text-[10px] font-bold px-2.5 py-1 rounded-sm border uppercase tracking-widest ${diffConfig.color}`}>
                                                    {diffConfig.label}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </Link>
                        );
                    })}
                </div>

                {/* Mobile view all */}
                <div className="mt-10 sm:hidden text-center">
                    <Link href="/explore" className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full bg-[#111] text-white text-[14px] font-bold tracking-wide hover:bg-[#333] transition-all shadow-xl shadow-black/10 active:scale-95 group">
                        View all courses <ArrowUpRight size={16} className="text-[#CCFF00] group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                    </Link>
                </div>
            </div>
        </section>
    );
}
