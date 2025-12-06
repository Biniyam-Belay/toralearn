
import { db } from '@/lib/db';
import { users } from '@/db/schema';

async function listUsers() {
    const allUsers = await db.select().from(users);
    console.log('Users found:', allUsers.length);
    allUsers.forEach(u => {
        console.log(`- ID: ${u.id}, Email: ${u.email}, Name: ${u.name}, ClerkID: ${u.clerkId}`);
    });
    process.exit(0);
}

listUsers().catch(console.error);
