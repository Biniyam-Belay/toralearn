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
        <div className="bg-[#111] p-8 rounded-2xl border border-white/10 max-w-2xl mx-auto">
            <h2 className="text-2xl font-bold mb-6 bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-500">
                Generate Your Custom Interview Path
            </h2>
            
            <div className="space-y-6">
                <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">Target Role</label>
                    <div className="relative">
                        <Briefcase className="absolute left-3 top-3 text-gray-500" size={18} />
                        <input 
                            type="text" 
                            value={role}
                            onChange={(e) => setRole(e.target.value)}
                            placeholder="e.g. Senior React Engineer, Python Backend Dev..."
                            className="w-full bg-[#050505] border border-white/10 rounded-lg py-2.5 pl-10 px-4 text-white focus:outline-none focus:border-[#FF4D29]"
                        />
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">Experience Level</label>
                    <div className="grid grid-cols-3 gap-3">
                        {['junior', 'mid', 'senior'].map((lvl) => (
                            <button
                                key={lvl}
                                onClick={() => setLevel(lvl)}
                                className={`
                                    py-3 rounded-lg border text-sm font-medium capitalize transition-all
                                    ${level === lvl 
                                        ? 'bg-[#FF4D29]/10 border-[#FF4D29] text-[#FF4D29]' 
                                        : 'bg-[#050505] border-white/10 text-gray-500 hover:bg-white/5'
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
                    className="w-full bg-[#FF4D29] hover:bg-[#FF3D19] h-12 text-base font-bold"
                >
                    {isGenerating ? (
                        <><Loader2 className="animate-spin mr-2" /> Building Curriculum...</>
                    ) : (
                        <><Zap className="mr-2" size={18} /> Generate Plan</>
                    )}
                </Button>
            </div>
        </div>
    );
}
