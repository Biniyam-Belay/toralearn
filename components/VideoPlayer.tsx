"use client";

import React, { useEffect, useState } from 'react';
import ReactPlayer from 'react-player';
import { getYoutubeId } from '@/lib/video-utils';

interface VideoPlayerProps {
    url: string;
}

const VideoPlayer: React.FC<VideoPlayerProps> = ({ url }) => {
    const [hasWindow, setHasWindow] = useState(false);
    const [isPlaying, setIsPlaying] = useState(false);
    const [error, setError] = useState(false);

    useEffect(() => {
        if (typeof window !== "undefined") {
            setHasWindow(true);
        }
    }, []);

    // Reset state when URL changes
    useEffect(() => {
        setIsPlaying(false);
        setError(false);
    }, [url]);

    if (!hasWindow) {
        return <div className="aspect-video bg-muted animate-pulse rounded-lg" />;
    }

    const youtubeId = getYoutubeId(url);

    if (error) {
        return (
            <div className="relative pt-[56.25%] rounded-lg overflow-hidden bg-muted border border-border flex items-center justify-center">
                <div className="absolute inset-0 flex flex-col items-center justify-center text-muted-foreground p-4 text-center">
                    <p className="mb-2">Video unavailable</p>
                    <p className="text-xs">The video could not be loaded.</p>
                </div>
            </div>
        );
    }

    if (youtubeId) {
        return (
            <div className="relative pt-[56.25%] rounded-xl overflow-hidden bg-black shadow-2xl border border-white/10 group">
                {!isPlaying ? (
                    <button
                        onClick={() => setIsPlaying(true)}
                        className="absolute inset-0 w-full h-full flex items-center justify-center bg-cover bg-center group-hover:scale-105 transition-transform duration-700"
                        style={{ backgroundImage: `url(https://img.youtube.com/vi/${youtubeId}/maxresdefault.jpg)` }}
                    >
                        <div className="absolute inset-0 bg-black/40 group-hover:bg-black/30 transition-colors duration-300" />
                        <div className="relative z-10 w-20 h-20 flex items-center justify-center rounded-full bg-white/10 backdrop-blur-md border border-white/20 shadow-xl group-hover:scale-110 transition-all duration-300">
                            <div className="w-16 h-16 flex items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg">
                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-8 h-8 ml-1">
                                    <path fillRule="evenodd" d="M4.5 5.653c0-1.426 1.529-2.33 2.779-1.643l11.54 6.348c1.295.712 1.295 2.573 0 3.285L7.28 19.991c-1.25.687-2.779-.217-2.779-1.643V5.653z" clipRule="evenodd" />
                                </svg>
                            </div>
                        </div>
                    </button>
                ) : (
                    <iframe
                        className="absolute top-0 left-0 w-full h-full"
                        src={`https://www.youtube.com/embed/${youtubeId}?autoplay=1`}
                        title="YouTube video player"
                        frameBorder="0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        allowFullScreen
                    />
                )}
            </div>
        );
    }

    return (
        <div className="relative pt-[56.25%] rounded-lg overflow-hidden bg-black shadow-lg border border-border">
            <ReactPlayer
                // @ts-ignore - ReactPlayer types are finicky
                url={url}
                key={url} // Force remount on URL change
                className="absolute top-0 left-0"
                width="100%"
                height="100%"
                controls={true}
                light={false}
                pip={true}
                onError={(e) => {
                    console.error("ReactPlayer error:", e);
                    setError(true);
                }}
            />
        </div>
    );
};

export default VideoPlayer;
