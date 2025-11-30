import React, { Suspense } from 'react';
import { notFound } from 'next/navigation';
import NeoLayout from '@/components/NeoLayout';
import { getProject, Curriculum } from '@/lib/project-utils';
import Link from 'next/link';
import { CheckCircle2, Layout } from 'lucide-react';
import { SidebarLink } from './SidebarLink';
import { SidebarModule } from './SidebarModule';

interface ProjectLayoutProps {
  children: React.ReactNode;
  params: Promise<{ id: string }>;
  searchParams?: Promise<{ [key: string]: string | string[] | undefined }>;
}

async function ProjectSidebarContent({ projectId, curriculum, activeModuleIndex }: { projectId: number, curriculum: Curriculum, activeModuleIndex: number }) {
  if (!curriculum?.modules || !Array.isArray(curriculum.modules) || curriculum.modules.length === 0) {
    return <div className="p-4 text-sm text-slate-500">No modules found.</div>;
  }

  let previousCompleted = true;

  return (
    <div className="pb-10">
      {curriculum.modules.map((module, moduleIndex) => {
        const lessonsWithLock = module.lessons.map((l: any) => {
          const locked = !previousCompleted;
          if (!l.completed) previousCompleted = false;
          return { ...l, isLocked: locked };
        });

        return (
          <SidebarModule
            key={moduleIndex}
            module={{ ...module, lessons: lessonsWithLock }}
            moduleIndex={moduleIndex}
            projectId={projectId}
            isActiveModule={moduleIndex === activeModuleIndex}
          />
        )
      })}
    </div>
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
  if (curriculum?.modules && Array.isArray(curriculum.modules)) {
    curriculum.modules.forEach(m => {
      if (m.lessons && Array.isArray(m.lessons)) {
        m.lessons.forEach(l => {
          totalLessons++;
          if ((l as any).completed) completedLessons++;
        });
      }
    });
  }
  const progress = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;

  // Determine current lesson for chat context
  const moduleIndex = parseInt((Array.isArray(moduleIndexStr) ? moduleIndexStr[0] : moduleIndexStr) || '0');
  const lessonIndex = parseInt((Array.isArray(lessonIndexStr) ? lessonIndexStr[0] : lessonIndexStr) || '0');

  let currentLessonTitle = project.name; // Default to project name
  let currentLessonType: string | undefined = "overview";
  let currentLessonDescription = project.northStar || "Learning path overview";
  let currentLessonFiles: Record<string, string> | undefined = undefined; // New: to pass lesson.files

  if (!isNaN(moduleIndex) && !isNaN(lessonIndex) && curriculum?.modules?.[moduleIndex]?.lessons?.[lessonIndex]) {
    const lesson = curriculum.modules[moduleIndex].lessons[lessonIndex];
    currentLessonTitle = lesson.title;
    currentLessonType = lesson.type;
    currentLessonDescription = lesson.description;
    if (lesson.type === 'coding' && lesson.files) {
      currentLessonFiles = lesson.files as Record<string, string>;
    }
  }

  const activeView = (Array.isArray(resolvedSearchParams.view) ? resolvedSearchParams.view[0] : resolvedSearchParams.view) || 'lesson';

  return (
    <NeoLayout
      projectId={projectId}
      projectName={project.name}
      progress={progress}
      sidebarContent={<ProjectSidebarContent projectId={projectId} curriculum={curriculum} activeModuleIndex={moduleIndex} />}
      lessonTitle={currentLessonTitle}
      lessonType={currentLessonType}
      lessonDescription={currentLessonDescription}
      activeView={activeView} // Pass activeView
      lessonFiles={currentLessonFiles} // Pass lessonFiles
      curriculum={curriculum} // Pass curriculum for client-side context derivation
    >
      {children}
    </NeoLayout>
  );
}