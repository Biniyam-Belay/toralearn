'use client';

import React, { useState } from 'react';
import { Save } from 'lucide-react';
import AdminCodeEditor from '@/components/admin/AdminCodeEditor';
import { updateChallenge } from '../../../interview-actions';

export default function ChallengeCodeForm({ challenge }: { challenge: any }) {
    const [starterCode, setStarterCode] = useState(challenge.starterCode || '');
    const [solutionCode, setSolutionCode] = useState(challenge.solutionCode || '');
    const [testCases, setTestCases] = useState(challenge.testCases || '');
    const [behavioralPrompt, setBehavioralPrompt] = useState(challenge.behavioralPrompt || '');
    const [isSaving, setIsSaving] = useState(false);

    const handleSave = async () => {
        setIsSaving(true);
        try {
            await updateChallenge(challenge.id, {
                starterCode,
                solutionCode,
                testCases,
                behavioralPrompt
            });
            alert('Saved successfully!');
        } catch (e) {
            alert('Failed to save');
        } finally {
            setIsSaving(false);
        }
    };

    if (challenge.type === 'behavioral') {
        return (
            <div className="space-y-6">
                <div>
                    <label className="block text-xs font-medium text-gray-400 mb-2 uppercase tracking-wide">Behavioral Prompt</label>
                    <textarea
                        value={behavioralPrompt}
                        onChange={(e) => setBehavioralPrompt(e.target.value)}
                        rows={6}
                        className="w-full px-3 py-2 bg-[#050505] border border-white/10 rounded-lg text-white focus:outline-none focus:border-[#FF4D29] transition-colors"
                    />
                </div>
                <div className="flex justify-end">
                    <button
                        onClick={handleSave}
                        disabled={isSaving}
                        className="px-4 py-2 bg-[#FF4D29] text-white text-sm font-bold rounded-lg hover:bg-[#FF3D19] transition-colors shadow-lg shadow-[#FF4D29]/20 flex items-center gap-2 disabled:opacity-50"
                    >
                        <Save size={16} />
                        {isSaving ? 'Saving...' : 'Save Content'}
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div>
                    <label className="block text-xs font-medium text-gray-400 mb-2 uppercase tracking-wide">Starter Code</label>
                    <AdminCodeEditor
                        code={starterCode}
                        onChange={setStarterCode}
                        language={challenge.type === 'react' ? 'react' : 'javascript'}
                        height="600px"
                    />
                    <p className="text-[10px] text-gray-500 mt-2">Initial code presented to the candidate. {challenge.type === 'react' && '(Multi-file JSON)'}</p>
                </div>
                <div>
                    <label className="block text-xs font-medium text-gray-400 mb-2 uppercase tracking-wide">Solution Code</label>
                    <AdminCodeEditor
                        code={solutionCode}
                        onChange={setSolutionCode}
                        language={challenge.type === 'react' ? 'react' : 'javascript'}
                        height="600px"
                    />
                    <p className="text-[10px] text-gray-500 mt-2">Reference solution for interviewers. {challenge.type === 'react' && '(Multi-file JSON)'}</p>
                </div>
            </div>

            <div>
                <label className="block text-xs font-medium text-gray-400 mb-2 uppercase tracking-wide">Test Cases / Validation Script</label>
                <AdminCodeEditor
                    code={testCases}
                    onChange={setTestCases}
                    language="javascript"
                    height="400px"
                />
                <p className="text-[10px] text-gray-500 mt-2">Script used to validate the candidate's submission.</p>
            </div>

            <div className="flex justify-end pt-6 border-t border-white/10">
                <button
                    onClick={handleSave}
                    disabled={isSaving}
                    className="px-6 py-2.5 bg-[#FF4D29] text-white text-sm font-bold rounded-lg hover:bg-[#FF3D19] transition-colors shadow-lg shadow-[#FF4D29]/20 flex items-center gap-2 disabled:opacity-50"
                >
                    <Save size={18} />
                    {isSaving ? 'Saving...' : 'Save All Code'}
                </button>
            </div>
        </div>
    );
}
