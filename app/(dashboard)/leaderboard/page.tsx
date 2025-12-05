import { getLeaderboard } from '@/app/actions/gamification';
import { Leaderboard } from '@/components/gamification/leaderboard';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { createClient } from '@/lib/supabase/server';
import { Trophy, Users, Zap } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function LeaderboardPage() {
    const users = await getLeaderboard();
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    const currentUserId = user?.id;

    const totalXP = users.reduce((acc, user) => acc + user.xp, 0);
    const totalLearners = users.length;

    // Find user rank (1-based index)
    const userRank = currentUserId
        ? users.findIndex(u => u.clerkId === currentUserId) + 1
        : null;

    return (
        <div className="min-h-screen bg-[#050505] flex flex-col">
            <Navbar />

            <main className="flex-1 pt-32 pb-12 px-4">
                {/* Hero Section */}
                <div className="max-w-4xl mx-auto mb-12 text-center relative">
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[200px] bg-[#FF4D29]/20 blur-[100px] rounded-full pointer-events-none"></div>
                    <h1 className="text-5xl md:text-7xl font-bold text-white mb-6 tracking-tight relative z-10">
                        Wall of <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FF4D29] to-[#FF8066]">Fame</span>
                    </h1>
                    <p className="text-gray-400 text-xl max-w-2xl mx-auto relative z-10">
                        Compete with fellow learners, earn XP, and climb the ranks to become a master.
                    </p>
                </div>

                <Leaderboard users={users} currentUserId={currentUserId} />
            </main>

            <Footer />
        </div>
    );
}
