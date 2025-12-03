"use client";
import React, { useState } from 'react';
import { ThumbsUp, ThumbsDown } from 'lucide-react';
import { submitFeedback } from '@/app/actions';

interface LessonFeedbackProps {
  projectId: number;
  moduleIndex: number;
  lessonIndex: number;
}

export default function LessonFeedback({ projectId, moduleIndex, lessonIndex }: LessonFeedbackProps) {
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (isPositive: boolean) => {
    setLoading(true);
    try {
      await submitFeedback(projectId, moduleIndex, lessonIndex, isPositive);
      setSubmitted(true);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return <div className="text-xs text-muted-foreground text-center mt-8 animate-in fade-in">Thanks for your feedback!</div>;
  }

  return (
    <div className="flex flex-col items-center gap-3 mt-12 pt-8 border-t border-border w-full opacity-70 hover:opacity-100 transition-opacity">
       <span className="text-xs font-medium text-muted-foreground uppercase tracking-widest">Rate this lesson</span>
       <div className="flex items-center gap-6">
         <button 
           onClick={() => handleSubmit(true)} 
           disabled={loading}
           className="p-3 rounded-full bg-muted/50 hover:bg-emerald-100 hover:text-emerald-600 text-muted-foreground transition-all hover:scale-110 active:scale-95"
           title="Helpful"
         >
           <ThumbsUp size={18} />
         </button>
         <button 
           onClick={() => handleSubmit(false)} 
           disabled={loading}
           className="p-3 rounded-full bg-muted/50 hover:bg-rose-100 hover:text-rose-600 text-muted-foreground transition-all hover:scale-110 active:scale-95"
           title="Not Helpful"
         >
           <ThumbsDown size={18} />
         </button>
       </div>
    </div>
  );
}
