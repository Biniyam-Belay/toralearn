import 'dotenv/config';
import { db } from '../lib/db';
import { interviewChallenges, interviewQuizQuestions, interviewModules } from '../db/schema';
import { eq } from 'drizzle-orm';

// Define local actions to bypass Next.js server actions / cache
async function createChallenge(data: any) {
    const id = data.title.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Date.now();
    const [challenge] = await db.insert(interviewChallenges).values({
        id,
        ...data
    }).returning();
    return [challenge];
}

async function updateChallenge(id: string, data: any) {
    await db.update(interviewChallenges).set(data).where(eq(interviewChallenges.id, id));
}

async function createQuizQuestion(data: any) {
    await db.insert(interviewQuizQuestions).values(data);
}

async function updateQuizQuestion(id: number, data: any) {
    await db.update(interviewQuizQuestions).set(data).where(eq(interviewQuizQuestions.id, id));
}

async function deleteQuizQuestion(id: number) {
    await db.delete(interviewQuizQuestions).where(eq(interviewQuizQuestions.id, id));
}


async function verifyChallengeEditor() {
    console.log('🔍 Verifying Challenge Editor (DB Logic)...');

    // 1. Create Challenge
    console.log('1. Creating Dummy Challenge...');

    // Fetch a valid module ID
    const module = await db.query.interviewModules.findFirst();
    if (!module) {
        console.error('❌ No modules found to attach challenge to.');
        process.exit(1);
    }

    const [challenge] = await createChallenge({
        moduleId: module.id,
        title: 'Verification Challenge',
        description: 'Testing editor...',
        difficulty: 'Easy',
        timeLimit: 10,
        type: 'javascript',
        order: 999
    });
    console.log('✅ Dummy challenge created');

    const chalId = challenge.id; // Use the ID from the created challenge

    // 2. Update Metadata
    console.log('2. Updating Metadata...');
    await db.update(interviewChallenges).set({
        title: 'Updated Title',
        description: 'Updated Description',
        timeLimit: 20
    }).where(eq(interviewChallenges.id, chalId));

    const updatedChal = await db.query.interviewChallenges.findFirst({ where: eq(interviewChallenges.id, chalId) });
    if (updatedChal?.title !== 'Updated Title') throw new Error('Metadata update failed');
    console.log('✅ Metadata updated');

    // 3. Add Quiz Question
    console.log('3. Adding Quiz Question...');
    const [q] = await db.insert(interviewQuizQuestions).values({
        challengeId: chalId,
        question: 'Test Question',
        options: ['A', 'B'],
        answer: 'A',
        order: 1
    }).returning();

    if (!q) throw new Error('Question creation failed');
    console.log('✅ Quiz question added');

    // 4. Update Quiz Question
    console.log('4. Updating Quiz Question...');
    await db.update(interviewQuizQuestions).set({
        question: 'Updated Question'
    }).where(eq(interviewQuizQuestions.id, q.id));

    const updatedQ = await db.query.interviewQuizQuestions.findFirst({ where: eq(interviewQuizQuestions.id, q.id) });
    if (updatedQ?.question !== 'Updated Question') throw new Error('Question update failed');
    console.log('✅ Quiz question updated');

    // 5. Delete Quiz Question
    console.log('5. Deleting Quiz Question...');
    await db.delete(interviewQuizQuestions).where(eq(interviewQuizQuestions.id, q.id));
    const deletedQ = await db.query.interviewQuizQuestions.findFirst({ where: eq(interviewQuizQuestions.id, q.id) });
    if (deletedQ) throw new Error('Question delete failed');
    console.log('✅ Quiz question deleted');

    // Cleanup
    await db.delete(interviewChallenges).where(eq(interviewChallenges.id, chalId));
    console.log('✅ Cleanup complete');

    console.log('✅ All Challenge Editor Tests Passed');
    process.exit(0);
}

verifyChallengeEditor().catch(console.error);
