import { Markdown } from '@/components/Markdown';
import EditorContextProvider from '@/components/EditorContextProvider'; // Import the new provider
import { submitChallenge } from '@/app/actions'; // Import the server action
import { useEditorContent } from '@/contexts/EditorContentContext'; // Import the context hook
import { Loader2, Sparkles } from 'lucide-react'; // Import for loading spinner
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
  activeView?: string; // Passed from NeoLayout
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
      <div className="flex-1 flex flex-col items-center justify-center text-slate-900 p-8 text-center h-full">
        <h1 className="text-2xl font-bold mb-4">Curriculum Error</h1>
        <p>The curriculum for this project seems to be missing or invalid.</p>
      </div>
    );
  }

  // Determine current lesson for rendering
  const moduleIndex = parseInt((Array.isArray(moduleIndexStr) ? moduleIndexStr[0] : moduleIndexStr) || '0');
  const lessonIndex = parseInt((Array.isArray(lessonIndexStr) ? lessonIndexStr[0] : lessonIndexStr) || '0');

  let module = curriculum.modules[moduleIndex];

  // Handle case where module doesn't exist (e.g. invalid URL)
  if (!module || !module.lessons || !Array.isArray(module.lessons)) {
    notFound();
  }

  let lesson = module.lessons[lessonIndex];

  // Handle case where lesson doesn't exist
  if (!lesson) {
    notFound();
  }

  // Determine which view to show
  const currentView = (Array.isArray(viewStr) ? viewStr[0] : viewStr) || 'lesson';

  // Calculate completed modules for SkillTree
  const completedModules = curriculum.modules.reduce((acc, mod, idx) => {
    const allLessonsCompleted = mod.lessons.every((l: any) => l.completed);
    if (allLessonsCompleted) acc.push(idx);
    return acc;
  }, [] as number[]);

  // If no lesson is selected OR view is 'map', show the Skill Tree
  if ((!moduleIndexStr && !lessonIndexStr) || currentView === 'map') {
    return (
      <EditorContextProvider lessonFiles={undefined} activeView={currentView} lessonType={undefined}>
        <div className="flex-1 h-full bg-slate-50 p-6 overflow-hidden flex flex-col">
          <div className="mb-6 flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">{project.name}</h1>
              <p className="text-slate-500">{project.northStar}</p>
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

  // Check if content needs generation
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

  // Calculate next lesson URL
  let nextLessonUrl: string | undefined = undefined;
  if (curriculum && curriculum.modules) {
    const currentModule = curriculum.modules[moduleIndex];
    // Check if there is a next lesson in the current module
    if (currentModule && currentModule.lessons && lessonIndex + 1 < currentModule.lessons.length) {
      nextLessonUrl = `/project/${projectId}?module=${moduleIndex}&lesson=${lessonIndex + 1}`;
    }
    // Check if there is a next module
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
      <div className="flex-1 flex flex-col min-h-full text-slate-900 bg-white">

        {/* Main Content Container */}
        <div className="flex-1 flex flex-col relative">

          {/* --- LESSON VIEW --- */}
          {currentView === 'lesson' && (
            <div className="flex-1 overflow-y-auto">
              <article className="max-w-5xl mx-auto px-8 py-16 sm:py-24 animate-in fade-in slide-in-from-bottom-4 duration-700">
                {/* Header */}
                <header className="mb-16">
                  <div className="flex items-center gap-3 mb-8 text-xs font-medium tracking-widest text-slate-500 uppercase">
                    <span className="text-indigo-600">Module {moduleIndex + 1}</span>
                    <span>/</span>
                    <span>Lesson {lessonIndex + 1}</span>
                  </div>
                  <h1 className="text-4xl sm:text-5xl font-medium text-slate-900 tracking-tight leading-[1.1] mb-8">
                    {lesson.title}
                  </h1>
                  <div className="h-px w-full bg-slate-100" />
                </header>

                {/* Content */}
                <div className="prose prose-lg prose-slate max-w-none 
                  prose-headings:font-medium prose-headings:tracking-tight prose-headings:text-black 
                  prose-p:text-slate-800 prose-p:leading-relaxed prose-p:font-normal
                  prose-strong:text-black prose-strong:font-semibold
                  prose-code:text-indigo-700 prose-code:bg-indigo-50/50 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded-md prose-code:font-normal prose-code:before:content-none prose-code:after:content-none
                  prose-pre:bg-[#1e1e1e] prose-pre:shadow-2xl prose-pre:border prose-pre:border-white/10 prose-pre:rounded-2xl
                  prose-img:rounded-2xl prose-img:shadow-xl prose-img:border prose-img:border-slate-100
                  prose-a:text-indigo-600 prose-a:no-underline hover:prose-a:text-indigo-500 hover:prose-a:underline transition-colors
                  prose-li:marker:text-slate-400
                  prose-blockquote:border-l-2 prose-blockquote:border-indigo-500 prose-blockquote:bg-slate-50 prose-blockquote:py-2 prose-blockquote:px-6 prose-blockquote:rounded-r-lg prose-blockquote:not-italic
                ">
                  <Markdown content={lesson.content || lesson.description} variant="lesson" title={lesson.title} />
                </div>

                {/* Footer Actions */}
                <div className="mt-24 pt-12 border-t border-slate-100 flex flex-col items-center gap-6">
                  <div className="text-slate-400 text-sm font-medium">End of Lesson</div>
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

          {/* --- CODE VIEW (for coding and capstone lessons, or manual toggle) --- */}
          {(currentView === 'code' || (lesson.type === 'coding' || lesson.type === 'capstone')) && (
            <div className="absolute inset-0 flex flex-col bg-white animate-in fade-in duration-500">
              <div className="flex-1 relative overflow-hidden">
                <SplitPaneEditor
                  projectId={projectId}
                  lesson={lesson}
                  initialFiles={initialFiles as Record<string, string>}
                />
              </div>

              {/* Code Actions Toolbar */}
              <div className="h-auto py-2 border-t border-slate-100 bg-white px-4 flex items-center justify-between shrink-0 z-10">
                <div className="flex items-center gap-3 text-xs font-medium text-slate-500">
                  <div className="flex items-center gap-1.5 px-2 py-1 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-100">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    <span>Saved</span>
                  </div>
                  <span className="text-slate-300">|</span>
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
                    <div className="text-xs text-slate-400 font-medium px-3">Playground Mode</div>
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
            <div className="flex-1 overflow-y-auto bg-slate-50/50">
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
                    <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center text-slate-400">
                      <Sparkles size={24} />
                    </div>
                    <div>
                      <h3 className="text-xl font-medium text-slate-900 mb-2">No Quiz Available</h3>
                      <p className="text-slate-500 font-light">This lesson type doesn't have a quiz component.</p>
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
