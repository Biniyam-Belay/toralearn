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
    <div className="flex flex-col items-center justify-center h-full bg-white text-slate-900 p-8 animate-in fade-in duration-700">
      <div className="w-full max-w-md text-center space-y-8">

        {/* Animated Icon */}
        <div className="relative flex justify-center">
          <div className="absolute inset-0 bg-indigo-500/20 blur-3xl rounded-full animate-pulse" />
          <div className="relative w-24 h-24 bg-white rounded-3xl shadow-xl flex items-center justify-center border border-indigo-50">
            <Loader2 className="w-10 h-10 text-indigo-600 animate-spin" />
          </div>
        </div>

        {/* Text Content */}
        <div className="space-y-3">
          <h2 className="text-3xl font-bold tracking-tight text-slate-900">
            Crafting your lesson
          </h2>
          <p className="text-slate-500 text-lg">
            Generating custom content for <span className="font-semibold text-indigo-600">"{title}"</span>...
          </p>
        </div>

        {/* Progress Bar */}
        <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
          <div className="h-full bg-indigo-600 rounded-full animate-[loading_2s_ease-in-out_infinite]" style={{ width: '50%' }} />
        </div>

        {/* Tip / Quote */}
        <div className="pt-8 border-t border-slate-100">
          <p className="text-sm text-slate-400 font-medium uppercase tracking-widest mb-2">Pro Tip</p>
          <p className="text-slate-600 italic">
            "The best way to learn is by doing. Don't just read the code, type it out."
          </p>
        </div>

      </div>
    </div>
  );
};

export default LessonGenerator;
