import { db } from '@/lib/db';
import { users } from '@/db/schema';
import * as dotenv from 'dotenv';

dotenv.config();

async function main() {
    console.log('Fetching users...');
    const allUsers = await db.select().from(users);
    console.table(allUsers.map(u => ({
        id: u.id,
        email: u.email,
        clerkId: u.clerkId,
        xp: u.xp,
        name: u.name
    })));
}

main().catch(console.error);
