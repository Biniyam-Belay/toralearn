import { db } from '@/lib/db';
import { users, projects } from '@/db/schema';
import { eq } from 'drizzle-orm';
import * as dotenv from 'dotenv';

dotenv.config();

async function main() {
    console.log('--- DEBUGGING DB STATE ---');

    // 1. Inspect Project 26 (from logs)
    const projectId = '26';
    const project = await db.query.projects.findFirst({
        where: eq(projects.id, projectId),
    });
    console.log(`\nProject ${projectId}:`);
    if (project) {
        console.log(`  Name: ${project.name}`);
        console.log(`  Owner ID (userId): ${project.userId}`);
        console.log(`  Cloned From: ${project.clonedFromId}`);
    } else {
        console.log('  Project not found.');
    }

    // 2. List all users
    console.log('\nAll Users:');
    const allUsers = await db.select().from(users);
    console.table(allUsers.map(u => ({
        id: u.id,
        clerkId: u.clerkId,
        email: u.email,
        name: u.name,
        xp: u.xp
    })));

    // 3. Check for any project with 'guest_user'
    const guestProjects = await db.select().from(projects).where(eq(projects.userId, 'guest_user'));
    console.log(`\nProjects owned by 'guest_user': ${guestProjects.length}`);
}

main().catch(console.error);
