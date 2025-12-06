"use client";

import { X, CheckCircle, AlertCircle, Info } from "lucide-react";
import { useEffect, useState } from "react";

export type ToastType = "success" | "error" | "info";

export interface ToastProps {
    id: string;
    message: string;
    type: ToastType;
    duration?: number;
    onDismiss: (id: string) => void;
}

export default function Toast({ id, message, type, duration = 5000, onDismiss }: ToastProps) {
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        // Trigger enter animation
        requestAnimationFrame(() => setIsVisible(true));

        if (duration > 0) {
            const timer = setTimeout(() => {
                handleDismiss();
            }, duration);
            return () => clearTimeout(timer);
        }
    }, [duration]);

    const handleDismiss = () => {
        setIsVisible(false);
        // Wait for exit animation
        setTimeout(() => {
            onDismiss(id);
        }, 300);
    };

    const icons = {
        success: <CheckCircle size={18} className="text-emerald-500" />,
        error: <AlertCircle size={18} className="text-red-500" />,
        info: <Info size={18} className="text-blue-500" />
    };

    const bgColors = {
        success: "bg-[#0A0A0A] border-emerald-500/20",
        error: "bg-[#0A0A0A] border-red-500/20",
        info: "bg-[#0A0A0A] border-blue-500/20"
    };

    return (
        <div
            className={`
                pointer-events-auto flex w-full max-w-sm items-center gap-3 rounded-xl border p-4 shadow-2xl shadow-black/50 backdrop-blur-xl transition-all duration-300 ease-out
                ${bgColors[type]}
                ${isVisible ? "translate-y-0 opacity-100 scale-100" : "translate-y-2 opacity-0 scale-95"}
            `}
            role="alert"
        >
            <div className="shrink-0">{icons[type]}</div>
            <p className="flex-1 text-sm font-medium text-white">{message}</p>
            <button
                onClick={handleDismiss}
                className="shrink-0 rounded-lg p-1 text-gray-400 hover:bg-white/10 hover:text-white transition-colors"
            >
                <X size={14} />
            </button>
        </div>
    );
}
