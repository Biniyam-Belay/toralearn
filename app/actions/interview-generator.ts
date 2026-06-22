'use server';

import { streamUI, createStreamableUI, createStreamableValue } from '@ai-sdk/rsc';
import { aiModel as google } from '@/lib/ai-provider';
import { generateObject } from 'ai';
import { z } from 'zod';
import { db } from '@/lib/db';
import { interviewPreps, users } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { createClient } from '@/lib/supabase/server';

const interviewSchema = z.object({
  modules: z.array(z.object({
    title: z.string(),
    items: z.array(z.object({
      id: z.string(),
      title: z.string(),
      type: z.enum(['quiz', 'coding', 'behavioral']),
      description: z.string().describe('Brief goal of this item.'),
      // For Quiz
      quizQuestions: z.array(z.object({
        id: z.string(),
        question: z.string(),
        options: z.array(z.string()),
        answer: z.string(),
        explanation: z.string(),
      })).optional(),
      // For Coding
      starterCode: z.string().optional(),
      // For Behavioral
      behavioralPrompt: z.string().optional(),
    })),
  })),
});

export async function generateInterviewPlan(targetRole: string, experienceLevel: string) {
  console.log(`[InterviewGen] Generating plan for ${targetRole} (${experienceLevel})`);

  const prompt = `
    You are a Hiring Manager at a Top Tech Company (FAANG level).
    Create a comprehensive Interview Preparation Plan for a candidate applying for:
    **Role:** ${targetRole}
    **Level:** ${experienceLevel}

    **Requirements:**
    1. **Structure:** Create 4-6 distinct modules (phases).
       - Phase 1: Core Foundations (Quiz/Theory)
       - Phase 2: Algorithms & Data Structures (Coding)
       - Phase 3: System Design / Framework Mastery (Quiz or Coding)
       - Phase 4: Behavioral & Leadership (Behavioral)
    
    2. **Content:**
       - **Quizzes:** 3-5 tough questions per quiz. Focus on "gotchas" and deep internals.
       - **Coding:** 
         - Provide a **realistic starter code skeleton** (JSON stringified file map if React, or single file if Python).
         - **CRITICAL:** The 'description' field MUST be a full Markdown document containing:
           - **Objective:** What to build.
           - **Requirements:** Bullet points of features.
           - **Constraints:** Time/Complexity.
           - **Example:** Input/Output or Screenshot description.
       - **Behavioral:** Use the STAR method context. The 'description' should be the scenario prompt.
    
    3. **Tone:** Serious, high-bar, industry-standard.

    Generate the JSON response.
    `;

  try {
    const { object } = await generateObject({
      model: google('gemini-2.0-flash-lite'),
      schema: interviewSchema,
      prompt: prompt,
    });

    // Save to DB
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      throw new Error("Must be logged in to generate interview plans.");
    }

    // Check for admin role
    const dbUser = await db.query.users.findFirst({
      where: eq(users.clerkId, user.id),
      columns: { role: true }
    });

    if (!dbUser || dbUser.role !== 'admin') {
      throw new Error("Unauthorized: Only admins can generate interview plans.");
    }

    const userId = user.id;

    const [newPlan] = await db.insert(interviewPreps).values({
      userId,
      targetRole,
      experienceLevel,
      curriculum: object,
    }).returning();

    return { success: true, planId: newPlan.id };

  } catch (error: any) {
    console.error("Interview Generation Error:", error);
    throw new Error("Failed to generate plan.");
  }
}

export async function getInterviewPlan(planId: number) {
  const [plan] = await db.select().from(interviewPreps).where(eq(interviewPreps.id, planId));
  return plan;
}

export async function getUserPlans() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return [];

  const plans = await db.select().from(interviewPreps).where(eq(interviewPreps.userId, user.id));
  return plans;
}
