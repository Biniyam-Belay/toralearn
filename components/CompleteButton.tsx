"use client";

import React, { useTransition } from 'react';
import { CheckCircle, Circle } from 'lucide-react';
import { toggleLessonCompletion } from '@/app/actions';
import { useRouter } from 'next/navigation';
import clsx from 'clsx';

interface CompleteButtonProps {
  projectId: number;
  moduleIndex: number;
  lessonIndex: number;
  isCompleted: boolean;
}

const CompleteButton: React.FC<CompleteButtonProps> = ({ projectId, moduleIndex, lessonIndex, isCompleted }) => {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const handleToggle = () => {
    startTransition(async () => {
      await toggleLessonCompletion(projectId, moduleIndex, lessonIndex, !isCompleted);
      router.refresh();
    });
  };

  return (
    <button
      onClick={handleToggle}
      disabled={isPending}
      className={clsx(
        "flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all duration-200 shadow-sm backdrop-blur-sm",
        isCompleted 
          ? "bg-green-500/10 text-green-400 border border-green-500/20 hover:bg-green-500/20" 
          : "bg-slate-800/50 text-slate-400 border border-white/5 hover:bg-slate-800 hover:text-slate-200 hover:border-white/10",
        isPending && "opacity-50 cursor-wait"
      )}
    >
      {isCompleted ? <CheckCircle className="w-5 h-5" /> : <Circle className="w-5 h-5" />}
      <span>{isCompleted ? "Completed" : "Mark as Complete"}</span>
    </button>
  );
};

export default CompleteButton;
