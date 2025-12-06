import { db } from '@/lib/db';
import { interviewTracks } from '@/db/schema';
import Link from 'next/link';
import { Plus, ArrowLeft, MoreVertical, Layers, ArrowRight } from 'lucide-react';
import { CreateTrackButton } from './CreateTrackButton';
import DeleteButton from '@/components/admin/DeleteButton';
import { deleteTrack } from '../interview-actions';

export const dynamic = "force-dynamic";

export default async function InterviewAdminPage() {
    const tracks = await db.query.interviewTracks.findMany({
        orderBy: (tracks, { asc }) => [asc(tracks.order)],
        with: {
            modules: true
        }
    });

    return (
        <div className="min-h-screen bg-[#050505] font-sans text-white selection:bg-[#FF4D29]/30 p-8">
            <div className="max-w-7xl mx-auto space-y-8">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link href="/admin" className="p-2 hover:bg-white/10 rounded-lg transition-colors text-gray-400 hover:text-white">
                            <ArrowLeft size={20} />
                        </Link>
                        <div>
                            <h1 className="text-3xl font-bold tracking-tight text-white">Interview Tracks</h1>
                            <p className="text-gray-400 mt-2">Manage interview preparation paths</p>
                        </div>
                    </div>
                    <CreateTrackButton />
                </div>

                {/* Tracks Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {tracks.map((track) => (
                        <div key={track.id} className="group bg-[#0A0A0A] rounded-2xl border border-white/10 p-6 hover:border-[#FF4D29]/50 transition-all duration-300 relative overflow-hidden flex flex-col h-full">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-[#FF4D29]/5 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none" />

                            <div className="flex items-start justify-between mb-6 relative z-10">
                                <div className="p-3 bg-[#111] rounded-xl text-[#FF4D29] border border-white/5 shadow-lg shadow-black/50">
                                    <Layers size={24} />
                                </div>
                                <div className="flex gap-2">
                                    <DeleteButton
                                        id={track.id}
                                        onDelete={deleteTrack}
                                        entityName="Track"
                                        warningMessage="This will delete all modules and challenges within this track."
                                        className="p-2 hover:bg-red-500/10 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"
                                    />
                                </div>
                            </div>

                            <div className="flex-1 relative z-10">
                                <h3 className="text-xl font-bold text-white mb-2 group-hover:text-[#FF4D29] transition-colors">{track.title}</h3>
                                <p className="text-sm text-gray-400 line-clamp-2 mb-4">{track.description}</p>

                                <div className="flex items-center gap-4 text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    <span>{track.modules.length} Modules</span>
                                </div>
                            </div>

                            <div className="mt-6 pt-6 border-t border-white/5 relative z-10">
                                <Link
                                    href={`/admin/interview/${track.id}`}
                                    className="flex items-center justify-between w-full px-4 py-2 bg-[#111] hover:bg-white hover:text-black text-white rounded-lg text-sm font-bold transition-all group/btn"
                                >
                                    Manage Content
                                    <ArrowRight size={16} className="group-hover/btn:translate-x-1 transition-transform" />
                                </Link>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
