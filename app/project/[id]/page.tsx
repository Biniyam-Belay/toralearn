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
        <div className="flex-1 flex flex-col">
          <div className={`w-full ${currentView === 'code' ? 'flex flex-col' : 'max-w-5xl mx-auto p-8 sm:p-12 pb-32'}`}>

            {/* --- LESSON VIEW --- */}
            {currentView === 'lesson' && (
              <article className="max-w-3xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-700">
                {/* Header */}
                <div className="mb-12">
                  <div className="flex items-center gap-3 mb-6">
                    <span className="px-3 py-1 rounded-full bg-indigo-50 text-indigo-600 text-[11px] font-bold uppercase tracking-widest border border-indigo-100 shadow-sm">
                      Module {moduleIndex + 1}
                    </span>
                    <span className="text-slate-300 text-xs">•</span>
                    <span className="text-slate-500 text-xs font-bold uppercase tracking-widest">
                      Lesson {lessonIndex + 1}
                    </span>
                  </div>
                  <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 tracking-tight leading-[1.15] mb-6">
                    {lesson.title}
                  </h1>
                  <div className="h-1 w-20 bg-indigo-600 rounded-full" />
                </div>

                {/* Content */}
                <div className="prose prose-slate prose-lg max-w-none 
                  prose-headings:font-bold prose-headings:tracking-tight prose-headings:text-slate-900 
                  prose-p:text-slate-600 prose-p:leading-relaxed 
                  prose-strong:text-slate-900 prose-strong:font-semibold
                  prose-code:text-indigo-600 prose-code:bg-indigo-50 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded-md prose-code:before:content-none prose-code:after:content-none
                  prose-pre:bg-[#1e1e1e] prose-pre:shadow-xl prose-pre:border prose-pre:border-white/10
                  prose-img:rounded-2xl prose-img:shadow-lg
                  prose-a:text-indigo-600 prose-a:no-underline hover:prose-a:underline
                  prose-li:marker:text-indigo-300
                ">
                  <Markdown content={lesson.content || lesson.description} variant="lesson" />
                </div>

                {/* Footer Actions */}
                <div className="mt-16 pt-10 border-t border-slate-200 flex justify-center">
                  <CompleteButton
                    projectId={projectId}
                    moduleIndex={moduleIndex}
                    lessonIndex={lessonIndex}
                    initialCompleted={(lesson as any).completed || false}
                    nextLessonUrl={nextLessonUrl}
                  />
                </div>
              </article>
            )}

            {/* --- CODE VIEW (for coding and capstone lessons) --- */}
            {(currentView === 'code' || lesson.type === 'capstone') && (lesson.type === 'coding' || lesson.type === 'capstone') && (
              <div className="flex-1 flex flex-col bg-white relative min-h-full animate-in fade-in duration-500">
                <div className="flex-1 relative">
                  <CodeEditor projectId={projectId} />
                </div>

                {/* Code Actions Toolbar */}
                <div className="h-16 border-t border-slate-200 bg-white px-6 flex items-center justify-between shrink-0 z-10 shadow-[0_-4px_20px_rgba(0,0,0,0.02)]">
                  <div className="flex items-center gap-2 text-sm text-slate-500">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span>Auto-saving enabled</span>
                  </div>
                  <div className="flex items-center gap-4">
                    {(lesson.type === 'coding' || lesson.type === 'capstone') && (
                      <CheckCodeClientButton
                        projectId={projectId}
                        moduleIndex={moduleIndex}
                        lessonIndex={lessonIndex}
                        lessonCriteria={lesson.description}
                        initialFiles={initialFiles as Record<string, string>}
                      />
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
              <div className="max-w-2xl mx-auto w-full animate-in fade-in slide-in-from-bottom-4 duration-700">
                {lesson.questions && Array.isArray(lesson.questions) ? (
                  <div className="space-y-12">
                    <div className="text-center space-y-4 mb-12">
                      <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-indigo-50 text-indigo-600 mb-4 shadow-sm">
                        <Sparkles size={32} />
                      </div>
                      <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Knowledge Check</h2>
                      <p className="text-lg text-slate-600 max-w-lg mx-auto">Test your understanding of the concepts covered in this module.</p>
                    </div>

                    <div className="space-y-8">
                      {lesson.questions.map((q, i) => (
                        <div key={i} className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100">
                          <Quiz question={q.question} options={q.options} answer={q.answer} />
                        </div>
                      ))}
                    </div>

                    <div className="flex justify-center pt-8">
                      <CompleteButton
                        projectId={projectId}
                        moduleIndex={moduleIndex}
                        lessonIndex={lessonIndex}
                        initialCompleted={(lesson as any).completed || false}
                        nextLessonUrl={nextLessonUrl}
                      />
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center h-[60vh] text-center space-y-4">
                    <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center text-slate-400">
                      <Sparkles size={24} />
                    </div>
                    <h3 className="text-xl font-semibold text-slate-900">No Quiz Available</h3>
                    <p className="text-slate-500">This lesson type doesn't have a quiz component.</p>
                  </div>
                )}
              </div>
            )}

          </div>
        </div>
      </div>
    </EditorContextProvider>
  );
}
