'use client';

import React, { useState, useEffect } from 'react';
import { Challenge, QuizQuestion } from '@/lib/interview-data';
import { Quiz } from '@/components/gen-ui/Quiz';
import { ChevronLeft, Trophy, AlertTriangle } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { submitInterviewQuiz, getInterviewStatus } from '@/app/actions/interview';
import Confetti from '@/components/gen-ui/Confetti';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';

export default function QuizInterface({ challenge, trackId }: { challenge: Challenge, trackId: string }) {
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [score, setScore] = useState(0);
    const [showResult, setShowResult] = useState(false);
    const [status, setStatus] = useState<'completed' | null>(null);
    const [passed, setPassed] = useState(false);

    const questions = challenge.quizQuestions || [];
    const currentQuestion = questions[currentQuestionIndex];

    useEffect(() => {
        getInterviewStatus(challenge.id).then(res => {
            if (res.status === 'completed') setStatus('completed');
        });
    }, [challenge.id]);

    const handleAnswer = (isCorrect: boolean) => {
        if (isCorrect) {
            setScore(prev => prev + 1);
        }
        // No longer automatically advancing
    };

    const handleNext = () => {
        if (currentQuestionIndex < questions.length - 1) {
            setCurrentQuestionIndex(prev => prev + 1);
        } else {
            finishQuiz(score);
        }
    };

    const finishQuiz = async (finalScore: number) => {
        const result = await submitInterviewQuiz(challenge.id, finalScore, questions.length);
        setPassed(result.passed || false);
        setShowResult(true);
        if (result.passed) {
            setStatus('completed');
        }
    };

    if (!currentQuestion) return <div>No questions found.</div>;

    return (
        <div className="min-h-screen bg-[var(--background)] text-[#111] flex flex-col font-sans selection:bg-[#CCFF00]/40 selection:text-[#111]">
            {/* Top Bar */}
            <header className="h-16 border-b border-black/[0.04] bg-white flex items-center px-6 shrink-0 z-50 justify-between shadow-sm">
                <Link href={`/interview/${trackId}`} className="flex items-center gap-2 text-[12px] font-bold text-[#111]/40 hover:text-[#111] transition-colors group uppercase tracking-widest">
                    <div className="w-8 h-8 rounded-lg bg-black/[0.02] border border-black/[0.04] flex items-center justify-center group-hover:bg-black/[0.04] transition-colors">
                        <ChevronLeft size={16} />
                    </div>
                    <span>Exit Quiz</span>
                </Link>

                <div className="flex flex-col items-center">
                    <span className="text-[10px] font-bold text-[#111]/40 uppercase tracking-widest">Progress</span>
                    <div className="flex items-center gap-1.5 mt-2">
                        {questions.map((_, idx) => (
                            <div
                                key={idx}
                                className={`h-1.5 w-6 rounded-full transition-colors ${idx < currentQuestionIndex ? 'bg-[#111]' :
                                        idx === currentQuestionIndex ? 'bg-[#CCFF00]' : 'bg-black/[0.04]'
                                    }`}
                            />
                        ))}
                    </div>
                </div>

                <div className="w-24 text-right">
                    {status === 'completed' && (
                        <span className="px-3 py-1 rounded-[4px] bg-[#CCFF00]/20 text-[#111] text-[10px] font-bold uppercase tracking-widest border border-[#CCFF00]/40 inline-flex items-center gap-1">
                            Completed
                        </span>
                    )}
                </div>
            </header>

            {/* Quiz Area */}
            <main className="flex-1 flex flex-col items-center justify-center p-6 relative overflow-hidden">
                <div className="w-full max-w-6xl z-10">
                    <Quiz
                        key={currentQuestion.id} // Force re-mount on question change
                        index={currentQuestionIndex}
                        question={currentQuestion.question}
                        options={currentQuestion.options}
                        answer={currentQuestion.answer}
                        explanation={currentQuestion.explanation}
                        onAnswer={handleAnswer}
                        onNext={handleNext}
                        isLastQuestion={currentQuestionIndex === questions.length - 1}
                    />
                </div>
            </main>

            {/* Result Dialog */}
            <Dialog open={showResult} onOpenChange={setShowResult}>
                <DialogContent className="bg-white border-black/[0.04] text-[#111] sm:max-w-md text-center rounded-[2rem] p-8 shadow-2xl">
                    <DialogHeader>
                        <DialogTitle className="text-3xl font-bold tracking-tight text-[#111] flex flex-col items-center gap-4 mb-2">
                            {passed ? (
                                <>
                                    <div className="w-16 h-16 rounded-[1rem] bg-[#CCFF00]/20 flex items-center justify-center text-[#111] mb-2 border border-[#CCFF00]/40">
                                        <Trophy size={32} />
                                    </div>
                                    Quiz Passed!
                                </>
                            ) : (
                                <>
                                    <div className="w-16 h-16 rounded-[1rem] bg-rose-50 flex items-center justify-center text-rose-500 mb-2 border border-rose-100">
                                        <AlertTriangle size={32} />
                                    </div>
                                    Keep Practicing
                                </>
                            )}
                        </DialogTitle>
                        <DialogDescription className="text-[#111]/60 text-[15px] font-medium leading-relaxed">
                            You scored <span className="text-[#111] font-bold">{score}</span> out of <span className="text-[#111] font-bold">{questions.length}</span>.
                            {passed ? " You've earned 30 XP!" : " You need 70% to pass."}
                        </DialogDescription>
                    </DialogHeader>

                    {passed && <div className="absolute inset-0 pointer-events-none"><Confetti /></div>}

                    <DialogFooter className="mt-8 flex-col sm:flex-col gap-3">
                        <Link href={`/interview/${trackId}`} className="w-full">
                            <Button className="w-full bg-[#111] text-white hover:bg-[#333] h-12 rounded-full font-bold text-[14px]">
                                Back to Challenges
                            </Button>
                        </Link>
                        {!passed && (
                            <Button variant="ghost" onClick={() => window.location.reload()} className="w-full text-[#111]/70 hover:text-[#111] hover:bg-black/[0.04] h-12 rounded-full font-bold text-[14px]">
                                Try Again
                            </Button>
                        )}
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
