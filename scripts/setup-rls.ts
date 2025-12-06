
import 'dotenv/config';
import { db } from '@/lib/db';
import { sql } from 'drizzle-orm';

async function setupRLS() {
  console.log('Setting up RLS on projects table...');

  try {
    // 1. Enable RLS
    await db.execute(sql`ALTER TABLE projects ENABLE ROW LEVEL SECURITY;`);
    console.log('RLS enabled on projects.');

    // 2. Drop existing policies to avoid conflicts
    await db.execute(sql`DROP POLICY IF EXISTS "Public or Own Projects" ON projects;`);
    await db.execute(sql`DROP POLICY IF EXISTS "Users can clone projects" ON projects;`);
    await db.execute(sql`DROP POLICY IF EXISTS "Admins can create original projects" ON projects;`);
    await db.execute(sql`DROP POLICY IF EXISTS "Users can update own projects" ON projects;`);
    await db.execute(sql`DROP POLICY IF EXISTS "Users can delete own projects" ON projects;`);
    console.log('Dropped existing policies.');

    // 3. Create Policies

    // SELECT: Public or Own
    await db.execute(sql`
      CREATE POLICY "Public or Own Projects" ON projects
      FOR SELECT
      USING (
        is_public = true
        OR
        auth.uid()::text = user_id
      );
    `);
    console.log('Created SELECT policy.');

    // INSERT: Clone (Anyone)
    await db.execute(sql`
      CREATE POLICY "Users can clone projects" ON projects
      FOR INSERT
      WITH CHECK (
        auth.uid()::text = user_id
        AND
        cloned_from_id IS NOT NULL
      );
    `);
    console.log('Created INSERT (Clone) policy.');

    // INSERT: Create Original (Admin Only)
    // Note: We check the 'users' table for the role.
    await db.execute(sql`
      CREATE POLICY "Admins can create original projects" ON projects
      FOR INSERT
      WITH CHECK (
        auth.uid()::text = user_id
        AND
        cloned_from_id IS NULL
        AND
        EXISTS (
          SELECT 1 FROM users
          WHERE users.clerk_id = auth.uid()::text
          AND users.role = 'admin'
        )
      );
    `);
    console.log('Created INSERT (Admin Create) policy.');

    // UPDATE: Own
    await db.execute(sql`
      CREATE POLICY "Users can update own projects" ON projects
      FOR UPDATE
      USING (auth.uid()::text = user_id);
    `);
    console.log('Created UPDATE policy.');

    // DELETE: Own
    await db.execute(sql`
      CREATE POLICY "Users can delete own projects" ON projects
      FOR DELETE
      USING (auth.uid()::text = user_id);
    `);
    console.log('Created DELETE policy.');

    console.log('Created DELETE policy.');

    // --- Users Table ---
    await db.execute(sql`ALTER TABLE users ENABLE ROW LEVEL SECURITY;`);
    await db.execute(sql`DROP POLICY IF EXISTS "Users can read own profile" ON users;`);
    await db.execute(sql`CREATE POLICY "Users can read own profile" ON users FOR SELECT USING (auth.uid()::text = clerk_id);`);
    await db.execute(sql`DROP POLICY IF EXISTS "Users can update own profile" ON users;`);
    await db.execute(sql`CREATE POLICY "Users can update own profile" ON users FOR UPDATE USING (auth.uid()::text = clerk_id);`);
    await db.execute(sql`DROP POLICY IF EXISTS "Users can insert own profile" ON users;`);
    await db.execute(sql`CREATE POLICY "Users can insert own profile" ON users FOR INSERT WITH CHECK (auth.uid()::text = clerk_id);`);

    // --- Generic "Own Data" Tables ---
    const userOwnedTables = [
      'activity_log', 'decks', 'user_challenges', 'interview_preps', 'spaced_repetition_items', 'lesson_feedback'
    ];

    for (const table of userOwnedTables) {
      await db.execute(sql.raw(`ALTER TABLE ${table} ENABLE ROW LEVEL SECURITY;`));
      await db.execute(sql.raw(`DROP POLICY IF EXISTS "Users can manage own ${table}" ON ${table};`));
      await db.execute(sql.raw(`
                CREATE POLICY "Users can manage own ${table}" ON ${table}
                USING (auth.uid()::text = user_id);
            `));
    }

    // --- Project Related Tables (Inherit access from project) ---
    // Ideally we check project ownership, but for simplicity/performance in RLS we might just check if the user can see the project?
    // Actually, for simplicity in this script, let's just allow users to read/write if they are the owner of the record (if user_id exists) or if they have access to the project.
    // But some tables like 'curriculum_nodes' don't have user_id, only project_id.
    // For now, let's just enable RLS and allow public read for public projects?
    // This is getting complex for a script.
    // Let's stick to the critical ones.

    // Comments: Read if project is visible, Write if user is auth
    await db.execute(sql`ALTER TABLE comments ENABLE ROW LEVEL SECURITY;`);
    await db.execute(sql`DROP POLICY IF EXISTS "Read comments" ON comments;`);
    await db.execute(sql`
            CREATE POLICY "Read comments" ON comments FOR SELECT
            USING (
                EXISTS (
                    SELECT 1 FROM projects
                    WHERE projects.id = comments.project_id
                    AND (projects.is_public = true OR projects.user_id = auth.uid()::text)
                )
            );
        `);
    await db.execute(sql`DROP POLICY IF EXISTS "Write comments" ON comments;`);
    await db.execute(sql`CREATE POLICY "Write comments" ON comments FOR INSERT WITH CHECK (auth.uid()::text = user_id);`);

    // --- Interview Content (Public Read) ---
    const interviewTables = ['interview_tracks', 'interview_modules', 'interview_challenges', 'interview_quiz_questions'];
    for (const table of interviewTables) {
      await db.execute(sql.raw(`ALTER TABLE ${table} ENABLE ROW LEVEL SECURITY;`));
      await db.execute(sql.raw(`DROP POLICY IF EXISTS "Public read ${table}" ON ${table};`));
      await db.execute(sql.raw(`CREATE POLICY "Public read ${table}" ON ${table} FOR SELECT USING (true);`));
    }
    // --- Project Content Tables (Inherit from Project) ---
    const projectContentTables = ['chat_history', 'curriculum_nodes', 'gemini_cache', 'project_files'];

    for (const table of projectContentTables) {
      await db.execute(sql.raw(`ALTER TABLE ${table} ENABLE ROW LEVEL SECURITY;`));

      // READ: If project is public OR user owns project
      await db.execute(sql.raw(`DROP POLICY IF EXISTS "Read ${table}" ON ${table};`));
      await db.execute(sql.raw(`
                CREATE POLICY "Read ${table}" ON ${table} FOR SELECT
                USING (
                    EXISTS (
                        SELECT 1 FROM projects
                        WHERE projects.id = ${table}.project_id
                        AND (projects.is_public = true OR projects.user_id = auth.uid()::text)
                    )
                );
            `));

      // WRITE: Only project owner
      await db.execute(sql.raw(`DROP POLICY IF EXISTS "Write ${table}" ON ${table};`));
      await db.execute(sql.raw(`
                CREATE POLICY "Write ${table}" ON ${table} FOR ALL
                USING (
                    EXISTS (
                        SELECT 1 FROM projects
                        WHERE projects.id = ${table}.project_id
                        AND projects.user_id = auth.uid()::text
                    )
                );
            `));
    }

    // --- Reports Table ---
    await db.execute(sql`ALTER TABLE reports ENABLE ROW LEVEL SECURITY;`);
    await db.execute(sql`DROP POLICY IF EXISTS "Admins read reports" ON reports;`);
    await db.execute(sql`
            CREATE POLICY "Admins read reports" ON reports FOR SELECT
            USING (
                EXISTS (
                    SELECT 1 FROM users
                    WHERE users.clerk_id = auth.uid()::text
                    AND users.role = 'admin'
                )
                OR reporter_id = auth.uid()::text
            );
        `);
    await db.execute(sql`DROP POLICY IF EXISTS "Users create reports" ON reports;`);
    await db.execute(sql`CREATE POLICY "Users create reports" ON reports FOR INSERT WITH CHECK (auth.uid()::text = reporter_id);`);

    console.log('RLS setup complete for all tables!');
    process.exit(0);

  } catch (error) {
    console.error('Error setting up RLS:', error);
    process.exit(1);
  }
}

setupRLS();
