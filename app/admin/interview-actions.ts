'use server';

import { db } from '@/lib/db';
import { interviewTracks, interviewModules, interviewChallenges, interviewQuizQuestions } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';

// --- Tracks ---

export async function createTrack(data: { id: string; title: string; description: string; icon: string; order: number }) {
    await db.insert(interviewTracks).values(data);
    revalidatePath('/admin/interview');
    revalidatePath('/interview');
}

export async function updateTrack(id: string, data: { title: string; description: string; icon: string; order: number } | FormData) {
    let updateData: any = data;
    if (data instanceof FormData) {
        updateData = {
            title: data.get('title') as string,
            description: data.get('description') as string,
            icon: data.get('icon') as string,
            order: parseInt(data.get('order') as string || '0'),
        };
    }

    await db.update(interviewTracks).set(updateData).where(eq(interviewTracks.id, id));
    revalidatePath('/admin/interview');
    revalidatePath('/interview');
}

export async function deleteTrack(id: string) {
    // Note: This will fail if there are related modules/challenges due to FK constraints.
    // Ideally we'd cascade delete or warn the user. For now, let's assume manual cleanup or cascade is handled by DB (it's not in schema yet).
    // Let's manually delete children for safety in this simple implementation
    const modules = await db.query.interviewModules.findMany({ where: eq(interviewModules.trackId, id) });
    for (const mod of modules) {
        await deleteModule(mod.id);
    }
    await db.delete(interviewTracks).where(eq(interviewTracks.id, id));
    revalidatePath('/admin/interview');
    revalidatePath('/interview');
}

// --- Modules ---

export async function createModule(data: { trackId: string; title: string; description: string; order: number }) {
    await db.insert(interviewModules).values(data);
    revalidatePath(`/admin/interview/${data.trackId}`);
    revalidatePath(`/interview/${data.trackId}`);
}

export async function updateModule(id: number, data: { title: string; description: string; order: number } | FormData) {
    const [mod] = await db.select().from(interviewModules).where(eq(interviewModules.id, id));
    if (mod) {
        let updateData: any = data;
        if (data instanceof FormData) {
            updateData = {
                title: data.get('title') as string,
                description: data.get('description') as string,
                order: parseInt(data.get('order') as string || '0'),
            };
        }

        await db.update(interviewModules).set(updateData).where(eq(interviewModules.id, id));
        revalidatePath(`/admin/interview/${mod.trackId}`);
        revalidatePath(`/interview/${mod.trackId}`);
    }
}

export async function deleteModule(id: number) {
    const [mod] = await db.select().from(interviewModules).where(eq(interviewModules.id, id));
    if (mod) {
        // Delete challenges first
        const challenges = await db.query.interviewChallenges.findMany({ where: eq(interviewChallenges.moduleId, id) });
        for (const chal of challenges) {
            await deleteChallenge(chal.id);
        }
        await db.delete(interviewModules).where(eq(interviewModules.id, id));
        revalidatePath(`/admin/interview/${mod.trackId}`);
        revalidatePath(`/interview/${mod.trackId}`);
    }
}

// --- Challenges ---

export async function createChallenge(data: {
    moduleId: number;
    title: string;
    description: string;
    difficulty: 'Easy' | 'Medium' | 'Hard';
    timeLimit: number;
    type: 'react' | 'javascript' | 'quiz' | 'behavioral';
    xp: number;
    tags: string[];
    hints: string[];
    order: number;
}) {
    const id = data.title.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Date.now();
    const [challenge] = await db.insert(interviewChallenges).values({
        id,
        ...data
    }).returning();

    // Find module to revalidate track page
    const [mod] = await db.select().from(interviewModules).where(eq(interviewModules.id, data.moduleId));
    if (mod) {
        revalidatePath(`/admin/interview/${mod.trackId}`);
        revalidatePath(`/interview/${mod.trackId}`);
    }
    return [challenge];
}

export async function updateChallenge(id: string, data: any | FormData) {
    let updateData: any = data;
    if (data instanceof FormData) {
        // This is tricky because challenges have many fields and some might be optional or specific to types
        // For now, let's extract common fields. 
        // Ideally, we should use a proper schema validation here (like Zod)
        updateData = {};
        const title = data.get('title');
        if (title) updateData.title = title as string;

        const description = data.get('description');
        if (description) updateData.description = description as string;

        const difficulty = data.get('difficulty');
        if (difficulty) updateData.difficulty = difficulty as string;

        const type = data.get('type');
        if (type) updateData.type = type as string;

        const timeLimit = data.get('timeLimit');
        if (timeLimit) updateData.timeLimit = parseInt(timeLimit as string);

        const xp = data.get('xp');
        if (xp) updateData.xp = parseInt(xp as string);

        const tags = data.get('tags');
        if (tags) {
            try {
                updateData.tags = JSON.parse(tags as string);
            } catch (e) {
                // If not JSON, maybe comma separated?
                updateData.tags = (tags as string).split(',').map(t => t.trim()).filter(Boolean);
            }
        }

        const hints = data.get('hints');
        if (hints) {
            try {
                updateData.hints = JSON.parse(hints as string);
            } catch (e) {
                // Fallback: split by newline
                updateData.hints = (hints as string).split('\n').map(h => h.trim()).filter(Boolean);
            }
        }

        const order = data.get('order');
        if (order) updateData.order = parseInt(order as string);

        // ... add other fields as needed
    }

    await db.update(interviewChallenges).set(updateData).where(eq(interviewChallenges.id, id));
    const [chal] = await db.select().from(interviewChallenges).where(eq(interviewChallenges.id, id));
    if (chal) {
        const [mod] = await db.select().from(interviewModules).where(eq(interviewModules.id, chal.moduleId));
        if (mod) {
            revalidatePath(`/admin/interview/${mod.trackId}`);
            revalidatePath(`/interview/${mod.trackId}`);
        }
    }
}

export async function deleteChallenge(id: string) {
    const [chal] = await db.select().from(interviewChallenges).where(eq(interviewChallenges.id, id));
    if (chal) {
        // Delete quiz questions first
        await db.delete(interviewQuizQuestions).where(eq(interviewQuizQuestions.challengeId, id));

        await db.delete(interviewChallenges).where(eq(interviewChallenges.id, id));
        const [mod] = await db.select().from(interviewModules).where(eq(interviewModules.id, chal.moduleId));
        if (mod) {
            revalidatePath(`/admin/interview/${mod.trackId}`);
            revalidatePath(`/interview/${mod.trackId}`);
        }
    }
}

// --- Quiz Questions ---

export async function createQuizQuestion(data: any) {
    await db.insert(interviewQuizQuestions).values(data);
    revalidatePath(`/admin/interview/challenge/${data.challengeId}`);
}

export async function updateQuizQuestion(id: number, data: any) {
    await db.update(interviewQuizQuestions).set(data).where(eq(interviewQuizQuestions.id, id));
    const [q] = await db.select().from(interviewQuizQuestions).where(eq(interviewQuizQuestions.id, id));
    if (q) {
        revalidatePath(`/admin/interview/challenge/${q.challengeId}`);
    }
}

export async function deleteQuizQuestion(id: number) {
    const [q] = await db.select().from(interviewQuizQuestions).where(eq(interviewQuizQuestions.id, id));
    if (q) {
        await db.delete(interviewQuizQuestions).where(eq(interviewQuizQuestions.id, id));
        revalidatePath(`/admin/interview/challenge/${q.challengeId}`);
    }
}
