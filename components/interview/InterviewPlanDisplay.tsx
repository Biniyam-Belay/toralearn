import React from 'react';
import { ArrowLeft, CheckCircle2, Circle, Clock, Trophy } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { createClient } from '@/lib/supabase/server';
import { db } from '@/lib/db';
import { userChallenges } from '@/db/schema';
import { eq } from 'drizzle-orm';
import Navbar from '../Navbar';
import Footer from '../Footer';
import { Track as InterviewTrack, Module as InterviewModule } from '@/lib/interview-data';

// This interface combines the properties from InterviewTrack and InterviewPlan,
// as InterviewPlanDisplay will now serve both static tracks and generated plans.
interface InterviewPlanDisplayProps {
    plan: {
        id: string | number; // For static tracks, it's string (track.id), for generated it's number (plan.id)
        targetRole: string; // From plan.targetRole or track.title
        experienceLevel: string; // From plan.experienceLevel or a default for static track
        createdAt: Date; // From plan.createdAt or new Date() for static track
        curriculum: {
            modules: InterviewModule[];
        };
    };
    trackId?: string; // Original trackId, needed for link navigation
}

export default async function InterviewPlanDisplay({ plan, trackId }: InterviewPlanDisplayProps) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    
    let completedIds = new Set<string>();
    
    if (user) {
        const completed = await db.select().from(userChallenges).where(eq(userChallenges.userId, user.id));
        completed.forEach(c => completedIds.add(c.challengeId));
    }

    // Assuming curriculum is stored as JSONB and matches our schema
    const curriculum = plan.curriculum as any;
    
    // Calculate completion stats
    let totalItems = 0;
    let completedItems = 0;
    
    curriculum.modules.forEach((mod: any) => {
        mod.items.forEach((item: any) => {
            totalItems++;
            if (completedIds.has(item.id)) {
                completedItems++;
            }
        });
    });

    return (
        <div className="min-h-screen bg-[#050505] text-white font-sans selection:bg-[#FF4D29] selection:text-white flex flex-col">
            <Navbar />

            <main className="flex-1 pt-32 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
                
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
                    {/* Sidebar (Sticky) */}
                    <aside className="lg:col-span-4 lg:sticky lg:top-32 space-y-8">
                        <div>
                            <Link href="/interview" className="inline-flex items-center gap-2 text-gray-500 hover:text-white mb-6 transition-colors">
                                <ArrowLeft size={16} />
                                Back to Hub
                            </Link>
                            
                            <div className="flex items-center gap-3 mb-4">
                                <div className="px-3 py-1 bg-[#FF4D29]/10 border border-[#FF4D29]/20 text-[#FF4D29] text-xs font-bold uppercase tracking-widest rounded-full">
                                    {plan.experienceLevel} Path
                                </div>
                            </div>
                            
                            <h1 className="text-3xl font-bold text-white mb-2 leading-tight">
                                {plan.targetRole}
                            </h1>
                            <p className="text-gray-400 text-sm leading-relaxed">
                                Your personalized roadmap to crush the interview.
                            </p>
                        </div>

                        {/* Progress Cards */}
                        <div className="grid grid-cols-2 lg:grid-cols-1 gap-4">
                            <div className="bg-[#111] border border-white/10 rounded-xl p-5">
                                <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-500">
                                        <Trophy size={20} />
                                    </div>
                                    <div>
                                        <div className="text-xl font-bold text-white">{completedItems} / {totalItems}</div>
                                        <div className="text-xs text-gray-500 uppercase tracking-wider font-medium">Completed</div>
                                    </div>
                                </div>
                                {/* Progress Bar */}
                                <div className="mt-4 h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                                    <div 
                                        className="h-full bg-emerald-500 transition-all duration-500" 
                                        style={{ width: `${(completedItems / totalItems) * 100}%` }} 
                                    />
                                </div>
                            </div>

                            <div className="bg-[#111] border border-white/10 rounded-xl p-5">
                                <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-500">
                                        <Clock size={20} />
                                    </div>
                                    <div>
                                        <div className="text-xl font-bold text-white">~4 Weeks</div>
                                        <div className="text-xs text-gray-500 uppercase tracking-wider font-medium">Est. Time</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </aside>

                    {/* Main Content (Timeline) */}
                    <div className="lg:col-span-8 space-y-12">
                        {curriculum.modules.map((module: any, moduleIndex: number) => (
                            <div key={moduleIndex} className="relative pl-8 md:pl-0">
                                {/* Timeline Line */}
                                <div className="absolute left-0 top-0 bottom-0 w-px bg-white/5 md:left-[15px]" />

                                <div className="flex items-start gap-6">
                                    {/* Timeline Node */}
                                    <div className="flex-col items-center mt-1 hidden md:flex relative z-10">
                                        <div className="w-8 h-8 rounded-full bg-[#0A0A0A] border border-white/20 flex items-center justify-center text-white text-sm font-bold shadow-[0_0_15px_rgba(0,0,0,1)]">
                                            {moduleIndex + 1}
                                        </div>
                                    </div>

                                    <div className="flex-1 min-w-0">
                                        <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-3">
                                            <span className="md:hidden text-[#FF4D29] font-mono">0{moduleIndex + 1}.</span>
                                            {module.title}
                                        </h3>

                                        <div className="grid gap-4">
                                            {module.items.map((item: any, itemIndex: number) => {
                                                const isCompleted = completedIds.has(item.id);
                                                const linkPath = trackId 
                                                    ? `/interview/${trackId}/challenge/${item.id}` // For static tracks
                                                    : `/interview/plan/${plan.id}/item/${moduleIndex}-${itemIndex}`; // For generated plans

                                                return (
                                                <div 
                                                    key={item.id} // Use item.id as key for stability
                                                    className={`group relative bg-[#111] border rounded-xl p-5 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-black/50 ${
                                                        isCompleted ? 'border-emerald-500/20 bg-emerald-500/5' : 'border-white/5 hover:border-white/10'
                                                    }`}
                                                >
                                                    <div className="flex items-start justify-between gap-4 mb-3">
                                                        <div className="flex-1">
                                                            <div className="flex items-center gap-3 mb-2">
                                                                <div className={`
                                                                    px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide border
                                                                    ${item.type === 'quiz' ? 'bg-purple-500/10 text-purple-400 border-purple-500/20' : 
                                                                    item.type === 'coding' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' : 
                                                                    'bg-orange-500/10 text-orange-400 border-orange-500/20'}
                                                                `}>
                                                                    {item.type}
                                                                </div>
                                                                {isCompleted && <span className="text-xs text-emerald-500 font-medium flex items-center gap-1"><CheckCircle2 size={12}/> Done</span>}
                                                            </div>
                                                            <h4 className={`text-base font-semibold transition-colors ${isCompleted ? 'text-emerald-400' : 'text-gray-200 group-hover:text-white'}`}>
                                                                {item.title}
                                                            </h4>
                                                        </div>
                                                    </div>

                                                    <p className="text-sm text-gray-500 mb-6 line-clamp-2 leading-relaxed">
                                                        {item.description}
                                                    </p>

                                                    <Link href={linkPath}>
                                                        <Button 
                                                            variant="secondary" 
                                                            className={`w-full border font-medium h-10 ${
                                                                isCompleted 
                                                                    ? 'bg-[#0A0A0A] border-emerald-500/20 text-emerald-500 hover:bg-emerald-500/10' 
                                                                    : 'bg-white text-black hover:bg-gray-200 border-transparent'
                                                            }`}
                                                        >
                                                            {isCompleted ? 'Review Session' : 'Start Session'}
                                                        </Button>
                                                    </Link>
                                                </div>
                                            )})} 
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
}
