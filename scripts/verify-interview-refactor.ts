
import 'dotenv/config';
import { db } from '../lib/db';
import { interviewTracks, interviewChallenges } from '../db/schema';
import { eq } from 'drizzle-orm';

async function verify() {
    console.log('🔍 Verifying Interview Refactor...');

    // 1. Verify Landing Page Query
    console.log('\n--- Landing Page Query ---');
    const tracks = await db.query.interviewTracks.findMany({
        orderBy: (tracks, { asc }) => [asc(tracks.order)],
        with: {
            modules: {
                with: {
                    challenges: true
                }
            }
        }
    });
    console.log(`Found ${tracks.length} tracks.`);
    if (tracks.length > 0) {
        console.log(`Track 1: ${tracks[0].title}`);
        console.log(`Modules: ${tracks[0].modules.length}`);
        console.log(`Challenges in Module 1: ${tracks[0].modules[0]?.challenges.length}`);
    }

    // 2. Verify Track Page Query
    console.log('\n--- Track Page Query ---');
    const trackId = 'frontend-master';
    const track = await db.query.interviewTracks.findFirst({
        where: eq(interviewTracks.id, trackId),
        with: {
            modules: {
                orderBy: (modules, { asc }) => [asc(modules.order)],
                with: {
                    challenges: {
                        orderBy: (challenges, { asc }) => [asc(challenges.order)],
                    }
                }
            }
        }
    });

    if (track) {
        console.log(`Found track: ${track.title}`);
        console.log(`Modules: ${track.modules.length}`);
        // Verify mapping
        const adaptedModules = track.modules.map(mod => ({
            ...mod,
            items: mod.challenges
        }));
        console.log(`Adapted Module 1 items: ${adaptedModules[0].items.length}`);
    } else {
        console.error('Track not found!');
    }

    // 3. Verify Action Query
    console.log('\n--- Action Query ---');
    const challengeId = 'algo-flatten';
    const challenge = await db.query.interviewChallenges.findFirst({
        where: eq(interviewChallenges.id, challengeId)
    });

    if (challenge) {
        console.log(`Found challenge: ${challenge.title}`);
        console.log(`Type: ${challenge.type}`);
    } else {
        console.error('Challenge not found!');
    }

    console.log('\n✅ Verification Complete');
    process.exit(0);
}

verify().catch(console.error);
