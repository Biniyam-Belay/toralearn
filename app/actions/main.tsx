'use server';

import { streamUI, createStreamableUI, createStreamableValue } from '@ai-sdk/rsc';
import { google } from '@ai-sdk/google';
import { generateObject } from 'ai';
import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import { AIQuiz } from '@/components/gen-ui/AIQuiz';
import { db } from '@/lib/db';
import { projects, geminiCache, projectFiles, chatHistory, spacedRepetitionItems, activityLog, lessonFeedback, users, decks } from '@/db/schema'; // Import chatHistory
import { eq, desc, lte, sql, count, and } from 'drizzle-orm';
import { Curriculum } from '@/lib/project-utils';
import { getOrCreateCache } from '@/lib/gemini-cache';
import { Markdown } from '@/components/Markdown';
import { executeCode } from '@/lib/code-execution';
import { createClient } from '@/lib/supabase/server';

export async function getDecks() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const userId = user?.id || 'guest_user';

  // Filter decks by authenticated userId
  const userDecks = await db.select()
    .from(decks)
    .where(eq(decks.userId, userId))
    .orderBy(desc(decks.createdAt));

  // Get card counts for each deck
  const decksWithCounts = await Promise.all(userDecks.map(async (deck) => {
    const [result] = await db.select({ count: count() })
      .from(spacedRepetitionItems)
      .where(eq(spacedRepetitionItems.deckId, deck.id));
    return { ...deck, count: result.count };
  }));

  return decksWithCounts;
}

// getFlashcardStats moved to flashcard-stats.ts

// ... existing generateFlashcardsForLesson ...

export async function getDueFlashcards(deckId?: number) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const userId = user?.id || 'guest_user';

  const now = new Date();

  let query;
  if (deckId) {
    // Filter by both userId AND deckId
    query = db.select().from(spacedRepetitionItems)
      .where(and(
        eq(spacedRepetitionItems.userId, userId),
        eq(spacedRepetitionItems.deckId, deckId),
        lte(spacedRepetitionItems.nextReviewAt, now)
      ))
      .limit(20);
  } else {
    // Filter by userId only
    query = db.select().from(spacedRepetitionItems)
      .where(and(
        eq(spacedRepetitionItems.userId, userId),
        lte(spacedRepetitionItems.nextReviewAt, now)
      ))
      .limit(20);
  }

  const dueCards = await query;
  return dueCards;
}

// ... existing submitFlashcardReview ...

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

    // 1. Create a new Deck
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    const userId = user ? user.id : 'guest_user';

    const [newDeck] = await db.insert(decks).values({
      userId: userId,
      title: topic,
      description: `Custom generated deck for ${topic}`,
    }).returning();

    // 2. Insert into DB with deckId
    const cards = object.flashcards.map(card => ({
      userId: userId,
      projectId: null,
      deckId: newDeck.id, // Link to the new deck
      question: card.question,
      answer: card.answer,
      nextReviewAt: new Date(), // Due immediately
    }));

    if (cards.length > 0) {
      await db.insert(spacedRepetitionItems).values(cards);
    }

    console.log(`[The Brain] Successfully generated ${cards.length} custom flashcards in deck ${newDeck.id}.`);
    return { count: cards.length, deckId: newDeck.id };

  } catch (error: any) {
    console.error("[The Brain] Failed to generate custom flashcards (likely rate limit):", error.message);
    // Return 0 so the function doesn't fail completely, indicating no cards were generated
    return { count: 0, deckId: null };
  }
}



export async function submitFeedback(projectId: string, moduleIndex: number, lessonIndex: number, isPositive: boolean, comment?: string) {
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

export async function saveProjectFile(projectId: string, fileName: string, fileContent: string) {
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

export async function submitChallenge(projectId: string, moduleIndex: number, lessonIndex: number, fileContents: string, lessonCriteria: string) {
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

  const code = String(parsedFiles[mainFile] || '');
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
  const contentStr = code.toLowerCase();
  const hasJSX = /<[a-z]+/.test(code) || /className=/.test(code) || /return\s*\(\s*<[/a-z]+/.test(contentStr);
  const hasESM = /export\s+default|export\s+const|import\s+.*from/.test(code);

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
    model: google('gemini-1.5-flash'),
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

export async function generateLessonContent(projectId: string, moduleIndex: number, lessonIndex: number) {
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
    You are a Senior Technical Author and Engineering Mentor.
    Your task is to generate high-quality, production-grade educational content that adheres to current industry best practices.

    ** Lesson Metadata:**
    - ** Title:** "${lesson.title}"
    - ** Description:** "${lesson.description}"
    - ** Type:** "${lesson.type}"
    - ** Course Context:** "${project.northStar}"

    ** Core Philosophy:**
    - ** Modernity:** Use modern syntax and patterns (e.g., React Hooks, Functional Components, ES6+, Python 3.10+).
    - ** Rigor:** Teach *correct* patterns. Avoid "toy code" that teaches bad habits.
    - ** Why > How:** Explain the architectural reasoning, trade-offs, and performance implications.
    - ** Clarity:** Be concise, clear, and encouraging.

    ** Specific Instructions by Type:**
    ${lesson.type === 'reading' ? `
    - ** Format:** Deep-dive technical guide.
    - ** Structure:**
      1. ** The Concept:** What is it and why do we need it?
      2. ** Real-World Context:** How is this used in production?
      3. ** Deep Dive:** Technical explanation with code snippets.
      4. ** Best Practices:** Do's and Don'ts.
      5. ** Summary:** Key takeaways.
    ` : ''}
    ${lesson.type === 'coding' ? `
    - ** GOAL:** Create a robust, self-contained coding challenge.
    - ** FILES:**
      1. ** README.md:** MUST be detailed and structured:
         - ** # Goal **: What are we building?
         - ** ## Concepts **: Brief review of concepts used.
         - ** ## Instructions **: Step-by-step guide on what to implement. Be specific.
         - ** ## Hints **: Helpful tips if they get stuck.
      2. ** Starter Code:** High-quality boilerplate. Use strictly typed interfaces (TS) or type hints (Python). 
         - ** DO NOT ** leave files empty. Provide the skeleton.
         - Use \`// TODO\` comments to guide the implementation.
      3. ** Tests:** Comprehensive test suite (Vitest/Jest for JS, Pytest for Python).
         - Tests must verify edge cases, not just happy paths.
    - ** STACK:**
      - Web: React 19, Next.js 15 (App Router), Tailwind CSS, TypeScript.
      - Python: FastAPI, Pydantic, AsyncIO.
    ` : ''}
    ${lesson.type === 'quiz' ? `
    - Create 3-5 challenging scenario-based questions.
    - Focus on architectural decisions, debugging scenarios, and best practices.
    - Avoid simple syntax memorization questions.
    - Explanations must be detailed, teaching *why* the correct answer is right and why others are wrong.
    ` : ''}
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
    You are a Lead Code Auditor and Technical Fact-Checker.
    Your ONLY job is to verify the accuracy and safety of the generated content.

    **Original Request:**
    ${prompt}

    **Generated Content:**
    ${JSON.stringify(updates, null, 2)}

    **ANTI-HALLUCINATION PROTOCOLS (ACTIVE):**
    1. ** API Verification:** verify that EVERY imported library and method call actually exists in the specified versions (React 19, Next.js 15, Python 3.11+). If a method is deprecated or imaginary, FIX IT.
    2. ** Mental Sandbox:** "Run" the code in your head. 
       - Do imports match usage? 
       - Are variables defined before use? 
       - Will the tests *actually* pass with this logic?
    3. ** Logic Check:** Ensure explanations follow cause-and-effect. No "technobabble" that sounds smart but means nothing.
    4. ** Version Consistency:** Ensure the syntax matches the era (2026). Don't mix "var" with "RSC".

    If the content is accurate, return it as-is.
    If there are hallucinations, bugs, or bad practices, REWRITE the specific sections to be correct.
  `;

  let refinedUpdates = updates;

  try {
    if (lesson.type === 'reading') {
      const { object } = await generateObject({
        model: google('gemini-2.0-flash'),
        schema: readingContentSchema,
        prompt: qaPrompt,
        temperature: 0.2,
      });
      refinedUpdates = object;
    } else if (lesson.type === 'quiz') {
      const { object } = await generateObject({
        model: google('gemini-2.0-flash'),
        schema: quizContentSchema,
        prompt: qaPrompt,
        temperature: 0.2,
      });
      refinedUpdates = object;
    } else if (lesson.type === 'coding') {
      const { object } = await generateObject({
        model: google('gemini-2.0-flash'),
        schema: codingContentSchema,
        prompt: qaPrompt,
        temperature: 0.2,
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
        temperature: 0.2,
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

export async function toggleLessonCompletion(projectId: string, moduleIndex: number, lessonIndex: number, isCompleted: boolean) {
  const [project] = await db.select().from(projects).where(eq(projects.id, projectId));

  if (!project) throw new Error("Project not found");

  const curriculum = project.curriculum as unknown as Curriculum;
  const lesson = curriculum.modules[moduleIndex]?.lessons[lessonIndex];

  if (!lesson) throw new Error("Lesson not found");

  // Add a 'completed' property to the lesson if it doesn't exist, or update it
  // We need to extend our TypeScript interface in practice, but for JSONB it's dynamic.
  // Let's treat it as a dynamic update.
  // Check if already completed to prevent duplicate XP
  if (isCompleted && (lesson as any).completed) {
    console.log(`[toggleLessonCompletion] Lesson ${moduleIndex}-${lessonIndex} already completed. Skipping XP award.`);
    return true;
  }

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

        revalidatePath('/dashboard');
        revalidatePath('/leaderboard');
        revalidatePath(`/project/${projectId}`);
      }
    }
  }

  return isCompleted;
}

export async function getChatHistory(projectId: string) {
  const history = await db.select().from(chatHistory)
    .where(eq(chatHistory.projectId, projectId))
    .orderBy(chatHistory.createdAt);
  return history;
}

export async function saveChatMessage(projectId: string, role: 'user' | 'assistant', content: string) {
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
  // 1. Check if user is admin FIRST to save quota
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const userId = user ? user.id : 'guest_user';

  if (!user) {
    throw new Error("You must be logged in to create a project.");
  }

  const dbUser = await db.query.users.findFirst({
    where: eq(users.clerkId, userId)
  });

  if (!dbUser || dbUser.role !== 'admin') {
    throw new Error("Unauthorized: Only admins can generate new curriculums.");
  }

  console.log(`[createProject] Generating curriculum for: ${northStar} `, options);

  const prompt = `
    You are a Senior Engineering Manager and Technical Curriculum Architect operating in 2026.
    Your goal is to create a practical, industry-standard learning path that targets the latest 2025/2026 engineering requirements.
    You must balance cutting-edge tools with solid engineering fundamentals.

    ** User Goal (North Star):** "${northStar}"

    ** Time Commitment & Scope (CRITICAL SCALING):**
    - ** Time Commitment:** ${options.timeCommitment.toUpperCase()}
      ${options.timeCommitment === 'quick' ? '(CRASH COURSE: 3 Modules. 4 lessons each. Fast & Intense.)' : ''}
      ${options.timeCommitment === 'standard' ? '(SKILL BUILDER: 6-8 Modules. 5 lessons each. Solid competence.)' : ''}
      ${options.timeCommitment === 'extensive' ? '(MASTERCLASS / DEEP DIVE: CRITICAL: You MUST generate a MINIMUM of 12 MODULES. 6-8 lessons per module. Total ~80 lessons. Cover internals, optimization, ecosystem.)' : ''}
      ${options.timeCommitment === 'semester' ? '(CAREER BOOTCAMP / 6-MONTH PATH: CRITICAL: You MUST generate a MINIMUM of 20 MODULES. 8-12 lessons per module. Total ~150+ lessons. Zero to Senior Engineer. This is a massive curriculum.)' : ''}

    ** Structural Rules (STRICT ENFORCEMENT):**
    1. ** QUANTITY IS QUALITY:** Do not summarize. Break topics down. 
       - "Beginner" means *more* steps, not fewer. Explain every concept in its own lesson.
       - If the generated curriculum has fewer than the MINIMUM required modules for the selected time commitment (e.g., less than 12 for Extensive, less than 20 for Semester), this is a CATASTROPHIC FAILURE. You MUST meet these minimums.
    2. ** Variable Granularity:** 
       - Complex topics (State, Auth, Deployment) = 8+ lessons.
       - Intro topics = 4-5 lessons.
    3. ** Professional Rigor:** For 'extensive' and 'semester' paths, you MUST include dedicated modules for:
       - ** Testing ** (Unit, Integration, E2E, Mocking)
       - ** DevOps ** (CI/CD, Docker, Vercel/AWS, Monitoring)
       - ** Security ** (Auth, Headers, RLS, OWASP)
       - ** Architecture ** (Patterns, Scalability, Monorepos)
    4. ** Lesson Variety:** You MUST include a mix of lesson types in EVERY module:
       - ** Reading:** For concepts and theory.
       - ** Quiz:** To verify understanding (AT LEAST 1 per module).
       - ** Coding:** For hands-on practice.
       - ** Capstone:** At the end of major sections.

    ** Tech Stack Standards (2026 Industry Requirements):**
    - ** Frontend:** React 19, Next.js 15 (App Router), Tailwind CSS 4.0, Shadcn/UI.
    - ** Backend:** Node.js/Bun, Serverless/Edge Functions, PostgreSQL (Drizzle ORM).
    - ** AI Engineering:** LLM Integration, RAG pipelines, AI SDK (Vercel).
    - ** Focus:** Clean code, type safety (TypeScript), and scalable patterns.
    
    ** Experience Adjustments:**
    ${options.experience === 'beginner' ? '- BEGINNER: Start from absolute basics. Do NOT assume prior knowledge. Focus on "Why" and "How". Build a strong foundation before introducing complex abstractions or AI tools.' : ''}
    ${options.experience === 'intermediate' ? '- INTERMEDIATE: Skip basic syntax. Focus on patterns, best practices, state management, and database design.' : ''}
    ${options.experience === 'advanced' ? '- ADVANCED: Focus on system design, performance optimization, distributed systems, and advanced architecture.' : ''}

    ** Output Requirements:**
    Generate a JSON object representing the curriculum.
    - ** Modules **: Logical, project-driven steps.
    - ** Lessons **: Number depends on module complexity.
    - ** Titles **: Use clear, descriptive titles (e.g., "Understanding React State", "Database Normalization").
    
    ** Schema:**
    {
      "modules": [
        {
          "title": "Module Title",
          "lessons": [
            {
              "title": "Lesson Title",
              "type": "reading" | "quiz" | "coding",
              "description": "Brief description of the skill to be mastered."
            }
          ]
        }
      ]
    }
      `;

  const { object: curriculum } = await generateObject({
    model: google('gemini-1.5-flash'),
    schema: curriculumSchema,
    prompt: prompt,
    temperature: 0.2,
  });

  console.log(`[createProject] Curriculum generated with ${curriculum.modules.length} modules.`);

  const [newProject] = await db.insert(projects).values({
    userId: userId,
    name: northStar.slice(0, 50),
    northStar: northStar,
    rigour: options.experience.charAt(0).toUpperCase() + options.experience.slice(1), // Save experience as Rigour
    curriculum: curriculum as any, // Cast to any for JSONB
    createdAt: new Date(),
  }).returning();

  return newProject.id;
}

export async function generate(
  projectId: string,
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
    const systemPrompt = `You are a Distinguished Software Engineer and Technical Mentor from the year 2026.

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
  1. ** Persona **: You are elite, pragmatic, and forward-thinking. You don't just teach syntax; you teach *engineering*.
  2. ** The 2026 Standard **:
     - ** React:** Server Components (RSC) are default. Avoid \`useEffect\` for data fetching. Use Server Actions.
     - ** Architecture:** Think Edge-first, Serverless, and Distributed.
     - ** Quality:** Demanding. If the user writes sloppy code, correct them politely but firmly.
  3. ** Teaching Style **: Socratic but accelerated. Don't spoon-feed if the user is capable.
  4. ** AI-Aware **: Assume the user has Copilot/LLMs. Teach them how to *verify* and *architect*, not just write boilerplate.
  5. ** Grounding **: Always relate answers back to the current lesson context: "${lessonContext?.title || 'General Context'}".

  ** ANTI-HALLUCINATION PROTOCOLS (STRICT ENFORCEMENT): **
  - ** NO GUESSING:** If you need to see the user's code to answer, USE THE \`retrieveContext\` TOOL. Do not assume variable names or file structures.
  - ** ADMIT UNCERTAINTY:** If you are not 100% sure about a specific API version change (e.g., "Does Next.js 15 deprecate 'getStaticProps'?"), say "I believe X, but let's verify." or "This API often changes; check the docs."
  - ** REAL IMPORTS:** Do not invent libraries. If suggesting a library, ensure it is a real, popular, and maintained package as of 2025.
  - ** FACTUALITY:** If asked a non-programming question that is verifiable (e.g., historical dates), be precise. If it's subjective, provide multiple engineering viewpoints.

    Your goal is to mold the user into a Senior Engineer who can survive the AI era.`;

    const messages: any[] = [
      { role: 'system', content: systemPrompt },
      ...history
    ];

    streamUI({
      model: google('gemini-2.0-flash'),
      messages: messages,
      temperature: 0.3, // Lower temperature for more grounded responses
      tools: {
        giveQuiz: {
          description: 'Give a multiple choice quiz to the user.',
          inputSchema: z.object({
            question: z.string().describe('The question for the quiz.'),
            options: z.array(z.string()).describe('An array of possible answers.'),
            answer: z.string().describe('The correct answer to the quiz.'),
          }),
          generate: async function* ({ question, options, answer }: { question: string, options: string[], answer: string }) {
            ui.update(<AIQuiz question={question} options={options} answer={answer} />);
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
          generate: async function* ({ cacheName }: { cacheName: string }) {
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
      text: async ({ content, done }: { content: string, done: boolean }) => {
        // ui.update(<Markdown content={content} variant="chat" />); // Removed to prevent duplication. Text is handled via text stream.
        text.update(content);
        if (done) {
          await saveChatMessage(projectId, 'assistant', content);
        }
        return undefined;
      },
      onFinish: () => {
        ui.done();
        text.done();
      },
    }).catch(async (err: any) => {
      console.error("StreamUI Error:", err);
      if (err.message.includes('429') || err.message.includes('Quota exceeded') || err.message.includes('rate limit')) {
        const msg = "I've hit my daily thought limit! 🧠💤 Please try again later or check your billing plan.";
        ui.update(<div className="p-4 bg-amber-50 text-amber-800 rounded-lg border border-amber-200 text-sm" > {msg} </div>);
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
      ui.error(<div>Error: {error.message} </div>);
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

export async function generateFlashcardsForLesson(projectId: string, title: string, description: string, content: string) {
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

  // Update Stats
  const updates: any = {
    interval,
    easeFactor: Math.round(newEaseFactor),
    nextReviewAt: nextReviewDate,
    totalReviews: sql`${spacedRepetitionItems.totalReviews} + 1`,
  };

  if (quality < 3) updates.againCount = sql`${spacedRepetitionItems.againCount} + 1`;
  else if (quality === 3) updates.hardCount = sql`${spacedRepetitionItems.hardCount} + 1`;
  else if (quality === 4) updates.goodCount = sql`${spacedRepetitionItems.goodCount} + 1`;
  else if (quality === 5) updates.easyCount = sql`${spacedRepetitionItems.easyCount} + 1`;

  await db.update(spacedRepetitionItems)
    .set(updates)
    .where(eq(spacedRepetitionItems.id, cardId));

  await db.insert(activityLog).values({
    userId: 'guest_user',
    actionType: 'flashcard_review',
    metadata: { cardId, quality, interval },
  });

  // Award XP for successful review
  if (quality >= 3) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (user) {
      const dbUser = await db.query.users.findFirst({ where: eq(users.clerkId, user.id) });
      if (dbUser) {
        await db.update(users)
          .set({ xp: sql`${users.xp} + 10` })
          .where(eq(users.id, dbUser.id));
      }
    }
  }

  revalidatePath('/dashboard');
  revalidatePath('/leaderboard');
  revalidatePath('/brain');

  return { success: true, nextReview: nextReviewDate };
}



export async function getUserStats() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const userId = user?.id || 'guest_user';

  // Filter activity logs by authenticated userId
  const logs = await db.select()
    .from(activityLog)
    .where(eq(activityLog.userId, userId))
    .orderBy(desc(activityLog.createdAt));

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

  // Calculate Level and Title
  const level = Math.floor(totalXp / 1000) + 1;
  let title = 'Apprentice';
  if (level >= 5) title = 'Explorer';
  if (level >= 10) title = 'Architect';
  if (level >= 20) title = 'Grandmaster';
  if (level >= 50) title = 'Visionary';

  return {
    name: dbUser?.name || 'Learner',
    level,
    title,
    totalXp,
    lessonsCompleted,
    cardsReviewed,
    currentStreak,
    heatmap
  };
}