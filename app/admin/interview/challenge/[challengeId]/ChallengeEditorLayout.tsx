'use client';

import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, LayoutTemplate } from 'lucide-react';

interface ChallengeEditorLayoutProps {
    metadata: React.ReactNode;
    content: React.ReactNode;
}

export default function ChallengeEditorLayout({ metadata, content }: ChallengeEditorLayoutProps) {
    const [isMetadataOpen, setIsMetadataOpen] = useState(true);

    return (
        <div className="h-[calc(100vh-64px)] flex overflow-hidden">
            {/* Metadata Sidebar */}
            <div
                className={`
                    border-r border-white/10 bg-[#0A0A0A] transition-all duration-300 ease-in-out relative flex flex-col shrink-0
                    ${isMetadataOpen ? 'w-[400px]' : 'w-[50px]'}
                `}
            >
                <button
                    onClick={() => setIsMetadataOpen(!isMetadataOpen)}
                    className="absolute -right-3 top-6 z-10 w-6 h-6 bg-[#FF4D29] rounded-full flex items-center justify-center text-white shadow-lg hover:bg-[#FF3D19] transition-colors border border-[#0A0A0A]"
                    title={isMetadataOpen ? "Collapse Metadata" : "Expand Metadata"}
                >
                    {isMetadataOpen ? <ChevronLeft size={14} /> : <ChevronRight size={14} />}
                </button>

                <div className={`h-full overflow-hidden ${isMetadataOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'} transition-opacity duration-200`}>
                    <div className="h-full overflow-y-auto custom-scrollbar p-6 space-y-6 w-[400px]">
                        {metadata}
                    </div>
                </div>

                {!isMetadataOpen && (
                    <div className="absolute inset-0 flex flex-col items-center pt-6 gap-4 pointer-events-none">
                        <LayoutTemplate size={20} className="text-[#FF4D29]" />
                        <div
                            className="text-xs font-bold text-gray-500 tracking-widest uppercase whitespace-nowrap"
                            style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
                        >
                            Metadata
                        </div>
                    </div>
                )}
            </div>

            {/* Main Content */}
            <div className="flex-1 h-full overflow-y-auto custom-scrollbar p-6 bg-[#050505] min-w-0">
                {content}
            </div>
        </div>
    );
}
