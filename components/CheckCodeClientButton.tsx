"use client";

import React, { useState } from 'react';
import { Loader2, CheckCircle2, XCircle, X, Sparkles } from 'lucide-react';
import { useEditorContent } from '@/contexts/EditorContentContext';
import { submitChallenge } from '@/app/actions';
import { motion, AnimatePresence } from 'framer-motion';
import { Markdown } from './Markdown';

interface Props {
  projectId: string;
  moduleIndex: number;
  lessonIndex: number;
  lessonCriteria: string;
  initialFiles: Record<string, string>;
}

const CheckCodeClientButton: React.FC<Props> = ({ projectId, moduleIndex, lessonIndex, lessonCriteria, initialFiles }) => {
  const { getCurrentFileContents } = useEditorContent();
  const [isChecking, setIsChecking] = useState(false);
  const [feedback, setFeedback] = useState<{ passed: boolean; message: string } | null>(null);
  const [isOpen, setIsOpen] = useState(false);

  const handleCheckCode = async () => {
    setIsChecking(true);
    setFeedback(null);
    setIsOpen(false);

    const fileContents = getCurrentFileContents();
    if (!fileContents) {
      setFeedback({ passed: false, message: 'No code to check. Please write some code first.' });
      setIsOpen(true);
      setIsChecking(false);
      return;
    }

    // Client-side check: Ensure code has changed from starter
    try {
      const currentFiles = JSON.parse(fileContents);
      const SYSTEM_FILES = ['/index.html', '/package.json', '/sandbox.config.json'];

      // Filter out system files from current files for comparison
      const relevantCurrentKeys = Object.keys(currentFiles).filter(key => !SYSTEM_FILES.includes(key));
      const relevantInitialKeys = Object.keys(initialFiles).filter(key => !SYSTEM_FILES.includes(key));

      // 1. Check for content changes in existing files
      const isChanged = relevantInitialKeys.some(fileName => {
        const initialContent = (initialFiles[fileName] || '').trim();
        const currentContent = (currentFiles[fileName] || '').trim();
        return initialContent !== currentContent;
      });

      // 2. Check for new files added by user (ignoring system files)
      // We check if there are any keys in relevantCurrent that are NOT in relevantInitial
      const hasNewFiles = relevantCurrentKeys.some(key => !relevantInitialKeys.includes(key));

      if (!isChanged && !hasNewFiles) {
        setFeedback({
          passed: false,
          message: "### No Changes Detected\n\nYou haven't modified the starter code yet! Please write some code to solve the challenge before checking."
        });
        setIsOpen(true);
        setIsChecking(false);
        return;
      }
    } catch (e) {
      console.warn("Could not verify code changes client-side, proceeding to server check.", e);
    }

    try {
      const result = await submitChallenge(projectId, moduleIndex, lessonIndex, fileContents, lessonCriteria);
      setFeedback({ passed: result.passed, message: result.feedback });
      setIsOpen(true);

      if (result.passed) {
        import('canvas-confetti').then((confetti) => {
          confetti.default({
            particleCount: 100,
            spread: 70,
            origin: { y: 0.6 }
          });
        });
      }
    } catch (error: any) {
      setFeedback({ passed: false, message: `An error occurred: ${error?.message ?? String(error)}` });
      setIsOpen(true);
      console.error('Error submitting challenge:', error);
    } finally {
      setIsChecking(false);
    }
  };

  return (
    <>
      <button
        onClick={handleCheckCode}
        disabled={isChecking}
        className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 shadow-sm hover:shadow-md active:scale-95"
      >
        {isChecking ? <Loader2 className="animate-spin w-4 h-4" /> : <Sparkles size={16} />}
        {isChecking ? 'Reviewing...' : 'Check Code'}
      </button>

      <AnimatePresence>
        {isOpen && feedback && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]"
            >
              {/* Header */}
              <div className={`px-6 py-4 flex items-center justify-between border-b ${feedback.passed ? 'bg-emerald-50 border-emerald-100' : 'bg-rose-50 border-rose-100'}`}>
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${feedback.passed ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'}`}>
                    {feedback.passed ? <CheckCircle2 size={20} /> : <XCircle size={20} />}
                  </div>
                  <div>
                    <h3 className={`text-lg font-bold ${feedback.passed ? 'text-emerald-900' : 'text-rose-900'}`}>
                      {feedback.passed ? 'Challenge Passed!' : 'Needs Improvement'}
                    </h3>
                    <p className={`text-xs font-medium ${feedback.passed ? 'text-emerald-600' : 'text-rose-600'}`}>
                      {feedback.passed ? 'Great job! Here is some feedback.' : 'Don\'t worry, keep trying!'}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setIsOpen(false)}
                  className={`p-2 rounded-full transition-colors ${feedback.passed ? 'hover:bg-emerald-100 text-emerald-500' : 'hover:bg-rose-100 text-rose-500'}`}
                >
                  <X size={20} />
                </button>
              </div>

              {/* Content */}
              <div className="p-6 overflow-y-auto custom-scrollbar">
                <div className="prose prose-sm max-w-none prose-p:text-slate-600 prose-headings:text-slate-800 prose-code:text-indigo-600 prose-code:bg-indigo-50 prose-code:px-1 prose-code:rounded">
                  <Markdown content={feedback.message} variant="lesson" />
                </div>
              </div>

              {/* Footer */}
              <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end">
                <button
                  onClick={() => setIsOpen(false)}
                  className="px-4 py-2 bg-white border border-slate-200 text-slate-700 font-medium rounded-lg hover:bg-slate-50 transition-colors text-sm shadow-sm"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};

export default CheckCodeClientButton;
