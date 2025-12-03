import { getProject, Curriculum } from '@/lib/project-utils';
import { notFound } from 'next/navigation';
import LessonEditorForm from '@/components/admin/LessonEditorForm';

export const dynamic = "force-dynamic";

export default async function AdminEditLessonPage({ 
  params 
}: { 
  params: Promise<{ id: string; moduleIndex: string; lessonIndex: string }> 
}) {
  const { id, moduleIndex, lessonIndex } = await params;
  const projectId = parseInt(id);
  const mIdx = parseInt(moduleIndex);
  const lIdx = parseInt(lessonIndex);

  const project = await getProject(projectId);
  if (!project) notFound();

  const curriculum = project.curriculum as unknown as Curriculum;
  const lesson = curriculum.modules[mIdx]?.lessons[lIdx];

  if (!lesson) notFound();

  return (
    <div className="min-h-screen bg-slate-50 p-8 font-sans text-slate-900">
       <LessonEditorForm 
         lesson={lesson} 
         projectId={projectId} 
         moduleIndex={mIdx} 
         lessonIndex={lIdx} 
       />
    </div>
  );
}
