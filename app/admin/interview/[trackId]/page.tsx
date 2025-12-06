import { db } from '@/lib/db';
import { interviewTracks, interviewModules } from '@/db/schema';
import { eq } from 'drizzle-orm';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Plus, Save, Trash2, GripVertical, Edit2, Code2, MonitorPlay, BrainCircuit, Clock, AlertCircle } from 'lucide-react';
import { updateTrack, createModule, updateModule, deleteModule, createChallenge, updateChallenge, deleteChallenge } from '../../interview-actions';
import DeleteButton from '@/components/admin/DeleteButton';

export const dynamic = "force-dynamic";

interface PageProps {
    params: Promise<{
        trackId: string;
    }>;
}

export default async function TrackAdminPage({ params }: PageProps) {
    const { trackId } = await params;

    const track = await db.query.interviewTracks.findFirst({
        where: eq(interviewTracks.id, trackId),
        with: {
            modules: {
                orderBy: (modules, { asc }) => [asc(modules.order)],
                with: {
                    challenges: {
                        orderBy: (challenges, { asc }) => [asc(challenges.order)],
                    }
                }
            }
        }
    });

    if (!track) notFound();

    return (
        <div className="min-h-screen bg-[#050505] font-sans text-white selection:bg-[#FF4D29]/30 p-8">
            <div className="max-w-5xl mx-auto space-y-8">
                {/* Header */}
                <div className="flex items-center gap-4">
                    <Link href="/admin/interview" className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/5 transition-colors">
                        <ArrowLeft size={20} />
                    </Link>
                    <div>
                        <h1 className="text-3xl font-bold text-white tracking-tight">Manage Track</h1>
                        <p className="text-gray-400">Edit track details and curriculum structure</p>
                    </div>
                </div>

                {/* Track Details Form */}
                <div className="bg-[#0A0A0A] rounded-2xl border border-white/10 p-6 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-[#FF4D29]/5 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none" />

                    <div className="flex items-center gap-2 mb-6 text-[#FF4D29]">
                        <Edit2 size={18} />
                        <h2 className="text-sm font-bold uppercase tracking-wider">Track Configuration</h2>
                    </div>

                    <form action={updateTrack.bind(null, track.id)} className="space-y-5 relative z-10">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-xs font-medium text-gray-400 mb-1.5 uppercase tracking-wide">Title</label>
                                <input name="title" defaultValue={track.title} className="w-full px-4 py-2.5 bg-[#050505] border border-white/10 rounded-xl text-white focus:outline-none focus:border-[#FF4D29] transition-colors" />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-400 mb-1.5 uppercase tracking-wide">Icon (Lucide Name)</label>
                                <input name="icon" defaultValue={track.icon} className="w-full px-4 py-2.5 bg-[#050505] border border-white/10 rounded-xl text-white focus:outline-none focus:border-[#FF4D29] transition-colors" />
                            </div>
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-gray-400 mb-1.5 uppercase tracking-wide">Description</label>
                            <textarea name="description" defaultValue={track.description} rows={2} className="w-full px-4 py-2.5 bg-[#050505] border border-white/10 rounded-xl text-white focus:outline-none focus:border-[#FF4D29] transition-colors resize-none" />
                        </div>
                        <div className="flex justify-end pt-2">
                            <button className="px-6 py-2.5 bg-[#FF4D29] text-white text-sm font-bold rounded-xl hover:bg-[#FF3D19] transition-colors shadow-lg shadow-[#FF4D29]/20 flex items-center gap-2">
                                <Save size={18} />
                                Save Changes
                            </button>
                        </div>
                        <input type="hidden" name="order" value={track.order} />
                    </form>
                </div>

                {/* Modules List */}
                <div className="space-y-6">
                    <div className="flex items-center justify-between">
                        <h2 className="text-xl font-bold text-white flex items-center gap-2">
                            <BrainCircuit size={20} className="text-[#FF4D29]" />
                            Curriculum Modules
                        </h2>
                        <form action={async () => {
                            'use server';
                            await createModule({
                                trackId: track.id,
                                title: 'New Module',
                                description: 'Module description...',
                                order: track.modules.length + 1
                            });
                        }}>
                            <button className="px-4 py-2 bg-[#111] border border-white/10 text-white text-sm font-medium rounded-lg hover:bg-[#222] transition-colors flex items-center gap-2">
                                <Plus size={16} />
                                Add Module
                            </button>
                        </form>
                    </div>

                    <div className="space-y-8">
                        {track.modules.map((module, index) => (
                            <div key={module.id} className="bg-[#0A0A0A] rounded-2xl border border-white/10 overflow-hidden group/module">
                                {/* Module Header / Edit Form */}
                                <div className="bg-[#111] border-b border-white/10 p-4">
                                    <div className="flex items-start gap-4">
                                        <div className="mt-3 text-gray-600 cursor-move hover:text-gray-400 transition-colors">
                                            <GripVertical size={20} />
                                        </div>
                                        <div className="w-8 h-8 rounded-full bg-[#FF4D29]/10 text-[#FF4D29] flex items-center justify-center text-sm font-bold border border-[#FF4D29]/20 mt-1 shrink-0">
                                            {index + 1}
                                        </div>
                                        <form action={updateModule.bind(null, module.id)} className="flex-1 space-y-3">
                                            <input name="title" defaultValue={module.title} className="w-full px-3 py-1.5 bg-transparent border-b border-transparent focus:border-[#FF4D29] text-lg font-bold text-white focus:outline-none transition-colors placeholder-gray-600" placeholder="Module Title" />
                                            <input name="description" defaultValue={module.description || ''} className="w-full px-3 py-1.5 bg-transparent border-b border-transparent focus:border-white/20 text-sm text-gray-400 focus:outline-none transition-colors placeholder-gray-700" placeholder="Module Description" />
                                            <input type="hidden" name="order" value={module.order} />
                                            <button type="submit" className="hidden" /> {/* Implicit submit on enter */}
                                        </form>
                                        <div className="flex flex-col gap-2 opacity-0 group-hover/module:opacity-100 transition-opacity">
                                            {/* Note: Save is implicit via enter or blur usually, but we can keep a button if needed. 
                                                The previous form wrapped everything, but nesting forms is invalid HTML. 
                                                I separated the update form. The save button below would need to be outside or trigger the form.
                                                For simplicity, I'll rely on Enter key for updates or users can click the hidden submit button if I style it.
                                                Actually, let's just make the inputs auto-save or keep the form structure simple.
                                                I'll keep the delete button separate.
                                            */}
                                            <DeleteButton
                                                id={module.id}
                                                onDelete={deleteModule}
                                                entityName="Module"
                                                warningMessage="This will delete all challenges within this module."
                                                className="p-2 text-gray-600 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-colors"
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* Challenges List */}
                                <div className="p-2 bg-[#050505]/50">
                                    <div className="space-y-2 pl-12 pr-4 py-4">
                                        {module.challenges.map((challenge) => (
                                            <div key={challenge.id} className="bg-[#0A0A0A] border border-white/5 rounded-xl p-4 hover:border-[#FF4D29]/30 transition-all group/challenge flex items-center justify-between">
                                                <div className="flex items-center gap-4">
                                                    <div className={`
                                                        w-8 h-8 rounded-lg flex items-center justify-center border
                                                        ${challenge.type === 'quiz' ? 'bg-purple-500/10 text-purple-400 border-purple-500/20' :
                                                            challenge.type === 'behavioral' ? 'bg-orange-500/10 text-orange-400 border-orange-500/20' :
                                                                'bg-blue-500/10 text-blue-400 border-blue-500/20'}
                                                    `}>
                                                        {challenge.type === 'quiz' ? <MonitorPlay size={16} /> :
                                                            challenge.type === 'behavioral' ? <AlertCircle size={16} /> :
                                                                <Code2 size={16} />}
                                                    </div>
                                                    <div>
                                                        <h3 className="font-bold text-white text-sm">{challenge.title}</h3>
                                                        <div className="flex items-center gap-3 mt-1">
                                                            <span className={`text-[10px] font-bold uppercase tracking-wide ${challenge.difficulty === 'Hard' ? 'text-red-400' :
                                                                challenge.difficulty === 'Medium' ? 'text-yellow-400' :
                                                                    'text-emerald-400'
                                                                }`}>
                                                                {challenge.difficulty}
                                                            </span>
                                                            <span className="text-[10px] text-gray-500 flex items-center gap-1">
                                                                <Clock size={10} /> {challenge.timeLimit}m
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="flex items-center gap-2 opacity-0 group-hover/challenge:opacity-100 transition-opacity">
                                                    <Link
                                                        href={`/admin/interview/challenge/${challenge.id}`}
                                                        className="px-3 py-1.5 bg-[#111] border border-white/10 text-white text-xs font-bold rounded-lg hover:bg-[#FF4D29] hover:border-[#FF4D29] transition-all"
                                                    >
                                                        Edit Content
                                                    </Link>
                                                    <DeleteButton
                                                        id={challenge.id}
                                                        onDelete={deleteChallenge}
                                                        entityName="Challenge"
                                                        className="p-1.5 text-gray-600 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-colors"
                                                    />
                                                </div>
                                            </div>
                                        ))}

                                        {/* Add Challenge Button */}
                                        <form action={async () => {
                                            'use server';
                                            await createChallenge({
                                                moduleId: module.id,
                                                title: 'New Challenge',
                                                description: 'Challenge description...',
                                                difficulty: 'Medium',
                                                timeLimit: 15,
                                                type: 'javascript', // Default
                                                order: module.challenges.length + 1,
                                                xp: 100,
                                                tags: [],
                                                hints: []
                                            });
                                        }}>
                                            <button className="w-full py-3 border border-dashed border-white/10 rounded-xl text-gray-500 text-sm font-medium hover:border-[#FF4D29]/50 hover:text-[#FF4D29] hover:bg-[#FF4D29]/5 transition-all flex items-center justify-center gap-2 mt-2">
                                                <Plus size={16} />
                                                Add Challenge
                                            </button>
                                        </form>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
