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
      <div className="flex flex-col items-center justify-center h-full text-destructive p-8">
        <p className="text-lg mb-4">⚠️ Error generating content</p>
        <p className="text-sm text-muted-foreground">{error}</p>
        <button
          onClick={() => window.location.reload()}
          className="mt-4 px-4 py-2 bg-destructive/10 hover:bg-destructive/20 rounded transition-colors text-destructive font-medium"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center h-full bg-background text-foreground p-8 animate-in fade-in duration-700">
      <div className="w-full max-w-md text-center space-y-8">

        {/* Animated Icon */}
        <div className="relative flex justify-center">
          <div className="absolute inset-0 bg-primary/20 blur-3xl rounded-full animate-pulse" />
          <div className="relative w-24 h-24 bg-background rounded-3xl shadow-xl flex items-center justify-center border border-primary/10">
            <Loader2 className="w-10 h-10 text-primary animate-spin" />
          </div>
        </div>

        {/* Text Content */}
        <div className="space-y-3">
          <h2 className="text-3xl font-bold tracking-tight text-foreground">
            Crafting your lesson
          </h2>
          <p className="text-muted-foreground text-lg">
            Generating custom content for <span className="font-semibold text-primary">"{title}"</span>...
          </p>
        </div>

        {/* Progress Bar */}
        <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden">
          <div className="h-full bg-primary rounded-full animate-[loading_2s_ease-in-out_infinite]" style={{ width: '50%' }} />
        </div>

        {/* Tip / Quote */}
        <div className="pt-8 border-t border-border">
          <p className="text-sm text-muted-foreground font-medium uppercase tracking-widest mb-2">Pro Tip</p>
          <p className="text-muted-foreground italic">
            "The best way to learn is by doing. Don't just read the code, type it out."
          </p>
        </div>

      </div>
    </div>
  );
};

export default LessonGenerator;