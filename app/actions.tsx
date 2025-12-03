'use server';

import { streamUI, createStreamableUI, createStreamableValue } from '@ai-sdk/rsc';
import { google } from '@ai-sdk/google';
import { generateObject } from 'ai';
import { z } from 'zod';
import Quiz from '@/components/gen-ui/Quiz';
import { db } from '@/lib/db';
import { projects, geminiCache, projectFiles, chatHistory, spacedRepetitionItems, activityLog, lessonFeedback, users } from '@/db/schema'; // Import chatHistory
import { eq, desc, lte, sql } from 'drizzle-orm';
import { Curriculum } from '@/lib/project-utils';
import { getOrCreateCache } from '@/lib/gemini-cache'; // Import the caching function
import { Markdown } from '@/components/Markdown';
import { executeCode } from '@/lib/code-execution';
import { createClient } from '@/lib/supabase/server';

// ... (existing code) ...

export async function submitFeedback(projectId: number, moduleIndex: number, lessonIndex: number, isPositive: boolean, comment?: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const userId = user ? user.id : 'guest_user';

  await db.insert(lessonFeedback).values({
    projectId,
    moduleIndex,
    lessonIndex,
    userId,
    isPositive,
    comment,
  });
  return { success: true };
}


// Define schemas for content generation
const readingContentSchema = z.object({
  content: z.string().describe('The full markdown content for the reading lesson.'),
});

const quizContentSchema = z.object({
  questions: z.array(z.object({
    question: z.string(),
    options: z.array(z.string()),
    answer: z.string(),
  })).describe('A list of quiz questions.'),
});

const codingContentSchema = z.object({
  files: z.array(z.object({
    name: z.string().describe('The file name (e.g., index.js, style.css)'),
    content: z.string().describe('The code content for the file.'),
  })).describe('The code files for the lesson.'),
});

const capstoneContentSchema = z.object({
  description: z.string().describe('Detailed project requirements and user stories.'),
  requirements: z.array(z.string()).describe('List of technical requirements.'),
  testCases: z.array(z.object({
    name: z.string(),
    input: z.string(),
    expectedOutput: z.string(),
    hint: z.string(),
  })).describe('Hidden test cases to verify the solution.'),
  starterFiles: z.array(z.object({
    name: z.string(),
    content: z.string(),
  })).describe('Minimal starter files.'),
});

const curriculumSchema = z.object({
  modules: z.array(z.object({
    title: z.string(),
    lessons: z.array(z.object({
      title: z.string(),
      type: z.enum(['reading', 'quiz', 'coding', 'capstone']),
      description: z.string(),
    })),
  })),
});

const challengeResponseSchema = z.object({
  passed: z.boolean().describe('True if the user\'s code passes the challenge criteria, false otherwise.'),
  feedback: z.string().describe('Detailed feedback for the user about their code, including reasons for passing or failing.'),
});

export async function saveProjectFile(projectId: number, fileName: string, fileContent: string) {
  console.log(`[saveProjectFile] Saving file for Project: ${projectId}, File: ${fileName}`);
  await db.insert(projectFiles)
    .values({
      projectId,
      fileName,
      fileContent,
      lastModifiedAt: new Date(),
    })
    .onConflictDoUpdate({
      target: [projectFiles.projectId, projectFiles.fileName],
      set: {
        fileContent,
        lastModifiedAt: new Date(),
      },
    });
  console.log(`[saveProjectFile] File saved: ${fileName}`);
}

export async function submitChallenge(projectId: number, moduleIndex: number, lessonIndex: number, fileContents: string, lessonCriteria: string) {
  console.log(`[submitChallenge] Submitting challenge for Project: ${projectId}, Module: ${moduleIndex}, Lesson: ${lessonIndex}`);

  // 1. Parse file contents and identify main file/language
  let parsedFiles: Record<string, string> = {};
  try {
    parsedFiles = JSON.parse(fileContents);
  } catch (e) {
    parsedFiles = { 'code.txt': fileContents };
  }

  // Heuristic to find the "main" code file based on supported extensions
  const mainFile = Object.keys(parsedFiles).find(f =>
    f.endsWith('.js') || f.endsWith('.jsx') || f.endsWith('.ts') || f.endsWith('.tsx') ||
    f.endsWith('.py') || f.endsWith('.java') || f.endsWith('.cpp') || f.endsWith('.c') ||
    f.endsWith('.go') || f.endsWith('.rs') || f.endsWith('.vue') || f.endsWith('.svelte')
  ) || Object.keys(parsedFiles)[0];

  const code = parsedFiles[mainFile];
  const extension = mainFile.split('.').pop();

  let language = 'javascript';
  let usePiston = true;

  // Language Detection
  switch (extension) {
    case 'py': language = 'python'; break;
    case 'ts': language = 'typescript'; break;
    case 'java': language = 'java'; break;
    case 'cpp': language = 'c++'; break;
    case 'c': language = 'c'; break;
    case 'go': language = 'go'; break;
    case 'rs': language = 'rust'; break;
    case 'vue': language = 'vue'; usePiston = false; break;
    case 'svelte': language = 'svelte'; usePiston = false; break;
    case 'tsx': language = 'typescript'; break; // Checked for React below
    case 'jsx': language = 'javascript'; break; // Checked for React below
  }

  // Framework Detection (Frontend -> AI Verification)
  const contentStr = (code || '').toLowerCase();
  const hasJSX = /<[a-z]+/.test(code || '') || /className=/.test(code || '') || /return\s*\(\s*<[/a-z]+/.test(contentStr);
  const hasESM = /export\s+default|export\s+const|import\s+.*from/.test(code || '');

  if (['javascript', 'typescript'].includes(language) || extension === 'tsx' || extension === 'jsx') {
    if (
      contentStr.includes('react') ||
      contentStr.includes('next') ||
      extension === 'tsx' ||
      extension === 'jsx' ||
      hasJSX
    ) {
      language = 'react';
      usePiston = false;
    } else if (contentStr.includes('@angular')) {
      language = 'angular';
      usePiston = false;
    } else if (hasESM && usePiston) {
      // It's backend JS but uses ES Modules (import/export). 
      // Switch to TypeScript runtime on Piston to handle this gracefully without syntax errors.
      language = 'typescript';
    }
  }

  console.log(`[submitChallenge] Detected: ${language} (File: ${mainFile}), Execution Mode: ${usePiston ? 'Piston (RCE)' : 'AI Static Analysis'}`);

  if (!usePiston) {
    // --- AI Static Analysis (Frontend Frameworks) ---
    const prompt = `
      You are a Senior Frontend Engineer and Code Reviewer.
      The user has submitted a solution in **${language.toUpperCase()}**.
      Since this is a UI/Frontend task, verify the logic, component structure, and syntax statically.

      **Criteria to Verify:**
      ${lessonCriteria}

      **User Code:**
      ${JSON.stringify(parsedFiles, null, 2)}

      **Instructions:**
      - Check if the code meets the functional requirements.
      - Check for correct syntax and framework-specific best practices (React Hooks, Vue Directives, etc.).
      - If it looks correct and functional, mark as PASSED.
      - If there are logical errors, mark as FAILED and explain why.
    `;

    const { object: result } = await generateObject({
      model: google('gemini-2.0-flash'),
      schema: challengeResponseSchema,
      prompt: prompt,
    });

    if (result.passed) {
      await toggleLessonCompletion(projectId, moduleIndex, lessonIndex, true);
    }
    return result;
  }

  // --- Piston Execution (Backend / Algorithmic) ---

  // 2. Generate Test Suite via Gemini
  const testGenPrompt = `
    You are a Senior QA Engineer.
    Generate an EXECUTABLE test script to verify if the user's code meets the criteria.

    **Language:** ${language}
    **User Code:**
    ${code}
    
    **Criteria to Verify:**
    ${lessonCriteria}

    **Instructions:**
    - **Goal:** Create a script that compiles/runs and prints "SUCCESS" if valid, or throws error/prints FAIL.
    - **Javascript/Python:** Return ONLY the test code (assertions). It will be appended.
    - **Java/C++/Go/Rust (Compiled):**
      - You must return the **FULL COMPLETE FILE** (User code + Test Main Function wrapped together).
      - **Java:** Class MUST be named \`Main\`.
      - **C++:** Must have \`int main()\`.
      - **Go:** Must be package main.
    - **Do NOT** use Markdown formatting (backticks). Return raw code only.
  `;

  const { object: testSuite } = await generateObject({
    model: google('gemini-2.0-flash'),
    schema: z.object({
      testCode: z.string().describe('The executable test code (or full file for compiled langs).'),
    }),
    prompt: testGenPrompt,
  });

  // For compiled languages, we replace the code with the full test suite (which includes the user code).
  // For interpreted (JS/Py), we append.
  let finalCodeToRun = code;
  let finalTestsToAppend = testSuite.testCode;

  if (['java', 'c++', 'c', 'go', 'rust'].includes(language)) {
    finalCodeToRun = testSuite.testCode; // The AI provided the full file
    finalTestsToAppend = ''; // Nothing to append
  }

  // 3. Execute on Piston
  let executionResult;
  try {
    executionResult = await executeCode(language, finalCodeToRun, finalTestsToAppend);
    console.log(`[submitChallenge] Execution Result:`, executionResult);
  } catch (e: any) {
    console.error(`[submitChallenge] Execution failed:`, e);
    return { passed: false, feedback: `System Error: Could not run code. ${e.message}` };
  }

  // 4. Analyze Results
  const isSuccess = executionResult.exitCode === 0 && (executionResult.stdout.includes('SUCCESS') || !executionResult.stderr);
  const output = executionResult.stdout + '\n' + executionResult.stderr;

  if (isSuccess) {
    await toggleLessonCompletion(projectId, moduleIndex, lessonIndex, true);
    return { passed: true, feedback: "### Tests Passed! 🚀\n\nYour code passed all automated verification checks. Great job!" };
  } else {
    const analysisPrompt = `
      The user's code failed the automated tests.
      **Language:** ${language}
      **Criteria:** ${lessonCriteria}
      **Execution Output:**
      ${output}

      Explain to the user WHY it failed and how to fix it. Be helpful but concise.
    `;

    const { object: analysis } = await generateObject({
      model: google('gemini-2.0-flash'),
      schema: z.object({ feedback: z.string() }),
      prompt: analysisPrompt,
    });

    return { passed: false, feedback: analysis.feedback };
  }
}

export async function runCode(language: string, code: string) {
  console.log(`[runCode] Executing ${language} code...`);
  try {
    // For ad-hoc running, we don't have tests to append.
    // However, for compiled languages like Java/C++, executeCode expects a full file or might need a wrapper.
    // Our executeCode function in lib/code-execution.ts handles the Piston API call.
    // It expects (language, code, tests). We'll pass empty string for tests.

    // Note: executeCode logic for compiled languages (Java/C++) assumes "tests" might contain the full file if generated by AI.
    // But here we are running raw user code.
    // If the user writes a full Java class Main, it should work if we pass it as 'code' and empty 'tests'.

    const result = await executeCode(language, code, '');
    return result;
  } catch (error: any) {
    console.error("[runCode] Execution failed:", error);
    return {
      stdout: '',
      stderr: `Execution failed: ${error.message}`,
      exitCode: 1
    };
  }
}

export async function generateLessonContent(projectId: number, moduleIndex: number, lessonIndex: number) {
  console.log(`[generateLessonContent] Starting for Project: ${projectId}, Module: ${moduleIndex}, Lesson: ${lessonIndex} `);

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
    console.log(`[generateLessonContent] Content already exists.Skipping.`);
    return null;
  }

  const prompt = `
    You are an expert AI Tutor and Content Creator, known for explaining complex topics with absolute clarity and depth.
    Your task is to generate high - quality educational content for a lesson.

    ** Lesson Metadata:**
    - ** Title:** "${lesson.title}"
    - ** Description:** "${lesson.description}"
      - ** Type:** "${lesson.type}"
        - ** Context:** Module "${curriculum.modules[moduleIndex].title}" in a comprehensive course about "${project.northStar}".

    ** Content Guidelines:**
    - ** Tone:** Professional, encouraging, and authoritative.
    - ** Depth:** Do not skim the surface. Explain *why* things work, not just *how*. Go deep into internals, edge cases, and best practices.
    - ** Length:** For reading lessons, provide a comprehensive, deep-dive article (aim for 1000+ words). Cover the topic exhaustively.
    - ** Clarity:** Use analogies, diagrams (described in text), and real-world examples to make abstract concepts concrete.

    ** Specific Instructions by Type:**
    ${lesson.type === 'reading' ? `
    - Structure the content with clear headings (H1, H2, H3).
    - Use bullet points, bold text, and code blocks for readability.
    - Include a "Key Takeaways" section at the end.
    - If technical, include small code snippets to illustrate points.
    ` : ''
    }
    ${lesson.type === 'coding' ? `
    - **GOAL:** Create a guided coding challenge with clear directions and validation.
    - **FILES:**
      1. **README.md**: A clear, step-by-step guide on what the student needs to build. Include "Objective", "Instructions", and "Expected Output".
      2. **Starter Code**: Provide a robust boilerplate.
         - **DO NOT** leave it empty. Set up the class structure, function signatures, and imports.
         - Use detailed comments (e.g., \`// TODO: Loop through the array and filter by...\`) to guide the student.
         - The code MUST be runnable (no syntax errors) but incomplete (logic missing).
      3. **Tests**: Include a test file (e.g., \`tests.js\`, \`test_solution.py\`) with assertions to verify the student's work.
         - The tests should check for edge cases and correctness.
         - Add comments in the test file explaining how to run it.
    - **Boilerplate Quality:** The boilerplate should be "leading" - it should strongly suggest the solution structure without giving it away.
    ` : ''}
    ${lesson.type === 'quiz' ? `
    - Create 3-5 challenging questions.
    - Avoid "all of the above" or obvious distractors.
    - Test deep understanding, not just memorization.
    - Provide clear, educational explanations for the correct answer.
    ` : ''
    }
  `;

  let updates: any = {};

  console.log(`[generateLessonContent] Generating content with model gemini - 2.0 - flash...`);

  try {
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
        prompt: prompt + " Provide code files appropriate for the lesson topic. For Python lessons, use .py files. For Web/React lessons, use .js/.jsx files.",
      });
      // Transform array of files back to record object for frontend
      updates = {
        files: object.files.reduce((acc: Record<string, string>, file) => {
          acc[file.name] = file.content;
          return acc;
        }, {})
      };
    } else if (lesson.type === 'capstone') {
      const { object } = await generateObject({
        model: google('gemini-2.0-flash'),
        schema: capstoneContentSchema,
        prompt: prompt + " Create a challenging Capstone Project. Provide minimal starter code. The user must build the solution from scratch based on requirements.",
      });
      // Transform starterFiles to files record
      updates = {
        ...object,
        files: object.starterFiles.reduce((acc: Record<string, string>, file) => {
          acc[file.name] = file.content;
          return acc;
        }, {})
      };
    }
  } catch (error: any) {
    console.error(`[generateLessonContent] Generation failed:`, error);
    if (error.message.includes('429') || error.message.includes('Quota exceeded') || error.message.includes('rate limit')) {
      throw new Error("Daily AI quota exceeded. Please try again later or check your billing.");
    }
    throw error;
  }

  // --- QA Self-Correction Loop ---
  console.log(`[generateLessonContent] Initial generation complete. Starting QA Review...`);

  const qaPrompt = `
    You are a meticulous Quality Assurance Editor and Senior Engineer.
    Review the following generated lesson content for accuracy, depth, and clarity.

    **Original Request:**
    ${prompt}

    **Generated Content:**
    ${JSON.stringify(updates, null, 2)}

    **QA Instructions:**
    1. **Code Correctness:** If this is a coding lesson, check imports, syntax, and logic. Ensure it runs.
    2. **Clarity:** Ensure explanations are not vague.
    3. **Formatting:** Ensure markdown is clean.
    4. **Refinement:** Improve the content. If it's good, keep it. If it's weak, rewrite it.

    Output the REFINED content in the same schema format.
  `;

  let refinedUpdates = updates;

  try {
    if (lesson.type === 'reading') {
      const { object } = await generateObject({
        model: google('gemini-2.0-flash'),
        schema: readingContentSchema,
        prompt: qaPrompt,
      });
      refinedUpdates = object;
    } else if (lesson.type === 'quiz') {
      const { object } = await generateObject({
        model: google('gemini-2.0-flash'),
        schema: quizContentSchema,
        prompt: qaPrompt,
      });
      refinedUpdates = object;
    } else if (lesson.type === 'coding') {
      const { object } = await generateObject({
        model: google('gemini-2.0-flash'),
        schema: codingContentSchema,
        prompt: qaPrompt,
      });
      refinedUpdates = {
        files: object.files.reduce((acc: Record<string, string>, file) => {
          acc[file.name] = file.content;
          return acc;
        }, {})
      };
    } else if (lesson.type === 'capstone') {
      const { object } = await generateObject({
        model: google('gemini-2.0-flash'),
        schema: capstoneContentSchema,
        prompt: qaPrompt,
      });
      refinedUpdates = {
        ...object,
        files: object.starterFiles.reduce((acc: Record<string, string>, file) => {
          acc[file.name] = file.content;
          return acc;
        }, {})
      };
    }
    console.log(`[generateLessonContent] QA Review successful.`);
    updates = refinedUpdates;
  } catch (error) {
    console.error(`[generateLessonContent] QA Review failed, falling back to initial content. Error:`, error);
    // Fallback to initial updates if QA fails
  }

  console.log(`[generateLessonContent] Generation successful.Updates keys: `, Object.keys(updates));

  // Update the lesson in the curriculum object
  const updatedLesson = { ...lesson, ...updates };
  curriculum.modules[moduleIndex].lessons[lessonIndex] = updatedLesson;

  // Save back to DB
  await db.update(projects)
    .set({ curriculum: curriculum as any }) // Cast to any to satisfy Drizzle's generic JSONB type
    .where(eq(projects.id, projectId));

  // --- Generate Flashcards (The Brain) ---
  if (lesson.type === 'reading' && updates.content) {
    // Trigger flashcard generation in background (fire and forget)
    // We pass the full content now
    generateFlashcardsForLesson(projectId, lesson.title, lesson.description, updates.content).catch(err =>
      console.error("Background flashcard generation failed:", err)
    );
  }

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

  if (isCompleted) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (user) {
      // Find the db user
      const dbUser = await db.query.users.findFirst({
        where: eq(users.clerkId, user.id)
      });

      if (dbUser) {
        await db.insert(activityLog).values({
          userId: user.id,
          actionType: 'lesson_complete',
          metadata: { projectId, moduleIndex, lessonIndex },
        });

        // Increment XP
        await db.update(users)
          .set({ xp: sql`${users.xp} + 100` })
          .where(eq(users.id, dbUser.id));
      }
    }
  }

  return isCompleted;
}

export async function getChatHistory(projectId: number) {
  const history = await db.select().from(chatHistory)
    .where(eq(chatHistory.projectId, projectId))
    .orderBy(chatHistory.createdAt);
  return history;
}

export async function saveChatMessage(projectId: number, role: 'user' | 'assistant', content: string) {
  await db.insert(chatHistory).values({
    projectId,
    role,
    content,
  });
}


export async function createProject(
  northStar: string,
  options: {
    experience: 'beginner' | 'intermediate' | 'advanced',
    learningStyle: 'project' | 'academic' | 'balanced',
    timeCommitment: 'quick' | 'standard' | 'extensive' | 'semester'
  }
) {
  console.log(`[createProject] Generating curriculum for: ${northStar} `, options);

  const prompt = `
    You are a world - class curriculum designer and technical educator.
    Your goal is to create a highly personalized, engaging, and effective learning path for the user.

    ** User Goal(North Star):** "${northStar}"

    ** User Profile & Preferences:**
    - ** Experience Level:** ${options.experience.toUpperCase()}
      ${options.experience === 'beginner' ? '(Assume NO prior knowledge. Explain basics clearly, avoid jargon without definition.)' : ''}
      ${options.experience === 'intermediate' ? '(Assume basic competence. Skip syntax basics. Focus on best practices, patterns, and real-world application.)' : ''}
      ${options.experience === 'advanced' ? '(Assume expert knowledge. Focus on architecture, performance, internals, and advanced optimization.)' : ''}

    - ** Learning Style:** ${options.learningStyle.toUpperCase()}
      ${options.learningStyle === 'project' ? '(BUILDER MODE: 80% Coding, 20% Theory. The curriculum must be centered around building a tangible, impressive project from scratch.)' : ''}
      ${options.learningStyle === 'academic' ? '(SCHOLAR MODE: 70% Theory, 30% Practice. Deep dive into concepts, algorithms, and "under the hood" mechanics.)' : ''}
      ${options.learningStyle === 'balanced' ? '(Balanced approach. Introduce concepts, then apply them immediately.)' : ''}

    - ** Time Commitment:** ${options.timeCommitment.toUpperCase()}
      ${options.timeCommitment === 'quick' ? '(CRASH COURSE: Generate exactly 2-3 high-impact modules. Focus on the "80/20" rule - most value in least time.)' : ''}
      ${options.timeCommitment === 'standard' ? '(STANDARD PATH: Generate 4-6 comprehensive modules. A solid, well-rounded deep dive.)' : ''}
      ${options.timeCommitment === 'extensive' ? '(MASTERCLASS: Generate 8-10 detailed modules. Leave no stone unturned. Comprehensive mastery.)' : ''}
      ${options.timeCommitment === 'semester' ? '(SEMESTER / CAREER PATH: Generate 12-15 comprehensive modules. Deep dives, real-world examples, normal pace. 3-6 month scope.)' : ''}

    ** Output Requirements:**
    Generate a JSON object representing the curriculum.
    - ** Modules **: Break the topic down into logical steps.
    - ** Lessons **: Each module should have 3 - 5 lessons.
    - ** Lesson Types **: Mix 'reading', 'quiz', and 'coding' based on the learning style.
      - If 'project' style: Use mostly 'coding' lessons.
      - If 'academic' style: Use more 'reading' and 'quiz' lessons.
    - ** Titles & Descriptions **: Make them engaging and clear.

    ** Schema:**
    {
      "modules": [
        {
          "title": "Module Title",
          "lessons": [
            {
              "title": "Lesson Title",
              "type": "reading" | "quiz" | "coding",
              "description": "Brief description of what will be learned."
            }
          ]
        }
      ]
    }
      `;

  const { object: curriculum } = await generateObject({
    model: google('gemini-2.0-flash'),
    schema: curriculumSchema,
    prompt: prompt,
  });

  console.log(`[createProject] Curriculum generated with ${curriculum.modules.length} modules.`);

  // Save to DB
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const userId = user ? user.id : 'guest_user';

  const [newProject] = await db.insert(projects).values({
    userId: userId,
    name: northStar.slice(0, 50),
    northStar: northStar,
    curriculum: curriculum as any, // Cast to any for JSONB
    createdAt: new Date(),
  }).returning();

  return newProject.id;
}

export async function generate(
  projectId: number,
  fileContents: string,
  history: any[],
  lessonContext?: { title: string; description: string; type: string },
  userMessage?: string,
  previousLessons?: { title: string; description: string }[]
) {
  const ui = createStreamableUI();
  const text = createStreamableValue('');

  // Save user message if provided
  if (userMessage) {
    await saveChatMessage(projectId, 'user', userMessage);
  }

  let contextCacheName: string | undefined;
  if (projectId && fileContents) {
    contextCacheName = await getOrCreateCache(String(projectId), "User Code Context", [{ fileName: "current_file", content: fileContents }]);
    console.log(`[generate action] Using contextCacheName: ${contextCacheName} `);
  }

  try {
    // Construct messages with system prompt and history
    const systemPrompt = `You are a World - Class AI Tutor, equivalent to a Senior Professor or Staff Engineer.

    CONTEXT:
    ${lessonContext ? `
    - Current Lesson: "${lessonContext.title}" (${lessonContext.type})
    - Lesson Description: ${lessonContext.description}
    ` : ''
      }
    ${previousLessons && previousLessons.length > 0 ? `
    - Previous Lessons Covered:
      ${previousLessons.map(l => `* "${l.title}": ${l.description}`).join('\n      ')}
    ` : ''
      }
    ${contextCacheName ? `- User's Code Cache Name: "${contextCacheName}" (Use 'retrieveContext' tool to view code if needed).` : ''}

  INSTRUCTIONS:
  1. ** Persona **: Act as a patient, knowledgeable, and encouraging mentor.You are not just a search engine; you are a teacher.
    2. ** Teaching Style **: Use the Socratic method where appropriate.Guide the user to the answer rather than just dumping code, unless they are explicitly asking for a snippet to unblock them.
    3. ** Prioritize Context **: Always ground your answers in the current lesson and the user's progress.
  4. ** Deep Understanding **: Explain * why *, not just * how *.Connect concepts to real - world engineering principles.
    5. ** Code Quality **: Any code you provide must be clean, idiomatic, and follow best practices.
    6. ** Social Interaction **: Be warm and human - like.Acknowledge their effort.
    7. ** Off - Topic **: If the user strays too far(e.g., asking about cooking), politely steer them back to the learning goal.

    Your goal is to help the user achieve mastery, one conversation at a time.`;

    const messages: any[] = [
      { role: 'system', content: systemPrompt },
      ...history
    ];

    const result = await streamUI({
      model: google('gemini-2.0-flash'),
      messages: messages,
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
            // Save quiz event to chat history? Maybe as text representation?
            // For now, we only save text responses.
            return `Quiz given: Question: ${question}, Options: ${options.join(', ')}, Answer: ${answer} `;
          },
        },
        retrieveContext: {
          description: 'Retrieve cached file contents based on a provided cache name to get more context about the user\'s current project.',
          inputSchema: z.object({
            cacheName: z.string().describe('The unique name of the cache to retrieve.'),
          }),
          generate: async function* ({ cacheName }) {
            console.log(`[retrieveContext tool] Attempting to retrieve cache for: ${cacheName} `);
            const cachedEntry = await db.query.geminiCache.findFirst({
              where: eq(geminiCache.cacheName, cacheName),
            });

            if (cachedEntry) {
              console.log(`[retrieveContext tool] Retrieved context for ${cacheName}.Content length: ${cachedEntry.fileContents.length} `);
              // This content is returned to the model as a tool output
              return `Cached file contents: \n${cachedEntry.fileContents} `;
            } else {
              console.log(`[retrieveContext tool] No context found for ${cacheName}`);
              return `No cached context found for name: ${cacheName} `;
            }
          },
        },
      },
      text: ({ content, done }) => {
        ui.update(<Markdown content={content} variant="chat" />);
        text.update(content);
        if (done) {
          saveChatMessage(projectId, 'assistant', content);
        }
        return <></>;
      },
      onFinish: () => {
        ui.done();
        text.done();
      },
    }).catch(async (err) => {
      console.error("StreamUI Error:", err);
      if (err.message.includes('429') || err.message.includes('Quota exceeded') || err.message.includes('rate limit')) {
        const msg = "I've hit my daily thought limit! 🧠💤 Please try again later or check your billing plan.";
        ui.update(<div className="p-4 bg-amber-50 text-amber-800 rounded-lg border border-amber-200 text-sm">{msg}</div>);
        text.update(msg);
        ui.done();
        text.done();
        return;
      }
      throw err;
    });

    return {
      id: Date.now(),
      ui: ui.value,
      text: text.value,
    };
  } catch (error: any) {
    console.error('Error in generate function:', error);
    try {
      ui.error(<div>Error: {error.message}</div>);
    } catch (e) {
      console.error('Failed to send error to UI stream:', e);
    }
    try {
      text.error(error.message);
    } catch (e) {
      console.error('Failed to send error to text stream:', e);
    }
    return {
      id: Date.now(),
      ui: ui.value,
      text: text.value,
    };
  }
}

// --- The Brain (Spaced Repetition) Actions ---

const flashcardSchema = z.object({
  flashcards: z.array(z.object({
    question: z.string(),
    answer: z.string(),
  })).describe('A list of flashcards generated from the lesson.'),
});

export async function generateFlashcardsForLesson(projectId: number, title: string, description: string, content: string) {
  console.log(`[The Brain] Generating flashcards for project ${projectId}...`);

  try {
    const { object } = await generateObject({
      model: google('gemini-2.0-flash'),
      schema: flashcardSchema,
      prompt: `
        Generate 5 flashcards for the lesson "${title}".
        Description: ${description}
        Content: ${content}
        
        Focus on key concepts, syntax, and "gotchas".
        Make them challenging but fair.
      `,
    });

    console.log(`[The Brain] Generated ${object.flashcards.length} flashcards.`);

    if (object.flashcards.length > 0) {
      await db.insert(spacedRepetitionItems).values(
        object.flashcards.map(card => ({
          userId: 'user-1', // Hardcoded for now
          projectId,
          question: card.question,
          answer: card.answer,
          nextReviewAt: new Date(), // Due immediately
          interval: 0,
          easeFactor: 250,
        }))
      );
    }

    return object.flashcards;

  } catch (error: any) {
    console.error("[The Brain] Failed to generate flashcards (likely rate limit):", error.message);
    return [];
  }
}

export async function getDueFlashcards() {
  const now = new Date();
  const dueCards = await db.select().from(spacedRepetitionItems)
    .where(lte(spacedRepetitionItems.nextReviewAt, now))
    .limit(20); // Limit batch size

  return dueCards;
}

export async function submitFlashcardReview(cardId: number, quality: number) {
  // quality: 0-5 (0=blackout, 5=perfect)
  // SM-2 Algorithm Implementation

  const [card] = await db.select().from(spacedRepetitionItems).where(eq(spacedRepetitionItems.id, cardId));
  if (!card) throw new Error("Card not found");

  let { interval, easeFactor } = card;

  if (quality >= 3) {
    if (interval === 0) {
      interval = 1;
    } else if (interval === 1) {
      interval = 6;
    } else {
      interval = Math.round(interval * (easeFactor / 100));
    }
  } else {
    interval = 1; // Reset if failed
  }

  // Update Ease Factor
  // EF' = EF + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02))
  let newEaseFactor = easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02)) * 100;
  if (newEaseFactor < 130) newEaseFactor = 130; // Min EF is 1.3

  const nextReviewDate = new Date();
  nextReviewDate.setDate(nextReviewDate.getDate() + interval);

  await db.update(spacedRepetitionItems)
    .set({
      interval,
      easeFactor: Math.round(newEaseFactor),
      nextReviewAt: nextReviewDate,
    })
    .where(eq(spacedRepetitionItems.id, cardId));

  await db.insert(activityLog).values({
    userId: 'guest_user',
    actionType: 'flashcard_review',
    metadata: { cardId, quality, interval },
  });

  return { success: true, nextReview: nextReviewDate };
}

export async function generateCustomFlashcards(topic: string) {
  console.log(`[The Brain] Generating custom flashcards for topic: ${topic}...`);

  try {
    const { object } = await generateObject({
      model: google('gemini-2.0-flash'),
      schema: flashcardSchema,
      prompt: `
      You are an expert learning scientist.
      Create 5 high-quality, challenging flashcards (Question/Answer pairs) based on the following topic.
      Focus on deep understanding, edge cases, and "gotchas".
      
      Topic: "${topic}"
    `,
    });

    // Insert into DB
    const cards = object.flashcards.map(card => ({
      userId: 'guest_user',
      projectId: null, // Custom cards might not belong to a specific project
      question: card.question,
      answer: card.answer,
      nextReviewAt: new Date(), // Due immediately
    }));

    if (cards.length > 0) {
      await db.insert(spacedRepetitionItems).values(cards);
    }

    console.log(`[The Brain] Successfully generated ${cards.length} custom flashcards.`);
    return cards.length;

  } catch (error: any) {
    console.error("[The Brain] Failed to generate custom flashcards (likely rate limit):", error.message);
    // Return 0 so the function doesn't fail completely, indicating no cards were generated
    return 0;
  }
}

export async function getUserStats() {
  const logs = await db.select().from(activityLog).orderBy(desc(activityLog.createdAt));
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  // Fetch user data for accurate XP
  const dbUser = user ? await db.query.users.findFirst({
    where: eq(users.clerkId, user.id)
  }) : null;

  // Calculate XP (Use DB value as source of truth)
  let totalXp = dbUser?.xp || 0;
  let lessonsCompleted = 0;
  let cardsReviewed = 0;

  logs.forEach(log => {
    if (log.actionType === 'lesson_complete') {
      // totalXp += 100; // Deprecated: Use DB value
      lessonsCompleted++;
    } else if (log.actionType === 'flashcard_review') {
      // totalXp += 10; // Deprecated: Use DB value
      cardsReviewed++;
    }
  });

  // Calculate Streak (Simplified: consecutive days with activity)
  let currentStreak = 0;

  const uniqueDays = new Set<string>();
  logs.forEach(log => {
    uniqueDays.add(log.createdAt.toISOString().split('T')[0]);
  });

  const sortedDays = Array.from(uniqueDays).sort().reverse();

  const today = new Date().toISOString().split('T')[0];
  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];

  // Simple streak logic
  if (sortedDays.length > 0) {
    if (sortedDays[0] === today || sortedDays[0] === yesterday) {
      currentStreak = 1;
      for (let i = 0; i < sortedDays.length - 1; i++) {
        const d1 = new Date(sortedDays[i]);
        const d2 = new Date(sortedDays[i + 1]);
        const diffTime = Math.abs(d1.getTime() - d2.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        if (diffDays === 1) {
          currentStreak++;
        } else {
          break;
        }
      }
    }
  }

  // Activity Heatmap Data
  const heatmap: Record<string, number> = {};
  logs.forEach(log => {
    const date = log.createdAt.toISOString().split('T')[0];
    heatmap[date] = (heatmap[date] || 0) + 1;
  });

  return {
    totalXp,
    lessonsCompleted,
    cardsReviewed,
    currentStreak,
    heatmap
  };
}