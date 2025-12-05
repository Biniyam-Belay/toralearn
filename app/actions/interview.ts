'use server';

import { db } from '@/lib/db';
import { userChallenges, users } from '@/db/schema';
import { eq, and, sql } from 'drizzle-orm';
import { executeCode } from '@/lib/code-execution';
import { INTERVIEW_TRACKS, Challenge } from '@/lib/interview-data';
import { createClient } from '@/lib/supabase/server';
import { google } from '@ai-sdk/google';
import { generateObject } from 'ai';
import { z } from 'zod';
import { revalidatePath } from 'next/cache';

// Define response schema for AI verification
const challengeResponseSchema = z.object({
    passed: z.boolean().describe('True if the user\'s code passes the challenge criteria, false otherwise.'),
    feedback: z.string().describe('Detailed feedback for the user about their code, including reasons for passing or failing.'),
});

export async function getInterviewStatus(challengeId: string) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) return { status: null };

    const [record] = await db.select()
        .from(userChallenges)
        .where(and(
            eq(userChallenges.userId, user.id),
            eq(userChallenges.challengeId, challengeId)
        ));

    return { status: record ? record.status : null };
}

export async function submitInterviewChallenge(trackId: string, challengeId: string, code: string) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    
    // Find the challenge
    const track = INTERVIEW_TRACKS.find(t => t.id === trackId);
    let challenge;
    if (track) {
        for (const module of track.modules) {
            const found = module.items.find(c => c.id === challengeId);
            if (found) {
                challenge = found;
                break;
            }
        }
    }

    if (!challenge) {
        return { passed: false, feedback: "Challenge not found." };
    }

    let passed = false;
    let feedback = "";

    try {
        if (challenge.type === 'react' || challenge.type === 'javascript') {
            // --- AI Verification for Frontend ---
            // We assume the user ran it in the browser and thinks it works.
            // We verify the CODE string against the requirements.
            
            let formattedCode = code;
            try {
                // Try to parse if it's a JSON object of files
                const fileMap = JSON.parse(code);
                if (typeof fileMap === 'object') {
                     formattedCode = Object.entries(fileMap)
                        .map(([path, content]) => `--- ${path} ---\n${content}`)
                        .join('\n\n');
                }
            } catch (e) {
                // Not JSON, assume single file string
            }

            const prompt = `
                You are a Senior Frontend Interviewer.
                The user has submitted a solution for: "${challenge.title}".
                
                **Description/Requirements:**
                ${challenge.description}

                **User Code (File Structure):**
                ${formattedCode}

                **Instructions:**
                - Verify if the code meets the functional requirements described.
                - Check for correct React/JS syntax and best practices.
                - Check if they split code into logical components/files if appropriate.
                - Ignore minor styling issues unless specified.
                - If it looks correct and functional, mark as PASSED.
                - If there are logical errors or missing features, mark as FAILED and explain why.
            `;

            const { object } = await generateObject({
                model: google('gemini-2.0-flash'),
                schema: challengeResponseSchema,
                prompt: prompt,
            });

            passed = object.passed;
            feedback = object.feedback;

        } else {
            // --- Execution Verification for Backend (Python, etc) ---
            // We execute the code + testCases on Piston.
            
            const testCases = challenge.testCases || "";
            
            if (!testCases) {
                // Fallback if no test cases defined yet: use AI to judge or just fail?
                // Let's try to use AI to judge if no tests are present, but ideally we have tests.
                 const prompt = `
                    You are a Technical Interviewer.
                    The user submitted code for: "${challenge.title}".
                    
                    **Description:**
                    ${challenge.description}
                    
                    **User Code:**
                    ${code}
                    
                    **Instructions:**
                    - Verify logic and correctness.
                    - Mark PASSED if it solves the problem.
                `;
                 const { object } = await generateObject({
                    model: google('gemini-2.0-flash'),
                    schema: challengeResponseSchema,
                    prompt: prompt,
                });
                passed = object.passed;
                feedback = object.feedback;
            } else {
                // Run on Piston
                // executeCode expects (language, code, tests)
                // For Python, it typically appends tests.
                const result = await executeCode(challenge.type, code, testCases);
                
                if (result.exitCode === 0 && !result.stderr) {
                    // Check if stdout implies success (depends on how testCases are written)
                    // Usually test cases should print nothing on success or "Passed".
                    // Let's assume if it runs without error, it passes? 
                    // Or we check for specific "AssertionError" in stderr (which usually gives exitCode 1).
                    passed = true;
                    feedback = "Tests passed successfully!";
                } else {
                    passed = false;
                    feedback = `Execution failed:\n${result.stderr || result.stdout}`;
                }
            }
        }

        // --- Save Progress ---
        if (passed && user) {
            await db.insert(userChallenges)
                .values({
                    userId: user.id,
                    challengeId: challengeId,
                    status: 'completed',
                    code: code,
                })
                .onConflictDoUpdate({
                    target: [userChallenges.userId, userChallenges.challengeId],
                    set: {
                        status: 'completed',
                        code: code,
                        completedAt: new Date(),
                    }
                });
                
             // Award XP if not already completed? (Simplified: just award it)
             // Find DB user
             const dbUser = await db.query.users.findFirst({
                where: eq(users.clerkId, user.id)
             });
             
             if (dbUser) {
                 await db.update(users)
                    .set({ xp: sql`${users.xp} + 50` }) // 50 XP for challenge
                    .where(eq(users.id, dbUser.id));
             }
             
             revalidatePath('/dashboard');
             revalidatePath('/leaderboard');
             revalidatePath('/interview');
        }

        return { passed, feedback };

    } catch (error: any) {
        console.error("Submit Interview Error:", error);
        return { passed: false, feedback: `System Error: ${error.message}` };
    }
}

export async function submitInterviewQuiz(challengeId: string, score: number, totalQuestions: number) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) return { success: false, message: "Unauthorized" };

    const passed = (score / totalQuestions) >= 0.7; // 70% passing score

    if (passed) {
        try {
            // 1. Record Completion
            await db.insert(userChallenges)
                .values({
                    userId: user.id,
                    challengeId: challengeId,
                    status: 'completed',
                    code: `Quiz Score: ${score}/${totalQuestions}`, // Store score in 'code' field for now
                })
                .onConflictDoUpdate({
                    target: [userChallenges.userId, userChallenges.challengeId],
                    set: {
                        status: 'completed',
                        code: `Quiz Score: ${score}/${totalQuestions}`,
                        completedAt: new Date(),
                    }
                });

            // 2. Award XP (30 XP for Quiz)
            const dbUser = await db.query.users.findFirst({
                where: eq(users.clerkId, user.id)
            });

            if (dbUser) {
                await db.update(users)
                    .set({ xp: sql`${users.xp} + 30` })
                    .where(eq(users.id, dbUser.id));
            }

            revalidatePath('/dashboard');
            revalidatePath('/leaderboard');
            revalidatePath('/interview');

            return { success: true, passed: true, xpAwarded: 30 };

        } catch (error: any) {
            console.error("Submit Quiz Error:", error);
            return { success: false, message: error.message };
        }
    } else {
        return { success: true, passed: false, xpAwarded: 0 };
    }
}
