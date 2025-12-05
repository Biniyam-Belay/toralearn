import { Markdown } from '@/components/Markdown';
import { submitChallenge } from '@/app/actions';
import { useEditorContent } from '@/contexts/EditorContentContext';
import { Loader2, Sparkles } from 'lucide-react';
import { notFound } from 'next/navigation';
import { getProject, Curriculum } from '@/lib/project-utils';
import LessonGenerator from '@/components/LessonGenerator';
import CodeEditor from '@/components/CodeEditor';
import CompleteButton from '@/components/CompleteButton';
import Quiz from '@/components/gen-ui/Quiz';
import CheckCodeClientButton from '@/components/CheckCodeClientButton';
import SkillTree from '@/components/SkillTree';
import SplitPaneEditor from '@/components/SplitPaneEditor';
import QuizLessonView from '@/components/QuizLessonView';
import LessonFeedback from '@/components/LessonFeedback';
import { PublishButton } from '@/components/project/PublishButton';
import { createClient } from '@/lib/supabase/server';
import VideoPlayer from '@/components/VideoPlayer';
import { EditLessonModal } from '@/components/project/EditLessonModal';

export const dynamic = "force-dynamic";

interface ProjectPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
  activeView?: string;
}

export default async function ProjectPage({ params, searchParams }: ProjectPageProps) {
  const { id } = await params;
  const { module: moduleIndexStr, lesson: lessonIndexStr, view: viewStr } = await searchParams;

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const currentUserId = user ? user.id : 'Guest';

  const projectId = parseInt(id);
  if (isNaN(projectId)) {
    notFound();
  }

  let project = await getProject(projectId);
  if (!project) {
    notFound();
  }

  let curriculum = project.curriculum as unknown as Curriculum;

  if (!curriculum || !curriculum.modules || !Array.isArray(curriculum.modules)) {
    console.error(`Project ${projectId} has invalid curriculum:`, curriculum);
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-white p-8 text-center h-full bg-[#050505]">
        <h1 className="text-2xl font-bold mb-4">Curriculum Error</h1>
        <p className="text-gray-400">The curriculum for this project seems to be missing or invalid.</p>
      </div>
    );
  }

  // Determine current lesson for rendering
  const moduleIndex = parseInt((Array.isArray(moduleIndexStr) ? moduleIndexStr[0] : moduleIndexStr) || '0');
  const lessonIndex = parseInt((Array.isArray(lessonIndexStr) ? lessonIndexStr[0] : lessonIndexStr) || '0');

  let module = curriculum.modules[moduleIndex];

  if (!module || !module.lessons || !Array.isArray(module.lessons)) {
    notFound();
  }

  let lesson = module.lessons[lessonIndex];

  if (!lesson) {
    notFound();
  }

  const currentView = (Array.isArray(viewStr) ? viewStr[0] : viewStr) || 'lesson';

  const completedModules = curriculum.modules.reduce((acc, mod, idx) => {
    const allLessonsCompleted = mod.lessons.every((l: any) => l.completed);
    if (allLessonsCompleted) acc.push(idx);
    return acc;
  }, [] as number[]);

  if ((!moduleIndexStr && !lessonIndexStr) || currentView === 'map') {
    return (
      <div className="flex-1 h-full bg-[#050505] overflow-hidden flex flex-col relative">
        <div className="absolute top-0 left-0 right-0 z-10 p-6 flex justify-between items-start bg-gradient-to-b from-black/80 to-transparent pointer-events-none">
          <div className="pointer-events-auto">
            <h1 className="text-2xl font-bold text-white">{project.name}</h1>
            <p className="text-gray-400">{project.northStar}</p>
          </div>
          <div className="pointer-events-auto">
            <PublishButton projectId={project.id} initialIsPublic={project.isPublic} clonedFromId={project.clonedFromId} />
          </div>
        </div>
        <SkillTree
          curriculum={curriculum}
          completedModules={completedModules}
          currentModuleIndex={moduleIndex}
          projectId={projectId}
          isOwner={project.userId === currentUserId}
        />
      </div>
    );
  }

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

  let nextLessonUrl: string | undefined = undefined;
  if (curriculum && curriculum.modules) {
    const currentModule = curriculum.modules[moduleIndex];
    if (currentModule && currentModule.lessons && lessonIndex + 1 < currentModule.lessons.length) {
      nextLessonUrl = `/project/${projectId}?module=${moduleIndex}&lesson=${lessonIndex + 1}`;
    }
    else if (moduleIndex + 1 < curriculum.modules.length) {
      const nextModule = curriculum.modules[moduleIndex + 1];
      if (nextModule && nextModule.lessons && nextModule.lessons.length > 0) {
        nextLessonUrl = `/project/${projectId}?module=${moduleIndex + 1}&lesson=0`;
      }
    }
  }

  // Determine default files based on lesson/project context
  let defaultFiles: Record<string, string> = { '/index.js': "// Playground for lesson: " + lesson.title + "\n// You can write and test code here.\n\nconsole.log(\"Hello, world!\");" };

  const titleLower = lesson.title.toLowerCase();
  const projectLower = project.name.toLowerCase();

  if (titleLower.includes('java') || projectLower.includes('java')) {
    defaultFiles = {
      '/Main.java': `public class Main {
    public static void main(String[] args) {
        System.out.println("Hello from Java!");
    }
}`
    };
  } else if (titleLower.includes('python') || projectLower.includes('python')) {
    defaultFiles = {
      '/main.py': `print("Hello from Python!")`
    };
  } else if (titleLower.includes('c++') || titleLower.includes('cpp') || projectLower.includes('c++')) {
    defaultFiles = {
      '/main.cpp': `#include <iostream>

int main() {
    std::cout << "Hello from C++!" << std::endl;
    return 0;
}`
    };
  } else if (titleLower.includes('go') || projectLower.includes('go')) {
    defaultFiles = {
      '/main.go': `package main

import "fmt"

func main() {
    fmt.Println("Hello from Go!")
}`
    };
  } else if (titleLower.includes('rust') || projectLower.includes('rust')) {
    defaultFiles = {
      '/main.rs': `fn main() {
    println!("Hello from Rust!");
}`
    };
  }

  const initialFiles = (lesson.files && Object.keys(lesson.files).length > 0) ? lesson.files : defaultFiles;

  return (
    <div className="flex-1 flex flex-col min-h-full text-white bg-[#050505]">

      {/* Main Content Container */}
      <div className="flex-1 flex flex-col relative">

        {/* --- LESSON VIEW --- */}
        {currentView === 'lesson' && (
          <div className="flex-1 overflow-y-auto">
            <article className="max-w-5xl mx-auto px-8 py-16 sm:py-24 animate-in fade-in slide-in-from-bottom-4 duration-700">
              {/* Header */}
              <header className="mb-16 relative">
                <div className="absolute -left-12 top-0 bottom-0 w-1 bg-gradient-to-b from-[#FF4D29] to-transparent opacity-20 hidden xl:block" />
                <div className="flex items-center gap-3 mb-8 text-xs font-bold tracking-widest text-white/40 uppercase">
                  <span className="text-[#FF4D29]">Module {moduleIndex + 1}</span>
                  <span>/</span>
                  <span>Lesson {lessonIndex + 1}</span>
                </div>
                <div className="flex items-center justify-between mb-8">
                  <h1 className="text-4xl sm:text-5xl font-bold text-white tracking-tight leading-[1.1]">
                    {lesson.title}
                  </h1>
                  {project.userId === currentUserId && (
                    <EditLessonModal
                      projectId={projectId}
                      moduleIndex={moduleIndex}
                      lessonIndex={lessonIndex}
                      initialVideoUrl={lesson.videoUrl}
                      lessonType={lesson.type}
                    />
                  )}
                </div>
                <div className="h-px w-full bg-gradient-to-r from-[#FF4D29]/50 to-transparent" />
              </header>

              {/* Video Player */}
              {lesson.videoUrl && (
                <div className="mb-12 rounded-2xl overflow-hidden border border-white/10 shadow-2xl relative group">
                  <div className="absolute inset-0 bg-[#FF4D29]/5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10" />
                  <VideoPlayer url={lesson.videoUrl} key={lesson.videoUrl} />
                </div>
              )}

              {/* Content */}
              <div className="prose prose-lg prose-invert max-w-none 
                  prose-headings:font-bold prose-headings:tracking-tight prose-headings:text-white 
                  prose-p:text-gray-300 prose-p:leading-relaxed prose-p:font-normal
                  prose-strong:text-white prose-strong:font-bold
                  prose-code:text-[#FF4D29] prose-code:bg-[#FF4D29]/10 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded-md prose-code:font-mono prose-code:text-sm prose-code:before:content-none prose-code:after:content-none
                  prose-pre:bg-[#0A0A0A] prose-pre:shadow-2xl prose-pre:border prose-pre:border-white/10 prose-pre:rounded-2xl
                  prose-img:rounded-2xl prose-img:shadow-xl prose-img:border prose-img:border-white/10
                  prose-a:text-[#FF4D29] prose-a:no-underline hover:prose-a:text-[#FF4D29]/80 hover:prose-a:underline transition-colors
                  prose-li:marker:text-[#FF4D29]
                  prose-blockquote:border-l-2 prose-blockquote:border-[#FF4D29] prose-blockquote:bg-[#FF4D29]/5 prose-blockquote:py-4 prose-blockquote:px-6 prose-blockquote:rounded-r-xl prose-blockquote:not-italic prose-blockquote:text-white/80
                ">
                <Markdown content={lesson.content || lesson.description} variant="lesson" title={lesson.title} />
              </div>

              {/* Footer Actions */}
              <div className="mt-24 pt-12 border-t border-white/10 flex flex-col items-center gap-6">
                <div className="text-white/20 text-xs font-bold tracking-widest uppercase">End of Lesson</div>
                <CompleteButton
                  projectId={projectId}
                  moduleIndex={moduleIndex}
                  lessonIndex={lessonIndex}
                  initialCompleted={(lesson as any).completed || false}
                  nextLessonUrl={nextLessonUrl}
                />
                <LessonFeedback projectId={projectId} moduleIndex={moduleIndex} lessonIndex={lessonIndex} />
              </div>
            </article>
          </div>
        )}

        {/* --- CODE VIEW --- */}
        {(currentView === 'code' || (lesson.type === 'coding' || lesson.type === 'capstone')) && (
          <div className="absolute inset-0 flex flex-col bg-[#050505] animate-in fade-in duration-500">
            <div className="flex-1 relative overflow-hidden">
              <SplitPaneEditor
                projectId={projectId}
                lesson={lesson}
                initialFiles={initialFiles as Record<string, string>}
              />
            </div>

            {/* Code Actions Toolbar */}
            <div className="h-auto py-2 border-t border-white/10 bg-[#050505] px-4 flex items-center justify-between shrink-0 z-10">
              <div className="flex items-center gap-3 text-xs font-medium text-gray-500">
                <div className="flex items-center gap-1.5 px-2 py-1 rounded-full bg-green-500/10 text-green-400 border border-green-500/20">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                  <span>Saved</span>
                </div>
                <span className="text-gray-600">|</span>
                <span>{lesson.title}</span>
              </div>
              <div className="flex items-center gap-4">
                {(lesson.type === 'coding' || lesson.type === 'capstone') ? (
                  <CheckCodeClientButton
                    projectId={projectId}
                    moduleIndex={moduleIndex}
                    lessonIndex={lessonIndex}
                    lessonCriteria={lesson.description}
                    initialFiles={initialFiles as Record<string, string>}
                  />
                ) : (
                  <div className="text-xs text-gray-500 font-medium px-3">Playground Mode</div>
                )}
                <CompleteButton
                  projectId={projectId}
                  moduleIndex={moduleIndex}
                  lessonIndex={lessonIndex}
                  initialCompleted={(lesson as any).completed || false}
                  nextLessonUrl={nextLessonUrl}
                />
              </div>
            </div>
          </div>
        )}

        {/* --- QUIZ VIEW --- */}
        {currentView === 'quiz' && (
          <div className="flex-1 overflow-y-auto bg-[#050505]">
            <div className="w-full max-w-4xl mx-auto px-6 py-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
              {lesson.questions && Array.isArray(lesson.questions) ? (
                <QuizLessonView
                  questions={lesson.questions as any[]}
                  projectId={projectId}
                  moduleIndex={moduleIndex}
                  lessonIndex={lessonIndex}
                  initialCompleted={(lesson as any).completed || false}
                  nextLessonUrl={nextLessonUrl || null}
                />
              ) : (
                <div className="flex flex-col items-center justify-center h-[50vh] text-center space-y-6">
                  <div className="w-16 h-16 bg-[#111] rounded-full flex items-center justify-center text-gray-500">
                    <Sparkles size={24} />
                  </div>
                  <div>
                    <h3 className="text-xl font-medium text-white mb-2">No Quiz Available</h3>
                    <p className="text-gray-500 font-light">This lesson type doesn't have a quiz component.</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
