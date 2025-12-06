
import 'dotenv/config';
import { db } from '../lib/db';
import { interviewTracks, interviewModules, interviewChallenges } from '../db/schema';
import { eq } from 'drizzle-orm';

// We replicate the action logic here to verify DB operations work.
// We cannot import the actual actions because they use 'next/cache' which fails in this script environment.

async function verifyAdminActions() {
    console.log('🔍 Verifying Admin Actions (DB Logic)...');

    const testTrackId = 'test-track-' + Date.now();

    // 1. Create Track
    console.log('1. Creating Track...');
    await db.insert(interviewTracks).values({
        id: testTrackId,
        title: 'Test Track',
        description: 'Test Description',
        icon: 'Layout',
        order: 100
    });

    const track = await db.query.interviewTracks.findFirst({ where: eq(interviewTracks.id, testTrackId) });
    if (!track) throw new Error('Track creation failed');
    console.log('✅ Track created');

    // 2. Update Track
    console.log('2. Updating Track...');
    await db.update(interviewTracks).set({
        title: 'Updated Track',
        description: 'Updated Description',
        icon: 'Server',
        order: 101
    }).where(eq(interviewTracks.id, testTrackId));

    const updatedTrack = await db.query.interviewTracks.findFirst({ where: eq(interviewTracks.id, testTrackId) });
    if (updatedTrack?.title !== 'Updated Track') throw new Error('Track update failed');
    console.log('✅ Track updated');

    // 3. Create Module
    console.log('3. Creating Module...');
    const [module] = await db.insert(interviewModules).values({
        trackId: testTrackId,
        title: 'Test Module',
        description: 'Test Module Description',
        order: 1
    }).returning();

    if (!module) throw new Error('Module creation failed');
    console.log('✅ Module created');

    // 4. Create Challenge
    console.log('4. Creating Challenge...');
    const chalId = 'test-chal-' + Date.now();
    await db.insert(interviewChallenges).values({
        id: chalId,
        moduleId: module.id,
        title: 'Test Challenge',
        description: 'Test Challenge Description',
        difficulty: 'Easy',
        timeLimit: 10,
        type: 'quiz',
        order: 1
    });

    const challenge = await db.query.interviewChallenges.findFirst({ where: eq(interviewChallenges.id, chalId) });
    if (!challenge) throw new Error('Challenge creation failed');
    console.log('✅ Challenge created');

    // 5. Delete Track (Cascade Logic)
    console.log('5. Deleting Track...');

    // Simulate the cascade logic from our action
    const modules = await db.query.interviewModules.findMany({ where: eq(interviewModules.trackId, testTrackId) });
    for (const mod of modules) {
        const challenges = await db.query.interviewChallenges.findMany({ where: eq(interviewChallenges.moduleId, mod.id) });
        for (const chal of challenges) {
            await db.delete(interviewChallenges).where(eq(interviewChallenges.id, chal.id));
        }
        await db.delete(interviewModules).where(eq(interviewModules.id, mod.id));
    }
    await db.delete(interviewTracks).where(eq(interviewTracks.id, testTrackId));

    const deletedTrack = await db.query.interviewTracks.findFirst({ where: eq(interviewTracks.id, testTrackId) });
    const deletedModule = await db.query.interviewModules.findFirst({ where: eq(interviewModules.id, module.id) });
    const deletedChallenge = await db.query.interviewChallenges.findFirst({ where: eq(interviewChallenges.id, chalId) });

    if (deletedTrack || deletedModule || deletedChallenge) {
        console.error('Track:', !!deletedTrack, 'Module:', !!deletedModule, 'Challenge:', !!deletedChallenge);
        throw new Error('Cascade delete failed');
    }
    console.log('✅ Track deleted (cascade verified)');

    console.log('✅ All Admin Action Tests Passed');
    process.exit(0);
}

verifyAdminActions().catch(console.error);
