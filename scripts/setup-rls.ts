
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

        console.log('RLS setup complete!');
        process.exit(0);

    } catch (error) {
        console.error('Error setting up RLS:', error);
        process.exit(1);
    }
}

setupRLS();
