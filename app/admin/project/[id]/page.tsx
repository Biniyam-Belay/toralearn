import { getProject, Curriculum } from '@/lib/project-utils';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ChevronLeft, BookOpen, FileCode, Layout, Edit, Code, GraduationCap, BrainCircuit, Layers } from 'lucide-react';

export const dynamic = "force-dynamic";

export default async function AdminProjectPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const projectId = parseInt(id);
    const project = await getProject(projectId);

    if (!project) notFound();

    const curriculum = project.curriculum as unknown as Curriculum;

    return (
        <div className="min-h-screen bg-[#050505] font-sans text-white selection:bg-[#FF4D29]/30 p-8">
            {/* Header */}
            <div className="max-w-5xl mx-auto mb-8 space-y-6">
                <Link href="/admin" className="inline-flex items-center gap-2 text-gray-400 hover:text-white mb-4 text-sm font-medium transition-colors">
                    <ChevronLeft size={16} /> Back to Console
                </Link>
                <div className="flex items-start justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-white tracking-tight">{project.name}</h1>
                        <p className="text-gray-400 mt-2">{project.northStar}</p>
                    </div>
                    <div className="flex gap-2">
                        <span className="px-3 py-1 bg-[#111] border border-white/10 text-gray-300 text-xs font-bold rounded-full uppercase tracking-wide flex items-center gap-2">
                            <Layers size={12} className="text-[#FF4D29]" />
                            {curriculum.modules.length} Modules
                        </span>
                    </div>
                </div>
            </div>

            {/* Curriculum Tree */}
            <div className="max-w-5xl mx-auto space-y-6 pb-20">
                {curriculum.modules.map((mod, mIdx) => (
                    <div key={mIdx} className="bg-[#0A0A0A] rounded-2xl border border-white/10 shadow-lg shadow-black/50 overflow-hidden">
                        <div className="px-6 py-4 bg-[#111] border-b border-white/10 flex items-center gap-4">
                            <div className="w-8 h-8 rounded-lg bg-[#FF4D29]/10 text-[#FF4D29] flex items-center justify-center font-bold text-sm border border-[#FF4D29]/20">
                                {mIdx + 1}
                            </div>
                            <h2 className="font-bold text-white text-lg">{mod.title}</h2>
                        </div>
                        <div className="divide-y divide-white/5">
                            {mod.lessons.map((lesson, lIdx) => (
                                <div key={lIdx} className="px-6 py-4 flex items-center justify-between hover:bg-white/5 transition-colors group">
                                    <div className="flex items-center gap-4">
                                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${lesson.type === 'coding' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' :
                                                lesson.type === 'quiz' ? 'bg-amber-500/10 border-amber-500/20 text-amber-400' :
                                                    lesson.type === 'capstone' ? 'bg-purple-500/10 border-purple-500/20 text-purple-400' :
                                                        'bg-blue-500/10 border-blue-500/20 text-blue-400'
                                            }`}>
                                            {lesson.type === 'coding' ? <FileCode size={18} /> :
                                                lesson.type === 'quiz' ? <BrainCircuit size={18} /> :
                                                    lesson.type === 'capstone' ? <GraduationCap size={18} /> :
                                                        <BookOpen size={18} />}
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-white group-hover:text-[#FF4D29] transition-colors">{lesson.title}</h3>
                                            <p className="text-xs text-gray-500 truncate max-w-md mt-1">{lesson.description}</p>
                                        </div>
                                    </div>
                                    <Link
                                        href={`/admin/project/${projectId}/edit/${mIdx}/${lIdx}`}
                                        className="opacity-0 group-hover:opacity-100 inline-flex items-center gap-2 px-4 py-2 bg-[#111] border border-white/10 text-white text-xs font-bold rounded-lg hover:bg-[#FF4D29] hover:border-[#FF4D29] transition-all shadow-lg hover:shadow-[#FF4D29]/20"
                                    >
                                        <Edit size={12} /> Edit Content
                                    </Link>
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
