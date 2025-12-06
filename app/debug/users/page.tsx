import { db } from '@/lib/db';
import { users, projects } from '@/db/schema';
import { desc, eq } from 'drizzle-orm';

export const dynamic = 'force-dynamic';

export default async function DebugUsersPage() {
    const allUsers = await db.select().from(users).orderBy(desc(users.xp));
    // const project26 = await db.query.projects.findFirst({
    //     where: eq(projects.id, 26)
    // });

    return (
        <div className="p-8">
            <h1 className="text-2xl font-bold mb-4">Debug Users</h1>
            <table className="w-full border-collapse border border-slate-400">
                <thead>
                    <tr className="bg-slate-100">
                        <th className="border p-2">ID</th>
                        <th className="border p-2">Clerk ID (Supabase)</th>
                        <th className="border p-2">Email</th>
                        <th className="border p-2">Name</th>
                        <th className="border p-2">XP</th>
                        <th className="border p-2">Created At</th>
                    </tr>
                </thead>
                <tbody>
                    {allUsers.map(u => (
                        <tr key={u.id}>
                            <td className="border p-2">{u.id}</td>
                            <td className="border p-2 font-mono text-xs">{u.clerkId}</td>
                            <td className="border p-2">{u.email}</td>
                            <td className="border p-2">{u.name}</td>
                            <td className="border p-2 font-bold">{u.xp}</td>
                            <td className="border p-2 text-xs">{u.createdAt?.toISOString()}</td>
                        </tr>
                    ))}
                </tbody>
            </table>

            {/* <h2 className="text-xl font-bold mt-8 mb-4">Project 26 Debug</h2>
            {project26 ? (
                <div className="border p-4 rounded bg-slate-50">
                    <p><strong>ID:</strong> {project26.id}</p>
                    <p><strong>Name:</strong> {project26.name}</p>
                    <p><strong>Owner ID (userId):</strong> {project26.userId}</p>
                    <p><strong>Cloned From:</strong> {project26.clonedFromId}</p>
                </div>
            ) : (
                <p>Project 26 not found.</p>
            )} */}
        </div>
    );
}
