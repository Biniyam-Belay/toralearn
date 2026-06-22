import { getLeaderboard } from '@/app/actions/gamification';
import { Leaderboard } from '@/components/gamification/leaderboard';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { createClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export default async function LeaderboardPage() {
    const users = await getLeaderboard();
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    const currentUserId = user?.id;

    return (
        <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)] flex flex-col font-sans">
            <Navbar user={user} />

            <main className="flex-1 w-full max-w-[1440px] mx-auto px-6 sm:px-8 pt-10 pb-24">
                
                {/* ─── Header ─── */}
                <header className="mb-14 text-center max-w-2xl mx-auto">
                    <p className="text-[10px] font-bold text-[#111]/50 uppercase tracking-[0.2em] mb-4">
                        Leaderboard
                    </p>
                    <h1 className="text-[clamp(2.5rem,5vw,4.5rem)] font-bold tracking-[-0.03em] text-[#111] leading-[1.06] mb-6">
                        Wall of <span className="text-[#111]/30">Fame</span>
                    </h1>
                    <p className="text-[15px] text-[#111]/70 leading-relaxed pb-2">
                        Compete with fellow learners, earn XP by shipping code, and climb the ranks to become a master engineer.
                    </p>
                </header>

                <Leaderboard users={users} currentUserId={currentUserId} />
            </main>
            
            <Footer />
        </div>
    );
}
