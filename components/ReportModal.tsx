'use client';

import { useState } from 'react';
import { submitReport } from '@/app/actions/safety';
import { Flag, Loader2, AlertTriangle } from 'lucide-react';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Textarea } from "@/components/ui/textarea"

interface ReportModalProps {
    targetId: string;
    targetType: 'user' | 'project';
    trigger?: React.ReactNode;
}

export function ReportModal({ targetId, targetType, trigger }: ReportModalProps) {
    const [open, setOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [reason, setReason] = useState('');
    const [details, setDetails] = useState('');
    const [success, setSuccess] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        const formData = new FormData();
        formData.append('targetId', targetId);
        formData.append('targetType', targetType);
        formData.append('reason', reason);
        formData.append('details', details);

        const result = await submitReport(formData);

        if (result.success) {
            setSuccess(true);
            setTimeout(() => {
                setOpen(false);
                setSuccess(false);
                setReason('');
                setDetails('');
            }, 2000);
        } else {
            // Handle error (could add toast here)
            console.error(result.error);
        }

        setIsLoading(false);
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                {trigger || (
                    <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-destructive">
                        <Flag className="w-4 h-4 mr-2" />
                        Report
                    </Button>
                )}
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
                {success ? (
                    <div className="flex flex-col items-center justify-center py-8 space-y-4">
                        <div className="w-12 h-12 rounded-full bg-green-100 dark:bg-green-900 flex items-center justify-center text-green-600 dark:text-green-400">
                            <Flag className="w-6 h-6" />
                        </div>
                        <div className="text-center">
                            <h3 className="text-lg font-medium">Report Submitted</h3>
                            <p className="text-sm text-muted-foreground">Thank you for helping keep our community safe.</p>
                        </div>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit}>
                        <DialogHeader>
                            <DialogTitle>Report {targetType === 'user' ? 'User' : 'Content'}</DialogTitle>
                            <DialogDescription>
                                Please select a reason for reporting this content.
                            </DialogDescription>
                        </DialogHeader>
                        <div className="grid gap-4 py-4">
                            <RadioGroup value={reason} onValueChange={setReason} required>
                                <div className="flex items-center space-x-2">
                                    <RadioGroupItem value="spam" id="spam" />
                                    <Label htmlFor="spam">Spam</Label>
                                </div>
                                <div className="flex items-center space-x-2">
                                    <RadioGroupItem value="harassment" id="harassment" />
                                    <Label htmlFor="harassment">Harassment or Hate Speech</Label>
                                </div>
                                <div className="flex items-center space-x-2">
                                    <RadioGroupItem value="inappropriate" id="inappropriate" />
                                    <Label htmlFor="inappropriate">Inappropriate Content</Label>
                                </div>
                                <div className="flex items-center space-x-2">
                                    <RadioGroupItem value="other" id="other" />
                                    <Label htmlFor="other">Other</Label>
                                </div>
                            </RadioGroup>
                            <div className="grid gap-2">
                                <Label htmlFor="details">Additional Details (Optional)</Label>
                                <Textarea
                                    id="details"
                                    value={details}
                                    onChange={(e) => setDetails(e.target.value)}
                                    placeholder="Please provide more context..."
                                />
                            </div>
                        </div>
                        <DialogFooter>
                            <Button type="submit" disabled={isLoading || !reason} variant="destructive">
                                {isLoading ? (
                                    <>
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        Submitting...
                                    </>
                                ) : (
                                    'Submit Report'
                                )}
                            </Button>
                        </DialogFooter>
                    </form>
                )}
            </DialogContent>
        </Dialog>
    );
}
