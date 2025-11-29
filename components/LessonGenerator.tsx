'use client';

import React, { useEffect, useState } from 'react';
import { generateLessonContent } from '@/app/actions';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';

interface LessonGeneratorProps {
  projectId: number;
  moduleIndex: number;
  lessonIndex: number;
  title: string;
}

const LessonGenerator: React.FC<LessonGeneratorProps> = ({ projectId, moduleIndex, lessonIndex, title }) => {
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    let mounted = true;

    const generate = async () => {
      try {
        // Call the server action
        await generateLessonContent(projectId, moduleIndex, lessonIndex);
        
        if (mounted) {
          // Refresh the route to show the new content
          router.refresh();
        }
      } catch (err: any) {
        if (mounted) {
          setError(err.message || "Failed to generate lesson.");
        }
      }
    };

    generate();

    return () => { mounted = false; };
  }, [projectId, moduleIndex, lessonIndex, router]);

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-red-400 p-8">
        <p className="text-lg mb-4">⚠️ Error generating content</p>
        <p className="text-sm text-slate-400">{error}</p>
        <button 
          onClick={() => window.location.reload()}
          className="mt-4 px-4 py-2 bg-red-500/10 hover:bg-red-500/20 rounded transition-colors text-red-300 font-medium"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center h-full text-slate-200 p-8 space-y-6 animate-in fade-in duration-700">
      <div className="relative">
        <div className="absolute inset-0 bg-indigo-500 blur-xl opacity-20 rounded-full animate-pulse"></div>
        <Loader2 className="w-12 h-12 text-indigo-400 animate-spin relative z-10" />
      </div>
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-bold">Generating "{title}"...</h2>
        <p className="text-slate-400 max-w-md">
          Our AI architect is crafting a custom lesson for you. This typically takes 5-10 seconds.
        </p>
      </div>
    </div>
  );
};

export default LessonGenerator;
