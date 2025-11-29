import React from 'react';
import { notFound } from 'next/navigation';
import { getProject, Curriculum } from '@/lib/project-utils';
import CodeEditor from '@/components/CodeEditor';
import Quiz from '@/components/gen-ui/Quiz';
import LessonGenerator from '@/components/LessonGenerator';
import CompleteButton from '@/components/CompleteButton';
import { Markdown } from '@/components/Markdown';

export const dynamic = "force-dynamic";

interface ProjectPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
  activeView?: string; // Passed from NeoLayout
}

export default async function ProjectPage({ params, searchParams, activeView }: ProjectPageProps) {
  const { id } = await params;
  const { module: moduleIndexStr, lesson: lessonIndexStr } = await searchParams;

  const projectId = parseInt(id);
  if (isNaN(projectId)) {
    notFound();
  }

  let project = await getProject(projectId);
  if (!project) {
    notFound();
  }

  let curriculum = project.curriculum as unknown as Curriculum;

  // If no lesson is selected, show a welcome message
  if (!moduleIndexStr || !lessonIndexStr) {
     return (
      <div className="flex-1 flex flex-col items-center justify-center text-slate-200 p-8 text-center bg-transparent">
        <h1 className="text-3xl font-bold mb-4">Welcome to {project.name}</h1>
        <p className="text-xl text-slate-400 mb-8 max-w-2xl">
          {project.northStar}
        </p>
        <p className="text-lg text-slate-500">Select a lesson from the sidebar to start coding!</p>
      </div>
    );
  }

  const moduleIndex = parseInt(Array.isArray(moduleIndexStr) ? moduleIndexStr[0] : moduleIndexStr);
  const lessonIndex = parseInt(Array.isArray(lessonIndexStr) ? lessonIndexStr[0] : lessonIndexStr);

  let module = curriculum.modules[moduleIndex];
  let lesson = module?.lessons[lessonIndex];

  if (!lesson) {
    return (
      <div className="flex-1 flex items-center justify-center bg-transparent text-slate-500">
        <div className="text-center">
          <p className="text-lg font-medium">Lesson not found</p>
          <p className="text-sm opacity-70">Try selecting another module from the sidebar.</p>
        </div>
      </div>
    );
  }

  // Check if content needs generation
  const needsGeneration = 
    (lesson.type === 'reading' && !lesson.content) ||
    (lesson.type === 'quiz' && !lesson.questions) ||
    (lesson.type === 'coding' && !lesson.files);

  if (needsGeneration) {
    return (
      <LessonGenerator 
        projectId={projectId} 
        moduleIndex={moduleIndex} 
        lessonIndex={lessonIndex} 
        title={lesson.title}
      />
    );
  }

  // Determine which view to show
  const currentView = activeView || 'lesson'; // Default to 'lesson'

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-transparent text-slate-200">
      {/* Top Navigation / Header is now inside NeoLayout */}

      {/* Scrollable Content Area */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-5xl mx-auto w-full p-8 sm:p-12 pb-24">

          {currentView === 'lesson' && (
            <article className="bg-[#0f172a]/40 rounded-2xl border border-white/5 shadow-sm p-8 sm:p-12 min-h-[500px]">
              <Markdown content={lesson.content || lesson.description} />
            </article>
          )}

          {currentView === 'code' && lesson.type === 'coding' && (
            <div className="h-[80vh] border border-white/10 rounded-xl overflow-hidden shadow-md bg-[#0f172a]">
               <CodeEditor files={lesson.files || { '/App.js': '// Start coding here' }} />
            </div>
          )}
          {currentView === 'code' && lesson.type !== 'coding' && (
            <div className="flex items-center justify-center h-full text-slate-500">
              <p>Code editor is only available for coding lessons.</p>
            </div>
          )}

          {currentView === 'quiz' && lesson.questions && (
            <div className="space-y-12">
              <div className="max-w-2xl mx-auto text-center space-y-4 mb-12">
                <h2 className="text-2xl font-bold text-white">Quiz Time</h2>
                <p className="text-slate-400">Test your understanding of the concepts covered in this module.</p>
              </div>
              {lesson.questions.map((q, i) => (
                <Quiz key={i} question={q.question} options={q.options} answer={q.answer} />
              ))}
            </div>
          )}
          {currentView === 'quiz' && !lesson.questions && (
            <div className="flex items-center justify-center h-full text-slate-500">
              <p>Quiz not available for this lesson type.</p>
            </div>
          )}

          {/* Mark as Complete Button - Moved to bottom */}
          <div className="mt-12 flex justify-center">
            <CompleteButton 
              projectId={projectId} 
              moduleIndex={moduleIndex} 
              lessonIndex={lessonIndex} 
              isCompleted={(lesson as any).completed || false} 
            />
          </div>
        </div>
      </div>
    </div>
  );
}
