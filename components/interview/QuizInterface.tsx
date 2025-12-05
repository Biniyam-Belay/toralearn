'use client';

import React, { useState, useEffect } from 'react';
import { Challenge, QuizQuestion } from '@/lib/interview-data';
import Quiz from '@/components/gen-ui/Quiz';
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
        <div className="min-h-screen bg-[#050505] text-white flex flex-col font-sans">
            {/* Top Bar */}
            <header className="h-16 border-b border-white/10 bg-[#0A0A0A] flex items-center px-6 shrink-0 z-50 justify-between">
                <Link href={`/interview/${trackId}`} className="flex items-center gap-2 text-sm font-medium text-gray-400 hover:text-white transition-colors group">
                    <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center group-hover:bg-white/10 transition-colors">
                        <ChevronLeft size={18} />
                    </div>
                    <span>Exit Quiz</span>
                </Link>
                
                <div className="flex flex-col items-center">
                    <span className="text-xs font-medium text-gray-500 uppercase tracking-widest">Progress</span>
                    <div className="flex items-center gap-1 mt-1">
                        {questions.map((_, idx) => (
                            <div 
                                key={idx} 
                                className={`h-1.5 w-6 rounded-full transition-colors ${
                                    idx < currentQuestionIndex ? 'bg-emerald-500' : 
                                    idx === currentQuestionIndex ? 'bg-white' : 'bg-white/10'
                                }`} 
                            />
                        ))}
                    </div>
                </div>

                <div className="w-24 text-right">
                     {status === 'completed' && (
                        <span className="px-2 py-1 rounded bg-emerald-500/10 text-emerald-500 text-xs font-bold border border-emerald-500/20 inline-flex items-center gap-1">
                            Completed
                        </span>
                    )}
                </div>
            </header>

            {/* Quiz Area */}
            <main className="flex-1 flex flex-col items-center justify-center p-6 relative overflow-hidden">
                {/* Background Glow */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#FF4D29] rounded-full blur-[120px] opacity-[0.05] pointer-events-none" />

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
                <DialogContent className="bg-[#0A0A0A] border-white/10 text-white sm:max-w-md text-center">
                    <DialogHeader>
                        <DialogTitle className="text-2xl font-bold text-white flex flex-col items-center gap-4 mb-2">
                            {passed ? (
                                <>
                                    <div className="w-16 h-16 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-500 mb-2 border border-emerald-500/20">
                                        <Trophy size={32} />
                                    </div>
                                    Quiz Passed!
                                </>
                            ) : (
                                <>
                                    <div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center text-red-500 mb-2 border border-red-500/20">
                                        <AlertTriangle size={32} />
                                    </div>
                                    Keep Practicing
                                </>
                            )}
                        </DialogTitle>
                        <DialogDescription className="text-gray-400 text-base">
                            You scored <span className="text-white font-bold">{score}</span> out of <span className="text-white font-bold">{questions.length}</span>.
                            {passed ? " You've earned 30 XP!" : " You need 70% to pass."}
                        </DialogDescription>
                    </DialogHeader>
                    
                    {passed && <div className="absolute inset-0 pointer-events-none"><Confetti /></div>}

                    <DialogFooter className="mt-6 flex-col sm:flex-col gap-2">
                        <Link href={`/interview/${trackId}`} className="w-full">
                            <Button className="w-full bg-white text-black hover:bg-gray-200">
                                Back to Challenges
                            </Button>
                        </Link>
                        {!passed && (
                            <Button variant="ghost" onClick={() => window.location.reload()} className="w-full">
                                Try Again
                            </Button>
                        )}
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
