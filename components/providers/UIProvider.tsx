"use client";

import React, { createContext, useContext, useState, useCallback, ReactNode } from "react";
import Toast, { ToastType } from "../ui/Toast";
import ConfirmModal from "../ui/ConfirmModal";

interface ToastMessage {
    id: string;
    message: string;
    type: ToastType;
    duration?: number;
}

interface ConfirmOptions {
    title: string;
    description: string;
    confirmText?: string;
    cancelText?: string;
    variant?: "danger" | "warning" | "info";
    onConfirm: () => Promise<void> | void;
}

interface UIContextType {
    toast: (message: string, type?: ToastType, duration?: number) => void;
    confirm: (options: ConfirmOptions) => void;
}

const UIContext = createContext<UIContextType | undefined>(undefined);

export function UIProvider({ children }: { children: ReactNode }) {
    // Toast State
    const [toasts, setToasts] = useState<ToastMessage[]>([]);

    const toast = useCallback((message: string, type: ToastType = "info", duration = 5000) => {
        const id = Math.random().toString(36).substring(2, 9);
        setToasts((prev) => [...prev, { id, message, type, duration }]);
    }, []);

    const dismissToast = useCallback((id: string) => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
    }, []);

    // Confirm Modal State
    const [confirmState, setConfirmState] = useState<{
        isOpen: boolean;
        isLoading: boolean;
        options: ConfirmOptions | null;
    }>({
        isOpen: false,
        isLoading: false,
        options: null,
    });

    const confirm = useCallback((options: ConfirmOptions) => {
        setConfirmState({
            isOpen: true,
            isLoading: false,
            options,
        });
    }, []);

    const handleConfirm = async () => {
        if (!confirmState.options) return;

        setConfirmState((prev) => ({ ...prev, isLoading: true }));
        try {
            await confirmState.options.onConfirm();
            setConfirmState((prev) => ({ ...prev, isOpen: false, options: null }));
        } catch (error) {
            console.error("Confirmation action failed:", error);
            toast("Action failed. Please try again.", "error");
            setConfirmState((prev) => ({ ...prev, isLoading: false })); // Keep open on error? Or close? Let's keep open for retry or manual close
        } finally {
            // If successful, it closes. If error, we stopped loading.
            // Actually, usually we want to close on success.
        }
    };

    const handleCancel = () => {
        setConfirmState({
            isOpen: false,
            isLoading: false,
            options: null,
        });
    };

    return (
        <UIContext.Provider value={{ toast, confirm }}>
            {children}

            {/* Toast Container */}
            <div className="fixed bottom-0 right-0 z-[100] flex flex-col gap-2 p-4 sm:bottom-auto sm:top-0 sm:flex-col-reverse pointer-events-none">
                {toasts.map((t) => (
                    <Toast
                        key={t.id}
                        id={t.id}
                        message={t.message}
                        type={t.type}
                        duration={t.duration}
                        onDismiss={dismissToast}
                    />
                ))}
            </div>

            {/* Global Confirm Modal */}
            {confirmState.options && (
                <ConfirmModal
                    isOpen={confirmState.isOpen}
                    onClose={handleCancel}
                    onConfirm={handleConfirm}
                    title={confirmState.options.title}
                    description={confirmState.options.description}
                    confirmText={confirmState.options.confirmText || "Confirm"}
                    cancelText={confirmState.options.cancelText || "Cancel"}
                    variant={confirmState.options.variant || "warning"}
                    isLoading={confirmState.isLoading}
                />
            )}
        </UIContext.Provider>
    );
}

export function useUI() {
    const context = useContext(UIContext);
    if (context === undefined) {
        // Check if we're on the server or during hydration
        if (typeof window === 'undefined') {
            throw new Error("useUI must be used within a UIProvider (context not available on server)");
        }
        throw new Error("useUI must be used within a UIProvider");
    }
    return context;
}

// Helper hooks for convenience
export function useToast() {
    const { toast } = useUI();
    return toast;
}

export function useConfirm() {
    const { confirm } = useUI();
    return confirm;
}
