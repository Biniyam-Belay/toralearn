import { Markdown } from '@/components/Markdown';
import EditorContextProvider from '@/components/EditorContextProvider';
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

export const dynamic = "force-dynamic";

interface ProjectPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
  activeView?: string;
}

export default async function ProjectPage({ params, searchParams }: ProjectPageProps) {
  const { id } = await params;
  const { module: moduleIndexStr, lesson: lessonIndexStr, view: viewStr } = await searchParams;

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
      <div className="flex-1 flex flex-col items-center justify-center text-foreground p-8 text-center h-full bg-background">
        <h1 className="text-2xl font-bold mb-4">Curriculum Error</h1>
        <p>The curriculum for this project seems to be missing or invalid.</p>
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
      <EditorContextProvider lessonFiles={undefined} activeView={currentView} lessonType={undefined}>
        <div className="flex-1 h-full bg-muted/20 p-6 overflow-hidden flex flex-col">
          <div className="mb-6 flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-foreground">{project.name}</h1>
              <p className="text-muted-foreground">{project.northStar}</p>
            </div>
          </div>
          <SkillTree
            curriculum={curriculum}
            completedModules={completedModules}
            currentModuleIndex={moduleIndex}
          />
        </div>
      </EditorContextProvider>
    );
  }

  const needsGeneration =
    (lesson.type === 'reading' && !lesson.content) ||
    (lesson.type === 'quiz' && !lesson.questions) ||
    (lesson.type === 'coding' && !lesson.files);

  if (needsGeneration) {
    return (
      <EditorContextProvider lessonFiles={lesson.files as Record<string, string> | undefined} activeView={currentView} lessonType={lesson.type}>
        <LessonGenerator
          projectId={projectId}
          moduleIndex={moduleIndex}
          lessonIndex={lessonIndex}
          title={lesson.title}
        />
      </EditorContextProvider>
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

  const initialFiles = (lesson.files && Object.keys(lesson.files).length > 0) ? lesson.files : (
    lesson.title.toLowerCase().includes('python')
      ? { '/main.py': `# Playground for lesson: ${lesson.title}\n# You can write and test code here.\n\nprint("Hello, world!")` }
      : { '/index.js': `// Playground for lesson: ${lesson.title}\n// You can write and test code here.\n\nconsole.log("Hello, world!");\n\n// You can also manipulate the DOM\n// document.body.innerHTML = "<h1>Hello from JS</h1>";` }
  );

  return (
    <EditorContextProvider lessonFiles={lesson.files as Record<string, string> | undefined} activeView={currentView} lessonType={lesson.type}>
      <div className="flex-1 flex flex-col min-h-full text-foreground bg-background">

        {/* Main Content Container */}
        <div className="flex-1 flex flex-col relative">

          {/* --- LESSON VIEW --- */}
          {currentView === 'lesson' && (
            <div className="flex-1 overflow-y-auto">
              <article className="max-w-5xl mx-auto px-8 py-16 sm:py-24 animate-in fade-in slide-in-from-bottom-4 duration-700">
                {/* Header */}
                <header className="mb-16">
                  <div className="flex items-center gap-3 mb-8 text-xs font-medium tracking-widest text-muted-foreground uppercase">
                    <span className="text-primary">Module {moduleIndex + 1}</span>
                    <span>/</span>
                    <span>Lesson {lessonIndex + 1}</span>
                  </div>
                  <h1 className="text-4xl sm:text-5xl font-medium text-foreground tracking-tight leading-[1.1] mb-8">
                    {lesson.title}
                  </h1>
                  <div className="h-px w-full bg-border" />
                </header>

                {/* Content */}
                <div className="prose prose-lg dark:prose-invert max-w-none 
                  prose-headings:font-medium prose-headings:tracking-tight prose-headings:text-foreground 
                  prose-p:text-foreground prose-p:leading-relaxed prose-p:font-normal
                  prose-strong:text-foreground prose-strong:font-semibold
                  prose-code:text-primary prose-code:bg-primary/10 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded-md prose-code:font-normal prose-code:before:content-none prose-code:after:content-none
                  prose-pre:bg-muted/80 prose-pre:shadow-2xl prose-pre:border prose-pre:border-white/10 prose-pre:rounded-2xl
                  prose-img:rounded-2xl prose-img:shadow-xl prose-img:border prose-img:border-border
                  prose-a:text-primary prose-a:no-underline hover:prose-a:text-primary/80 hover:prose-a:underline transition-colors
                  prose-li:marker:text-muted-foreground
                  prose-blockquote:border-l-2 prose-blockquote:border-primary prose-blockquote:bg-muted/50 prose-blockquote:py-2 prose-blockquote:px-6 prose-blockquote:rounded-r-lg prose-blockquote:not-italic
                ">
                  <Markdown content={lesson.content || lesson.description} variant="lesson" title={lesson.title} />
                </div>

                {/* Footer Actions */}
                <div className="mt-24 pt-12 border-t border-border flex flex-col items-center gap-6">
                  <div className="text-muted-foreground text-sm font-medium">End of Lesson</div>
                  <CompleteButton
                    projectId={projectId}
                    moduleIndex={moduleIndex}
                    lessonIndex={lessonIndex}
                    initialCompleted={(lesson as any).completed || false}
                    nextLessonUrl={nextLessonUrl}
                  />
                </div>
              </article>
            </div>
          )}

          {/* --- CODE VIEW --- */}
          {(currentView === 'code' || (lesson.type === 'coding' || lesson.type === 'capstone')) && (
            <div className="absolute inset-0 flex flex-col bg-background animate-in fade-in duration-500">
              <div className="flex-1 relative overflow-hidden">
                <SplitPaneEditor
                  projectId={projectId}
                  lesson={lesson}
                  initialFiles={initialFiles as Record<string, string>}
                />
              </div>

              {/* Code Actions Toolbar */}
              <div className="h-auto py-2 border-t border-border bg-background px-4 flex items-center justify-between shrink-0 z-10">
                <div className="flex items-center gap-3 text-xs font-medium text-muted-foreground">
                  <div className="flex items-center gap-1.5 px-2 py-1 rounded-full bg-green-500/10 text-green-600 dark:text-green-400 border border-green-500/20">
                    <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                    <span>Saved</span>
                  </div>
                  <span className="text-muted-foreground/50">|</span>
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
                    <div className="text-xs text-muted-foreground font-medium px-3">Playground Mode</div>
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
            <div className="flex-1 overflow-y-auto bg-muted/30">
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
                    <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center text-muted-foreground">
                      <Sparkles size={24} />
                    </div>
                    <div>
                      <h3 className="text-xl font-medium text-foreground mb-2">No Quiz Available</h3>
                      <p className="text-muted-foreground font-light">This lesson type doesn't have a quiz component.</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

        </div>
      </div>
    </EditorContextProvider>
  );
}