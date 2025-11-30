"use client";

import React, { useTransition } from 'react';
import { CheckCircle, Circle, ArrowRight } from 'lucide-react';
import { toggleLessonCompletion } from '@/app/actions';
import { useRouter } from 'next/navigation';
import clsx from 'clsx';

interface CompleteButtonProps {
  projectId: number;
  moduleIndex: number;
  lessonIndex: number;
  initialCompleted: boolean;
  nextLessonUrl?: string; // Optional URL for the next lesson
}

const CompleteButton: React.FC<CompleteButtonProps> = ({ projectId, moduleIndex, lessonIndex, initialCompleted, nextLessonUrl }) => {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const isCompleted = initialCompleted;

  const handleToggle = () => {
    startTransition(async () => {
      await toggleLessonCompletion(projectId, moduleIndex, lessonIndex, !isCompleted);
      router.refresh();
    });
  };

  return (
    <div className="flex items-center gap-3">
      <button
        onClick={handleToggle}
        disabled={isPending}
        className={clsx(
          "relative group flex items-center gap-2 px-6 py-2.5 rounded-full font-semibold text-sm transition-all duration-300 shadow-sm overflow-hidden",
          isCompleted
            ? "bg-emerald-50 text-emerald-600 border border-emerald-200 hover:bg-emerald-100"
            : "bg-slate-900 text-white hover:bg-slate-800 hover:shadow-lg hover:shadow-slate-900/20 hover:-translate-y-0.5 border border-transparent",
          isPending && "opacity-70 cursor-wait"
        )}
      >
        <div className="relative z-10 flex items-center gap-2">
          {isCompleted ? (
            <>
              <CheckCircle className="w-4 h-4" />
              <span>Completed</span>
            </>
          ) : (
            <>
              <div className={`w-4 h-4 rounded-full border-2 border-white/40 group-hover:border-white/80 transition-colors mr-0.5`} />
              <span>Mark Complete</span>
            </>
          )}
        </div>

        {/* Shine effect for uncompleted state */}
        {!isCompleted && (
          <div className="absolute inset-0 -translate-x-full group-hover:animate-[shimmer_2s_infinite] bg-gradient-to-r from-transparent via-white/10 to-transparent z-0" />
        )}
      </button>

      {isCompleted && nextLessonUrl && (
        <button
          onClick={() => router.push(nextLessonUrl)}
          className="flex items-center gap-2 px-6 py-2.5 bg-indigo-600 text-white rounded-full font-semibold text-sm shadow-lg shadow-indigo-600/20 hover:bg-indigo-500 hover:shadow-indigo-600/40 hover:-translate-y-0.5 transition-all duration-300 animate-in fade-in slide-in-from-left-4"
        >
          <span>Next Lesson</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      )}
    </div>
  );
};

export default CompleteButton;
