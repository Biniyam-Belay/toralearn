
import 'dotenv/config';
import { db } from '@/lib/db';
import { sql } from 'drizzle-orm';

async function setupFullRLS() {
    console.log('Setting up Full RLS...');

    try {
        // Helper to enable RLS
        const enableRLS = async (table: string) => {
            await db.execute(sql.raw(`ALTER TABLE ${table} ENABLE ROW LEVEL SECURITY;`));
            console.log(`RLS enabled on ${table}`);
        };

        // Helper to create policy
        const createPolicy = async (table: string, name: string, command: string, using?: string, withCheck?: string) => {
            await db.execute(sql.raw(`DROP POLICY IF EXISTS "${name}" ON ${table};`));

            let policySql = `CREATE POLICY "${name}" ON ${table} FOR ${command}`;

            if (command !== 'INSERT' && using) {
                policySql += ` USING (${using})`;
            }

            if (command !== 'SELECT' && command !== 'DELETE' && withCheck) {
                policySql += ` WITH CHECK (${withCheck})`;
            } else if (command === 'INSERT' && !withCheck && using) {
                // Fallback: if INSERT and only using provided, use it as check (common mistake fix)
                policySql += ` WITH CHECK (${using})`;
            }

            policySql += ';';

            await db.execute(sql.raw(policySql));
            console.log(`Policy "${name}" created on ${table}`);
        };

        // --- 1. Users ---
        await enableRLS('users');
        // Allow users to read their own profile. 
        // TODO: Allow public profiles? For now, allowing all authenticated users to read basic info might be needed for comments etc.
        // Let's stick to strict: Own profile only for now. If public profiles break, we'll fix.
        // Actually, comments need to show user names. So we need to allow reading users.
        // Let's allow SELECT for all authenticated users.
        await createPolicy('users', 'Users can view all profiles', 'SELECT', 'auth.role() = \'authenticated\'');
        await createPolicy('users', 'Users can update own profile', 'UPDATE', 'auth.uid()::text = clerk_id');
        // Insert is usually handled by service role or specific flows.

        // --- 2. Comments ---
        await enableRLS('comments');
        await createPolicy('comments', 'View comments on visible projects', 'SELECT',
            `EXISTS (
        SELECT 1 FROM projects 
        WHERE projects.id = comments.project_id 
        AND (projects.is_public = true OR projects.user_id = auth.uid()::text)
      )`
        );
        await createPolicy('comments', 'Create comments', 'INSERT', 'auth.uid()::text = user_id', 'auth.uid()::text = user_id');
        await createPolicy('comments', 'Update own comments', 'UPDATE', 'auth.uid()::text = user_id');
        await createPolicy('comments', 'Delete own comments', 'DELETE', 'auth.uid()::text = user_id');

        // --- 3. Interview Preps ---
        await enableRLS('interview_preps');
        await createPolicy('interview_preps', 'Manage own interview preps', 'ALL', 'auth.uid()::text = user_id');

        // --- 4. Activity Log ---
        await enableRLS('activity_log');
        await createPolicy('activity_log', 'View own activity', 'SELECT', 'auth.uid()::text = user_id');
        await createPolicy('activity_log', 'Create activity', 'INSERT', 'auth.uid()::text = user_id', 'auth.uid()::text = user_id');

        // --- 5. Lesson Feedback ---
        await enableRLS('lesson_feedback');
        await createPolicy('lesson_feedback', 'Manage own feedback', 'ALL', 'auth.uid()::text = user_id');

        // --- 6. Project Files ---
        await enableRLS('project_files');
        await createPolicy('project_files', 'View files of visible projects', 'SELECT',
            `EXISTS (
        SELECT 1 FROM projects 
        WHERE projects.id = project_files.project_id 
        AND (projects.is_public = true OR projects.user_id = auth.uid()::text)
      )`
        );
        await createPolicy('project_files', 'Manage files of own projects', 'INSERT',
            `EXISTS (
        SELECT 1 FROM projects 
        WHERE projects.id = project_files.project_id 
        AND projects.user_id = auth.uid()::text
      )`,
            `EXISTS (
        SELECT 1 FROM projects 
        WHERE projects.id = project_files.project_id 
        AND projects.user_id = auth.uid()::text
      )`
        );
        // Update/Delete policies for files
        await createPolicy('project_files', 'Update own project files', 'UPDATE',
            `EXISTS (
        SELECT 1 FROM projects 
        WHERE projects.id = project_files.project_id 
        AND projects.user_id = auth.uid()::text
      )`
        );
        await createPolicy('project_files', 'Delete own project files', 'DELETE',
            `EXISTS (
        SELECT 1 FROM projects 
        WHERE projects.id = project_files.project_id 
        AND projects.user_id = auth.uid()::text
      )`
        );

        // --- 7. Spaced Repetition Items ---
        await enableRLS('spaced_repetition_items');
        await createPolicy('spaced_repetition_items', 'Manage own items', 'ALL', 'auth.uid()::text = user_id');

        // --- 8. Chat History ---
        await enableRLS('chat_history');
        await createPolicy('chat_history', 'Manage own chat history', 'ALL',
            `EXISTS (
        SELECT 1 FROM projects 
        WHERE projects.id = chat_history.project_id 
        AND projects.user_id = auth.uid()::text
      )`
        );

        // --- 9. Curriculum Nodes ---
        await enableRLS('curriculum_nodes');
        await createPolicy('curriculum_nodes', 'View nodes of visible projects', 'SELECT',
            `EXISTS (
        SELECT 1 FROM projects 
        WHERE projects.id = curriculum_nodes.project_id 
        AND (projects.is_public = true OR projects.user_id = auth.uid()::text)
      )`
        );
        await createPolicy('curriculum_nodes', 'Manage nodes of own projects', 'ALL',
            `EXISTS (
        SELECT 1 FROM projects 
        WHERE projects.id = curriculum_nodes.project_id 
        AND projects.user_id = auth.uid()::text
      )`
        );

        // --- 10. Decks ---
        await enableRLS('decks');
        await createPolicy('decks', 'Manage own decks', 'ALL', 'auth.uid()::text = user_id');

        // --- 11. User Challenges ---
        await enableRLS('user_challenges');
        await createPolicy('user_challenges', 'Manage own challenges', 'ALL', 'auth.uid()::text = user_id');

        // --- 12. Reports ---
        await enableRLS('reports');
        await createPolicy('reports', 'Create reports', 'INSERT', 'auth.uid()::text = reporter_id', 'auth.uid()::text = reporter_id');
        // Select reports: Admin only (TODO: Add admin check policy if needed, or rely on service role)

        // --- 13. Gemini Cache ---
        await enableRLS('gemini_cache');
        await createPolicy('gemini_cache', 'View cache of visible projects', 'SELECT',
            `EXISTS (
                SELECT 1 FROM projects 
                WHERE projects.id = gemini_cache.project_id 
                AND (projects.is_public = true OR projects.user_id = auth.uid()::text)
            )`
        );
        await createPolicy('gemini_cache', 'Manage cache of own projects', 'ALL',
            `EXISTS (
                SELECT 1 FROM projects 
                WHERE projects.id = gemini_cache.project_id 
                AND projects.user_id = auth.uid()::text
            )`
        );

        // --- 14. Interview Platform Content (Read Only for Users) ---
        const contentTables = ['interview_tracks', 'interview_modules', 'interview_challenges', 'interview_quiz_questions'];
        for (const table of contentTables) {
            await enableRLS(table);
            await createPolicy(table, 'Public view', 'SELECT', 'true');
            // Insert/Update/Delete: Admin only (TODO)
        }

        console.log('Full RLS setup complete!');
        process.exit(0);

    } catch (error) {
        console.error('Error setting up Full RLS:', error);
        process.exit(1);
    }
}

setupFullRLS();
