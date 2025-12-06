import { db } from '@/lib/db';
import { interviewChallenges, interviewModules, interviewQuizQuestions } from '@/db/schema';
import { eq } from 'drizzle-orm';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Save, Plus, Trash2, LayoutTemplate, Code2, MonitorPlay } from 'lucide-react';
import { updateChallenge, createQuizQuestion, updateQuizQuestion, deleteQuizQuestion } from '../../../interview-actions';
import ChallengeCodeForm from './ChallengeCodeForm';
import ChallengeEditorLayout from './ChallengeEditorLayout';
import QuizOptionsEditor from './QuizOptionsEditor';

export const dynamic = "force-dynamic";

interface PageProps {
    params: Promise<{
        challengeId: string;
    }>;
}

export default async function ChallengeEditorPage({ params }: PageProps) {
    const { challengeId } = await params;

    const challenge = await db.query.interviewChallenges.findFirst({
        where: eq(interviewChallenges.id, challengeId),
        with: {
            quizQuestions: {
                orderBy: (questions, { asc }) => [asc(questions.order)],
            }
        }
    });

    if (!challenge) notFound();

    const module = await db.query.interviewModules.findFirst({
        where: eq(interviewModules.id, challenge.moduleId)
    });

    return (
        <div className="min-h-screen bg-[#050505] font-sans text-white selection:bg-[#FF4D29]/30">
            {/* Header */}
            <header className="h-16 border-b border-white/10 bg-[#0A0A0A] flex items-center justify-between px-6 sticky top-0 z-50">
                <div className="flex items-center gap-4">
                    <Link href={`/admin/interview/${module?.trackId}`} className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/5 transition-colors">
                        <ArrowLeft size={20} />
                    </Link>
                    <div>
                        <h1 className="text-lg font-bold text-white leading-tight">Edit Challenge</h1>
                        <p className="text-xs text-gray-500 font-mono">{challenge.title}</p>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    <span className={`
                        px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide border
                        ${challenge.type === 'quiz' ? 'bg-purple-500/10 text-purple-400 border-purple-500/20' :
                            challenge.type === 'react' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' :
                                'bg-orange-500/10 text-orange-400 border-orange-500/20'}
                    `}>
                        {challenge.type}
                    </span>
                </div>
            </header>

            <ChallengeEditorLayout
                metadata={
                    <div className="bg-[#0A0A0A] rounded-xl border border-white/10 overflow-hidden">
                        <div className="px-6 py-4 border-b border-white/10 bg-[#111] flex items-center gap-2">
                            <LayoutTemplate size={16} className="text-[#FF4D29]" />
                            <h2 className="text-sm font-bold text-white uppercase tracking-wider">Metadata</h2>
                        </div>
                        <div className="p-6">
                            <form action={updateChallenge.bind(null, challenge.id)} className="space-y-5">
                                <div>
                                    <label className="block text-xs font-medium text-gray-400 mb-1.5 uppercase tracking-wide">Title</label>
                                    <input name="title" defaultValue={challenge.title} className="w-full px-3 py-2 bg-[#050505] border border-white/10 rounded-lg text-white text-sm focus:outline-none focus:border-[#FF4D29] transition-colors" />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs font-medium text-gray-400 mb-1.5 uppercase tracking-wide">Difficulty</label>
                                        <select name="difficulty" defaultValue={challenge.difficulty} className="w-full px-3 py-2 bg-[#050505] border border-white/10 rounded-lg text-white text-sm focus:outline-none focus:border-[#FF4D29] transition-colors">
                                            <option value="Easy">Easy</option>
                                            <option value="Medium">Medium</option>
                                            <option value="Hard">Hard</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-medium text-gray-400 mb-1.5 uppercase tracking-wide">Time (min)</label>
                                        <input name="timeLimit" type="number" defaultValue={challenge.timeLimit} className="w-full px-3 py-2 bg-[#050505] border border-white/10 rounded-lg text-white text-sm focus:outline-none focus:border-[#FF4D29] transition-colors" />
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs font-medium text-gray-400 mb-1.5 uppercase tracking-wide">Type</label>
                                        <select name="type" defaultValue={challenge.type} className="w-full px-3 py-2 bg-[#050505] border border-white/10 rounded-lg text-white text-sm focus:outline-none focus:border-[#FF4D29] transition-colors">
                                            <option value="react">React</option>
                                            <option value="javascript">JavaScript</option>
                                            <option value="quiz">Quiz</option>
                                            <option value="behavioral">Behavioral</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-medium text-gray-400 mb-1.5 uppercase tracking-wide">XP Reward</label>
                                        <input name="xp" type="number" defaultValue={challenge.xp} className="w-full px-3 py-2 bg-[#050505] border border-white/10 rounded-lg text-white text-sm focus:outline-none focus:border-[#FF4D29] transition-colors" />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-gray-400 mb-1.5 uppercase tracking-wide">Tags (comma separated)</label>
                                    <input name="tags" defaultValue={(challenge.tags as string[] || []).join(', ')} className="w-full px-3 py-2 bg-[#050505] border border-white/10 rounded-lg text-white text-sm focus:outline-none focus:border-[#FF4D29] transition-colors" placeholder="e.g. Arrays, Recursion" />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-gray-400 mb-1.5 uppercase tracking-wide">Hints (one per line)</label>
                                    <textarea name="hints" defaultValue={(challenge.hints as string[] || []).join('\n')} rows={3} className="w-full px-3 py-2 bg-[#050505] border border-white/10 rounded-lg text-white text-sm font-mono focus:outline-none focus:border-[#FF4D29] transition-colors custom-scrollbar" placeholder="Hint 1&#10;Hint 2" />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-gray-400 mb-1.5 uppercase tracking-wide">Description (Markdown)</label>
                                    <textarea name="description" defaultValue={challenge.description} rows={8} className="w-full px-3 py-2 bg-[#050505] border border-white/10 rounded-lg text-white text-sm font-mono focus:outline-none focus:border-[#FF4D29] transition-colors custom-scrollbar" />
                                </div>
                                <div className="pt-2">
                                    <button className="w-full px-4 py-2 bg-[#FF4D29] text-white text-sm font-bold rounded-lg hover:bg-[#FF3D19] transition-colors shadow-lg shadow-[#FF4D29]/20 flex items-center justify-center gap-2">
                                        <Save size={16} />
                                        Save Metadata
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                }
                content={
                    challenge.type === 'quiz' ? (
                        <div className="space-y-6">
                            <div className="flex items-center justify-between">
                                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                                    <MonitorPlay size={20} className="text-[#FF4D29]" /> Quiz Questions
                                </h2>
                                <form action={async () => {
                                    'use server';
                                    await createQuizQuestion({
                                        challengeId: challenge.id,
                                        question: 'New Question',
                                        options: ['Option 1', 'Option 2'],
                                        answer: 'Option 1',
                                        explanation: 'Explanation...',
                                        order: challenge.quizQuestions.length + 1
                                    });
                                }}>
                                    <button className="px-4 py-2 bg-[#111] border border-white/10 text-white text-sm font-medium rounded-lg hover:bg-[#222] transition-colors flex items-center gap-2">
                                        <Plus size={16} />
                                        Add Question
                                    </button>
                                </form>
                            </div>

                            {challenge.quizQuestions.map((q, i) => (
                                <div key={q.id} className="bg-[#0A0A0A] rounded-xl border border-white/10 p-6 relative group">
                                    <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <form action={deleteQuizQuestion.bind(null, q.id)}>
                                            <button className="text-gray-500 hover:text-red-500 transition-colors">
                                                <Trash2 size={18} />
                                            </button>
                                        </form>
                                    </div>

                                    <form action={updateQuizQuestion.bind(null, q.id)} className="space-y-4">
                                        <div className="flex items-center gap-2 mb-2">
                                            <span className="w-6 h-6 rounded-full bg-[#FF4D29]/10 text-[#FF4D29] flex items-center justify-center text-xs font-bold border border-[#FF4D29]/20">
                                                {i + 1}
                                            </span>
                                            <span className="text-sm font-bold text-gray-300">Question</span>
                                        </div>

                                        <div>
                                            <input name="question" defaultValue={q.question} className="w-full px-3 py-2 bg-[#050505] border border-white/10 rounded-lg text-white font-medium focus:outline-none focus:border-[#FF4D29] transition-colors" placeholder="Question text..." />
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div>
                                                <QuizOptionsEditor initialOptions={q.options as string[]} />
                                            </div>
                                            <div>
                                                <label className="block text-xs font-medium text-gray-500 mb-1">Correct Answer</label>
                                                <input name="answer" defaultValue={q.answer} className="w-full px-3 py-2 bg-[#050505] border border-emerald-500/20 rounded-lg text-emerald-400 font-medium focus:outline-none focus:border-emerald-500 transition-colors" />
                                            </div>
                                        </div>

                                        <div>
                                            <label className="block text-xs font-medium text-gray-500 mb-1">Explanation</label>
                                            <textarea name="explanation" defaultValue={q.explanation || ''} rows={2} className="w-full px-3 py-2 bg-[#050505] border border-white/10 rounded-lg text-gray-400 text-sm focus:outline-none focus:border-[#FF4D29] transition-colors" />
                                        </div>

                                        <div className="flex justify-end">
                                            <button className="px-3 py-1.5 bg-[#111] border border-white/10 text-white text-xs font-medium rounded hover:bg-[#222] transition-colors">
                                                Save Changes
                                            </button>
                                        </div>
                                    </form>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="bg-[#0A0A0A] rounded-xl border border-white/10 overflow-hidden">
                            <div className="px-6 py-4 border-b border-white/10 bg-[#111] flex items-center gap-2">
                                <Code2 size={16} className="text-[#FF4D29]" />
                                <h2 className="text-sm font-bold text-white uppercase tracking-wider">Code & Config</h2>
                            </div>
                            <div className="p-6">
                                <ChallengeCodeForm challenge={challenge} />
                            </div>
                        </div>
                    )
                }
            />
        </div >
    );
}
