
import { db } from '@/lib/db';
import { sql } from 'drizzle-orm';
import 'dotenv/config';

async function reset() {
    console.log('Dropping tables...');
    await db.execute(sql`DROP TABLE IF EXISTS projects CASCADE;`);
    await db.execute(sql`DROP TABLE IF EXISTS comments CASCADE;`);
    await db.execute(sql`DROP TABLE IF EXISTS curriculum_nodes CASCADE;`);
    await db.execute(sql`DROP TABLE IF EXISTS chat_history CASCADE;`);
    await db.execute(sql`DROP TABLE IF EXISTS gemini_cache CASCADE;`);
    await db.execute(sql`DROP TABLE IF EXISTS project_files CASCADE;`);
    await db.execute(sql`DROP TABLE IF EXISTS spaced_repetition_items CASCADE;`);
    await db.execute(sql`DROP TABLE IF EXISTS lesson_feedback CASCADE;`);
    await db.execute(sql`DROP TABLE IF EXISTS activity_log CASCADE;`);
    await db.execute(sql`DROP TABLE IF EXISTS decks CASCADE;`);
    await db.execute(sql`DROP TABLE IF EXISTS user_challenges CASCADE;`);
    await db.execute(sql`DROP TABLE IF EXISTS interview_preps CASCADE;`);
    await db.execute(sql`DROP TABLE IF EXISTS interview_quiz_questions CASCADE;`);
    await db.execute(sql`DROP TABLE IF EXISTS interview_challenges CASCADE;`);
    await db.execute(sql`DROP TABLE IF EXISTS interview_modules CASCADE;`);
    await db.execute(sql`DROP TABLE IF EXISTS interview_tracks CASCADE;`);
    await db.execute(sql`DROP TABLE IF EXISTS reports CASCADE;`);
    await db.execute(sql`DROP TABLE IF EXISTS users CASCADE;`);
    console.log('Tables dropped.');
    process.exit(0);
}

reset().catch(console.error);
