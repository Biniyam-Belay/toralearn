import { getProject, Curriculum } from '@/lib/project-utils';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ChevronLeft, BookOpen, FileCode, Layout, Edit, Code, GraduationCap, BrainCircuit } from 'lucide-react';

export const dynamic = "force-dynamic";

export default async function AdminProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const projectId = parseInt(id);
  const project = await getProject(projectId);
  
  if (!project) notFound();

  const curriculum = project.curriculum as unknown as Curriculum;

  return (
    <div className="min-h-screen bg-slate-50 p-8 font-sans text-slate-900">
        {/* Header */}
        <div className="max-w-5xl mx-auto mb-8">
             <Link href="/admin" className="inline-flex items-center gap-2 text-slate-500 hover:text-slate-900 mb-4 text-sm font-medium transition-colors">
                <ChevronLeft size={16} /> Back to Console
             </Link>
             <div className="flex items-start justify-between">
               <div>
                 <h1 className="text-3xl font-bold text-slate-900">{project.name}</h1>
                 <p className="text-slate-500 mt-2">{project.northStar}</p>
               </div>
               <div className="flex gap-2">
                 <span className="px-3 py-1 bg-slate-200 text-slate-700 text-xs font-semibold rounded-full uppercase tracking-wide">
                   {curriculum.modules.length} Modules
                 </span>
               </div>
             </div>
        </div>

        {/* Curriculum Tree */}
        <div className="max-w-5xl mx-auto space-y-6 pb-20">
            {curriculum.modules.map((mod, mIdx) => (
                <div key={mIdx} className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                    <div className="px-6 py-4 bg-slate-50/80 border-b border-slate-200 flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-sm border border-indigo-200">
                            {mIdx + 1}
                        </div>
                        <h2 className="font-semibold text-slate-800">{mod.title}</h2>
                    </div>
                    <div className="divide-y divide-slate-100">
                        {mod.lessons.map((lesson, lIdx) => (
                            <div key={lIdx} className="px-6 py-4 flex items-center justify-between hover:bg-slate-50 transition-colors group">
                                <div className="flex items-center gap-4">
                                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 border ${
                                        lesson.type === 'coding' ? 'bg-emerald-50 border-emerald-100 text-emerald-600' : 
                                        lesson.type === 'quiz' ? 'bg-amber-50 border-amber-100 text-amber-600' : 
                                        lesson.type === 'capstone' ? 'bg-purple-50 border-purple-100 text-purple-600' :
                                        'bg-blue-50 border-blue-100 text-blue-600'
                                    }`}>
                                        {lesson.type === 'coding' ? <FileCode size={18} /> : 
                                         lesson.type === 'quiz' ? <BrainCircuit size={18} /> : 
                                         lesson.type === 'capstone' ? <GraduationCap size={18} /> :
                                         <BookOpen size={18} />}
                                    </div>
                                    <div>
                                        <h3 className="font-medium text-slate-900 group-hover:text-indigo-600 transition-colors">{lesson.title}</h3>
                                        <p className="text-xs text-slate-500 truncate max-w-md mt-0.5">{lesson.description}</p>
                                    </div>
                                </div>
                                <Link 
                                    href={`/admin/project/${projectId}/edit/${mIdx}/${lIdx}`}
                                    className="opacity-0 group-hover:opacity-100 inline-flex items-center gap-2 px-3 py-1.5 bg-white border border-slate-200 text-slate-600 text-xs font-medium rounded-md hover:border-indigo-300 hover:text-indigo-600 transition-all shadow-sm"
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
