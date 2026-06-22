'use client';

import React, { useState } from 'react';
import { generateInterviewPlan } from '@/app/actions/interview-generator';
import { Button } from '@/components/ui/button';
import { Loader2, Briefcase, Zap, TrendingUp } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function GeneratePlanForm() {
    const [role, setRole] = useState('');
    const [level, setLevel] = useState('mid');
    const [isGenerating, setIsGenerating] = useState(false);
    const router = useRouter();

    const handleGenerate = async () => {
        if (!role) return;
        setIsGenerating(true);
        try {
            const res = await generateInterviewPlan(role, level);
            if (res.success) {
                router.push(`/interview/plan/${res.planId}`);
            }
        } catch (e) {
            console.error(e);
        } finally {
            setIsGenerating(false);
        }
    };

    return (
        <div className="bg-white p-10 rounded-[1.5rem] border border-black/[0.04] shadow-xl shadow-black/[0.02] max-w-2xl mx-auto">
            <h2 className="text-3xl font-bold mb-8 text-[#111] tracking-tight">
                Generate Your Custom Interview Path
            </h2>
            
            <div className="space-y-8">
                <div>
                    <label className="block text-[11px] font-bold text-[#111]/50 uppercase tracking-widest mb-3">Target Role</label>
                    <div className="relative">
                        <Briefcase className="absolute left-4 top-3.5 text-[#111]/40" size={18} />
                        <input 
                            type="text" 
                            value={role}
                            onChange={(e) => setRole(e.target.value)}
                            placeholder="e.g. Senior React Engineer, Python Backend Dev..."
                            className="w-full bg-[var(--background)] border border-black/[0.06] rounded-xl py-3 pl-12 px-4 text-[#111] font-medium placeholder:text-[#111]/30 focus:outline-none focus:border-[#111]/20 transition-colors shadow-inner shadow-black/[0.01]"
                        />
                    </div>
                </div>

                <div>
                    <label className="block text-[11px] font-bold text-[#111]/50 uppercase tracking-widest mb-3">Experience Level</label>
                    <div className="grid grid-cols-3 gap-3">
                        {['junior', 'mid', 'senior'].map((lvl) => (
                            <button
                                key={lvl}
                                onClick={() => setLevel(lvl)}
                                className={`
                                    py-3 rounded-xl border text-[13px] font-bold uppercase tracking-widest transition-all
                                    ${level === lvl 
                                        ? 'bg-[#111] border-[#111] text-[#CCFF00] shadow-md shadow-black/10' 
                                        : 'bg-[var(--background)] border-black/[0.06] text-[#111]/50 hover:border-black/[0.15] hover:text-[#111]'
                                    }
                                `}
                            >
                                {lvl}
                            </button>
                        ))}
                    </div>
                </div>

                <Button 
                    onClick={handleGenerate} 
                    disabled={isGenerating || !role}
                    className="w-full bg-[#CCFF00] hover:bg-[#111] hover:text-[#CCFF00] text-[#111] h-14 rounded-full text-[14px] font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-[#CCFF00]/20"
                >
                    {isGenerating ? (
                        <><Loader2 className="animate-spin mr-2" size={18} /> Building Curriculum...</>
                    ) : (
                        <><Zap className="mr-2" size={18} /> Generate Plan</>
                    )}
                </Button>
            </div>
        </div>
    );
}
