import React, { Suspense } from 'react';
import { notFound } from 'next/navigation';
import NeoLayout from '@/components/NeoLayout';
import { getProject, Curriculum } from '@/lib/project-utils';
import Link from 'next/link';
import { CheckCircle2, Layout } from 'lucide-react';

interface ProjectLayoutProps {
  children: React.ReactNode;
  params: Promise<{ id: string }>;
  searchParams?: Promise<{ [key: string]: string | string[] | undefined }>;
}

async function ProjectSidebarContent({ projectId, curriculum }: { projectId: number, curriculum: Curriculum }) {
  if (!curriculum?.modules || curriculum.modules.length === 0) {
    return <div className="p-4 text-sm text-slate-500">No modules found.</div>;
  }

  return (
    <>
      {curriculum.modules.map((module, moduleIndex) => (
        <div key={moduleIndex} className="relative">
          {/* Vertical Line for Tree */}
          <div className="absolute left-[19px] top-8 bottom-0 w-px bg-slate-800" />
          
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-500 shadow-sm z-10">
              <Layout size={18} />
            </div>
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wide truncate pr-2">
              {module.title}
            </h3>
          </div>

          <div className="ml-5 space-y-2 relative z-10">
            {module.lessons.map((lesson, lessonIndex) => {
              const isCompleted = (lesson as any).completed;
              return (
                <Link
                  key={lessonIndex}
                  href={`/project/${projectId}?module=${moduleIndex}&lesson=${lessonIndex}`}
                  className={`group w-full text-left pl-6 pr-3 py-2.5 rounded-r-lg border-l-2 text-xs transition-all flex items-center justify-between ${
                    isCompleted
                      ? "border-green-500/50 text-slate-500 hover:bg-slate-900/50"
                      : "border-slate-800 text-slate-400 hover:border-indigo-500 hover:bg-indigo-500/10 hover:text-indigo-300"
                  }`}
                >
                  <span className="truncate mr-2">{lesson.title}</span>
                  {isCompleted && <CheckCircle2 size={12} className="text-green-500 shrink-0" />}
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </>
  );
}

export default async function ProjectLayout({ children, params, searchParams }: ProjectLayoutProps) {
  const { id } = await params;
  
  const resolvedSearchParams = await searchParams || {}; // Default to empty object if undefined
  const { module: moduleIndexStr, lesson: lessonIndexStr } = resolvedSearchParams;

  const projectId = parseInt(id);
  if (isNaN(projectId)) {
    return <div className="text-red-500">Invalid Project ID</div>;
  }

  const project = await getProject(projectId);

  if (!project) {
    notFound();
  }

  console.log(`[ProjectLayout] Project ID: ${projectId}`);
  console.log(`[ProjectLayout] Curriculum keys:`, Object.keys(project.curriculum as object));
  // console.log(`[ProjectLayout] Full Curriculum:`, JSON.stringify(project.curriculum, null, 2));

  const curriculum = project.curriculum as unknown as Curriculum;
  
  // Calculate progress
  let totalLessons = 0;
  let completedLessons = 0;
  curriculum.modules.forEach(m => {
    m.lessons.forEach(l => {
      totalLessons++;
      if ((l as any).completed) completedLessons++;
    });
  });
  const progress = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;

  // Determine current lesson for chat context
  const moduleIndex = parseInt((Array.isArray(moduleIndexStr) ? moduleIndexStr[0] : moduleIndexStr) || '0');
  const lessonIndex = parseInt((Array.isArray(lessonIndexStr) ? lessonIndexStr[0] : lessonIndexStr) || '0');

  let currentLessonTitle = project.name; // Default to project name
  let currentLessonType = "overview";
  let currentLessonDescription = project.northStar || "Learning path overview";

  if (!isNaN(moduleIndex) && !isNaN(lessonIndex) && curriculum?.modules[moduleIndex]?.lessons[lessonIndex]) {
    const lesson = curriculum.modules[moduleIndex].lessons[lessonIndex];
    currentLessonTitle = lesson.title;
    currentLessonType = lesson.type;
    currentLessonDescription = lesson.description;
  }

  return (
    <NeoLayout 
      projectName={project.name} 
      progress={progress}
      sidebarContent={<ProjectSidebarContent projectId={projectId} curriculum={curriculum} />}
      lessonTitle={currentLessonTitle}
      lessonType={currentLessonType}
      lessonDescription={currentLessonDescription}
    >
      {children}
    </NeoLayout>
  );
}