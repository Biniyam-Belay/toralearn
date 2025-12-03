import 'dotenv/config';
import { db } from '@/lib/db';
import { users } from '@/db/schema';

async function main() {
    console.log('Checking users...');
    const allUsers = await db.select().from(users);
    console.log(`Found ${allUsers.length} users.`);

    if (allUsers.length === 0) {
        console.log('No users found. Creating dummy user...');
        await db.insert(users).values({
            clerkId: 'user_2pg...',
            email: 'demo@toralearn.com',
            tier: 'free',
            xp: 500,
        });
        console.log('Dummy user created.');
    } else {
        console.log('Users:', allUsers);
    }
}

main().catch(console.error).finally(() => process.exit(0));
