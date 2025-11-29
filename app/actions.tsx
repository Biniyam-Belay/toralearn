'use server';

import { streamUI, createStreamableUI, createStreamableValue } from '@ai-sdk/rsc';
import { google } from '@ai-sdk/google';
import { generateObject } from 'ai';
import { z } from 'zod';
import Quiz from '@/components/gen-ui/Quiz';
import { db } from '@/lib/db';
import { projects } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { Curriculum } from '@/lib/project-utils';

const lessonSchema = z.object({
  title: z.string(),
  type: z.enum(['reading', 'quiz', 'coding']),
  description: z.string(),
});

const moduleSchema = z.object({
  title: z.string(),
  description: z.string(),
  lessons: z.array(lessonSchema),
});

const curriculumSchema = z.object({
  modules: z.array(moduleSchema),
});

const readingContentSchema = z.object({
  content: z.string().describe('Comprehensive reading material for the lesson. Use Markdown formatting.'),
});

const quizContentSchema = z.object({
  questions: z.array(z.object({
    question: z.string(),
    options: z.array(z.string()),
    answer: z.string(),
  })).describe('A list of 3-5 multiple choice questions.'),
});

const codingContentSchema = z.object({
  files: z.array(z.object({
    name: z.string().describe('The file path/name, e.g., "/App.js"'),
    content: z.string().describe('The code content of the file')
  })).describe('A list of code files for the lesson.'),
});

export async function generateLessonContent(projectId: number, moduleIndex: number, lessonIndex: number) {
  console.log(`[generateLessonContent] Starting for Project: ${projectId}, Module: ${moduleIndex}, Lesson: ${lessonIndex}`);
  
  const [project] = await db.select().from(projects).where(eq(projects.id, projectId));
  
  if (!project) throw new Error("Project not found");
  
  const curriculum = project.curriculum as unknown as Curriculum;
  const lesson = curriculum.modules[moduleIndex].lessons[lessonIndex];
  
  if (!lesson) throw new Error("Lesson not found");

  console.log(`[generateLessonContent] Found lesson: ${lesson.title} (${lesson.type})`);

  // Skip generation if content already exists
  if (
    (lesson.type === 'reading' && lesson.content) ||
    (lesson.type === 'quiz' && lesson.questions) ||
    (lesson.type === 'coding' && lesson.files)
  ) {
    console.log(`[generateLessonContent] Content already exists. Skipping.`);
    return null;
  }

  const prompt = `
    Generate detailed content for the following lesson:
    Title: ${lesson.title}
    Description: ${lesson.description}
    Type: ${lesson.type}
    Context: Module "${curriculum.modules[moduleIndex].title}" in a course about "${project.northStar}".
  `;

  let updates: any = {};

  console.log(`[generateLessonContent] Generating content with model gemini-2.0-flash...`);

  if (lesson.type === 'reading') {
    const { object } = await generateObject({
      model: google('gemini-2.0-flash'),
      schema: readingContentSchema,
      prompt,
    });
    updates = object;
  } else if (lesson.type === 'quiz') {
    const { object } = await generateObject({
      model: google('gemini-2.0-flash'),
      schema: quizContentSchema,
      prompt,
    });
    updates = object;
  } else if (lesson.type === 'coding') {
    const { object } = await generateObject({
      model: google('gemini-2.0-flash'),
      schema: codingContentSchema,
      prompt: prompt + " Provide a simple React or Node.js example.",
    });
    // Transform array of files back to record object for frontend
    updates = {
      files: object.files.reduce((acc: Record<string, string>, file) => {
        acc[file.name] = file.content;
        return acc;
      }, {})
    };
  }

  console.log(`[generateLessonContent] Generation successful. Updates keys:`, Object.keys(updates));

  // Update the lesson in the curriculum object
  const updatedLesson = { ...lesson, ...updates };
  curriculum.modules[moduleIndex].lessons[lessonIndex] = updatedLesson;

  // Save back to DB
  await db.update(projects)
    .set({ curriculum: curriculum as any }) // Cast to any to satisfy Drizzle's generic JSONB type
    .where(eq(projects.id, projectId));
    
  return updatedLesson;
}

export async function toggleLessonCompletion(projectId: number, moduleIndex: number, lessonIndex: number, isCompleted: boolean) {
  const [project] = await db.select().from(projects).where(eq(projects.id, projectId));
  
  if (!project) throw new Error("Project not found");
  
  const curriculum = project.curriculum as unknown as Curriculum;
  const lesson = curriculum.modules[moduleIndex]?.lessons[lessonIndex];
  
  if (!lesson) throw new Error("Lesson not found");

  // Add a 'completed' property to the lesson if it doesn't exist, or update it
  // We need to extend our TypeScript interface in practice, but for JSONB it's dynamic.
  // Let's treat it as a dynamic update.
  (lesson as any).completed = isCompleted;

  await db.update(projects)
    .set({ curriculum: curriculum as any })
    .where(eq(projects.id, projectId));

  return isCompleted;
}

export async function createProject(northStar: string, rigour: string) {
  console.log(`[createProject] North Star: "${northStar}", Rigour: "${rigour}"`);
  const prompt = `
    You are an expert university curriculum designer.
    Create a ${rigour} curriculum for a student whose North Star goal is: "${northStar}".
    
    The curriculum should be structured into logical modules.
    Each module should have specific lessons.
    Lesson types can be: 'reading' (theory), 'quiz' (check understanding), or 'coding' (practice).
    For 'coding' lessons, the description should briefly describe the task.
  `;
  console.log(`[createProject] Prompt sent to Gemini:\n${prompt}`);

  const { object: curriculum } = await generateObject({
    model: google('gemini-2.0-flash'),
    schema: curriculumSchema,
    prompt: prompt,
  });

  console.log(`[createProject] Generated Curriculum from Gemini:`, JSON.stringify(curriculum, null, 2));

  const [newProject] = await db.insert(projects).values({
    userId: 'guest_user', // Placeholder until auth is implemented
    name: northStar.slice(0, 50) + (northStar.length > 50 ? '...' : ''),
    northStar,
    rigour,
    curriculum: curriculum,
  }).returning({ id: projects.id });

  return newProject.id;
}

export async function generate(input: string, cacheName?: string) {
  const ui = createStreamableUI();
  const text = createStreamableValue('');

  try {
    const result = await streamUI({
      model: google('gemini-2.0-flash'),
      messages: [{ role: 'user', content: input }],
      tools: {
        giveQuiz: {
          description: 'Give a multiple choice quiz to the user.',
          inputSchema: z.object({
            question: z.string().describe('The question for the quiz.'),
            options: z.array(z.string()).describe('An array of possible answers.'),
            answer: z.string().describe('The correct answer to the quiz.'),
          }),
          generate: async function* ({ question, options, answer }) {
            ui.update(<Quiz question={question} options={options} answer={answer} />);
            return `Quiz given: Question: ${question}, Options: ${options.join(', ')}, Answer: ${answer}`;
          },
        },
      },
      onFinish: () => {
        ui.done();
        text.done();
      },
    });

    return {
      id: Date.now(),
      ui: ui.value,
      text: text.value,
    };
  } catch (error: any) {
    console.error('Error in generate function:', error);
    ui.error(<div>Error: {error.message}</div>);
    text.error(error.message);
    return {
      id: Date.now(),
      ui: ui.value,
      text: text.value,
    };
  }
}