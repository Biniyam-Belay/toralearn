import { getLeaderboard } from '@/app/actions/gamification';
import { Leaderboard } from '@/components/gamification/leaderboard';

export const dynamic = 'force-dynamic';

export default async function LeaderboardPage() {
    const users = await getLeaderboard();

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 py-12 px-4">
            <Leaderboard users={users} />
        </div>
    );
}
