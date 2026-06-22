import React from 'react';
import { ArrowLeft, CheckCircle2, Clock, Trophy } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { createClient } from '@/lib/supabase/server';
import { db } from '@/lib/db';
import { userChallenges } from '@/db/schema';
import { eq } from 'drizzle-orm';
import Navbar from '../Navbar';
import Footer from '../Footer';
import { Module as InterviewModule } from '@/lib/interview-data';

interface InterviewPlanDisplayProps {
    plan: {
        id: string | number;
        targetRole: string;
        experienceLevel: string;
        createdAt: Date;
        curriculum: {
            modules: InterviewModule[];
        };
    };
    trackId?: string;
}

export default async function InterviewPlanDisplay({ plan, trackId }: InterviewPlanDisplayProps) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    
    let completedIds = new Set<string>();
    
    if (user) {
        const completed = await db.select().from(userChallenges).where(eq(userChallenges.userId, user.id));
        completed.forEach(c => completedIds.add(c.challengeId));
    }

    const curriculum = plan.curriculum as any;
    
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
        <div className="min-h-screen bg-[var(--background)] text-[#111] font-sans selection:bg-[#CCFF00]/40 selection:text-[#111] flex flex-col">
            <Navbar />

            <main className="flex-1 pt-32 pb-20 px-6 sm:px-8 max-w-7xl mx-auto w-full">
                
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
                    {/* Sidebar (Sticky) */}
                    <aside className="lg:col-span-4 lg:sticky lg:top-32 space-y-8">
                        <div>
                            <Link href="/interview" className="inline-flex items-center gap-2 text-[12px] font-bold text-[#111]/40 hover:text-[#111] mb-8 transition-colors uppercase tracking-widest">
                                <ArrowLeft size={14} />
                                Back to Hub
                            </Link>
                            
                            <div className="flex items-center gap-3 mb-4">
                                <div className="px-3 py-1 bg-white border border-black/[0.06] shadow-sm text-[#111] text-[10px] font-bold uppercase tracking-widest rounded-full">
                                    {plan.experienceLevel} Path
                                </div>
                            </div>
                            
                            <h1 className="text-4xl md:text-5xl font-bold text-[#111] mb-4 leading-[1.05] tracking-tight">
                                {plan.targetRole}
                            </h1>
                            <p className="text-[#111]/60 text-[15px] font-medium leading-relaxed">
                                Your personalized roadmap to crush the interview.
                            </p>
                        </div>

                        {/* Progress Cards */}
                        <div className="grid grid-cols-2 lg:grid-cols-1 gap-4">
                            <div className="bg-white border border-black/[0.04] shadow-sm rounded-[1.5rem] p-6">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 rounded-full bg-[#111] flex items-center justify-center text-[#CCFF00]">
                                        <Trophy size={20} />
                                    </div>
                                    <div>
                                        <div className="text-2xl font-bold text-[#111] tracking-tight">{completedItems} / {totalItems}</div>
                                        <div className="text-[10px] text-[#111]/40 uppercase tracking-widest font-bold">Completed</div>
                                    </div>
                                </div>
                                {/* Progress Bar */}
                                <div className="mt-6 h-1.5 w-full bg-black/[0.04] rounded-full overflow-hidden">
                                    <div 
                                        className="h-full bg-[#111] transition-all duration-500 rounded-full" 
                                        style={{ width: `${(completedItems / totalItems) * 100}%` }} 
                                    />
                                </div>
                            </div>

                            <div className="bg-white border border-black/[0.04] shadow-sm rounded-[1.5rem] p-6">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 rounded-full bg-black/[0.03] border border-black/[0.04] flex items-center justify-center text-[#111]/70">
                                        <Clock size={20} />
                                    </div>
                                    <div>
                                        <div className="text-2xl font-bold text-[#111] tracking-tight">~4 Weeks</div>
                                        <div className="text-[10px] text-[#111]/40 uppercase tracking-widest font-bold">Est. Time</div>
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
                                <div className="absolute left-0 top-0 bottom-0 w-0.5 bg-black/[0.04] md:left-[19px]" />

                                <div className="flex items-start gap-8">
                                    {/* Timeline Node */}
                                    <div className="flex-col items-center mt-1 hidden md:flex relative z-10">
                                        <div className="w-10 h-10 rounded-full bg-white border border-black/[0.06] flex items-center justify-center text-[#111] text-[13px] font-bold shadow-sm">
                                            {moduleIndex + 1}
                                        </div>
                                    </div>

                                    <div className="flex-1 min-w-0">
                                        <h3 className="text-2xl font-bold text-[#111] mb-8 flex items-center gap-3 tracking-tight">
                                            <span className="md:hidden text-[#111]/40 font-mono text-[16px]">0{moduleIndex + 1}.</span>
                                            {module.title}
                                        </h3>

                                        <div className="grid gap-4">
                                            {module.items.map((item: any, itemIndex: number) => {
                                                const isCompleted = completedIds.has(item.id);
                                                const linkPath = trackId 
                                                    ? `/interview/${trackId}/challenge/${item.id}` 
                                                    : `/interview/plan/${plan.id}/item/${moduleIndex}-${itemIndex}`;

                                                return (
                                                <div 
                                                    key={item.id}
                                                    className={`group relative bg-white border rounded-[1rem] p-6 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-black/5 ${
                                                        isCompleted ? 'border-[#111]/20 bg-black/[0.01]' : 'border-black/[0.06] hover:border-black/[0.15]'
                                                    }`}
                                                >
                                                    <div className="flex items-start justify-between gap-4 mb-4">
                                                        <div className="flex-1">
                                                            <div className="flex items-center gap-3 mb-3">
                                                                <div className={`
                                                                    px-2.5 py-1 rounded-[4px] text-[10px] font-bold uppercase tracking-widest border
                                                                    ${item.type === 'quiz' ? 'bg-purple-50 text-purple-600 border-purple-100' : 
                                                                    item.type === 'coding' ? 'bg-blue-50 text-blue-600 border-blue-100' : 
                                                                    'bg-orange-50 text-orange-600 border-orange-100'}
                                                                `}>
                                                                    {item.type}
                                                                </div>
                                                                {isCompleted && <span className="text-[11px] font-bold text-[#111] uppercase tracking-widest flex items-center gap-1.5"><CheckCircle2 size={14} className="text-[#CCFF00]"/> Done</span>}
                                                            </div>
                                                            <h4 className={`text-lg font-bold tracking-tight transition-colors ${isCompleted ? 'text-[#111]/60' : 'text-[#111] group-hover:text-[#111]/80'}`}>
                                                                {item.title}
                                                            </h4>
                                                        </div>
                                                    </div>

                                                    <p className="text-[14px] font-medium text-[#111]/60 mb-6 line-clamp-2 leading-relaxed">
                                                        {item.description}
                                                    </p>

                                                    <Link href={linkPath}>
                                                        <Button 
                                                            variant="secondary" 
                                                            className={`w-full rounded-full border font-bold text-[13px] tracking-wide h-12 transition-all ${
                                                                isCompleted 
                                                                    ? 'bg-white border-[#111]/10 text-[#111] hover:bg-black/[0.02]' 
                                                                    : 'bg-[#111] text-white hover:bg-black hover:scale-[1.02] active:scale-95 shadow-xl shadow-black/10'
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
