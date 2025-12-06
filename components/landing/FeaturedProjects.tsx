import { getFeaturedProjects } from '@/app/actions/public-projects';
import { Users, Clock, Sparkles, ArrowRight, Zap, Star } from 'lucide-react';
import Link from 'next/link';
import { Curriculum } from '@/lib/project-utils';

export async function FeaturedProjects() {
    const projects = await getFeaturedProjects();

    if (projects.length === 0) return null;

    return (
        <section className="py-32 relative overflow-hidden">
            {/* Background Elements */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[1000px] h-[1000px] bg-[#FF4D29]/5 rounded-full blur-[120px] pointer-events-none" />

            <div className="max-w-7xl mx-auto px-6 relative z-10">
                <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
                    <div>
                        <div className="inline-flex items-center gap-2 px-4 py-2 bg-[#FF4D29]/10 border border-[#FF4D29]/20 rounded-full text-xs uppercase tracking-wider text-[#FF4D29] mb-6">
                            <Sparkles size={14} />
                            Featured Courses
                        </div>
                        <h2 className="text-4xl md:text-5xl font-bold text-white tracking-tight">
                            Start Your <span className="text-[#FF4D29]">Journey</span>
                        </h2>
                    </div>
                    <Link href="/explore" className="group flex items-center gap-2 text-white/60 hover:text-white transition-colors">
                        View all courses
                        <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                    </Link>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {projects.map((project, index) => {
                        // Compute stats
                        const curriculum = project.curriculum as unknown as Curriculum;
                        const lessonCount = curriculum?.modules?.reduce((acc, mod) => acc + mod.lessons.length, 0) || 0;
                        const durationWeeks = Math.max(1, Math.ceil(lessonCount / 5)); // Assume 5 lessons/week

                        // Deterministic gradient based on index
                        const gradients = [
                            "from-orange-500 to-red-600",
                            "from-blue-500 to-purple-600",
                            "from-emerald-500 to-teal-600"
                        ];
                        const gradient = gradients[index % gradients.length];

                        return (
                            <Link
                                key={project.id}
                                href={`/project/${project.id}`}
                                className="group relative bg-[#0A0A0A] rounded-3xl border border-white/5 overflow-hidden hover:border-[#FF4D29]/50 transition-all duration-500 hover:shadow-2xl hover:shadow-[#FF4D29]/10 flex flex-col"
                            >
                                {/* Thumbnail Area */}
                                <div className={`h-56 bg-gradient-to-br ${gradient} p-6 relative overflow-hidden`}>
                                    {/* Abstract Shapes */}
                                    <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -mr-10 -mt-10" />
                                    <div className="absolute bottom-0 left-0 w-24 h-24 bg-black/10 rounded-full blur-xl -ml-5 -mb-5" />

                                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-500" />

                                    <div className="relative z-10 h-full flex flex-col justify-between">
                                        <div className="flex justify-between items-start">
                                            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-black/30 backdrop-blur-md rounded-full text-[10px] font-bold uppercase tracking-wider text-white/90 border border-white/10">
                                                <Star size={10} className="text-yellow-400 fill-yellow-400" />
                                                Featured
                                            </div>
                                            <div className="w-8 h-8 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center text-white group-hover:bg-white group-hover:text-black transition-all duration-300">
                                                <ArrowRight size={14} className="-rotate-45 group-hover:rotate-0 transition-transform duration-300" />
                                            </div>
                                        </div>

                                        <h3 className="text-2xl font-bold text-white leading-tight line-clamp-2 drop-shadow-md group-hover:translate-y-[-2px] transition-transform duration-300">
                                            {project.name}
                                        </h3>
                                    </div>
                                </div>

                                {/* Content */}
                                <div className="p-6 flex-1 flex flex-col bg-[#0A0A0A] group-hover:bg-[#0F0F0F] transition-colors duration-500">
                                    <p className="text-white/60 text-sm line-clamp-2 mb-6 flex-1 leading-relaxed">
                                        {project.northStar}
                                    </p>

                                    <div className="flex items-center justify-between pt-6 border-t border-white/5">
                                        <div className="flex items-center gap-4">
                                            <div className="flex items-center gap-1.5 text-xs text-white/40 font-medium">
                                                <Users size={14} className="text-[#FF4D29]" />
                                                <span>{project.enrollments}</span>
                                            </div>
                                            <div className="flex items-center gap-1.5 text-xs text-white/40 font-medium">
                                                <Clock size={14} className="text-[#FF4D29]" />
                                                <span>{durationWeeks}w</span>
                                            </div>
                                            <div className="flex items-center gap-1.5 text-xs text-white/40 font-medium">
                                                <Zap size={14} className="text-[#FF4D29]" />
                                                <span>{lessonCount}</span>
                                            </div>
                                        </div>
                                        <div className="flex gap-2">
                                            {project.rigour && (
                                                <span className={`text-xs font-bold px-2 py-1 rounded-md border transition-colors ${project.rigour === 'Beginner' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' :
                                                        project.rigour === 'Intermediate' ? 'bg-blue-500/10 text-blue-500 border-blue-500/20' :
                                                            project.rigour === 'Advanced' ? 'bg-purple-500/10 text-purple-500 border-purple-500/20' :
                                                                'bg-white/5 text-white border-white/5'
                                                    }`}>
                                                    {project.rigour}
                                                </span>
                                            )}
                                            <span className="text-xs font-bold text-white bg-white/5 px-2 py-1 rounded-md border border-white/5 group-hover:border-[#FF4D29]/30 group-hover:text-[#FF4D29] transition-colors">
                                                Free
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </Link>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
