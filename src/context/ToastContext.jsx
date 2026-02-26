import React, { createContext, useContext, useState, useCallback, useRef } from 'react';
import { triggerHaptic } from '../utils/haptics';

const ToastContext = createContext(null);

/**
 * ToastProvider — wraps the app at root level.
 * Manages queue of toasts with auto-dismiss.
 */
export function ToastProvider({ children }) {
    const [toasts, setToasts] = useState([]);
    const idRef = useRef(0);

    /**
     * Show a toast.
     * @param {string} message  — Main message text
     * @param {'success'|'error'|'info'|'warning'} type
     * @param {string} [title]  — Optional bold title above message
     * @param {number} [duration] — Auto-dismiss ms (default 3500)
     */
    const toast = useCallback((message, type = 'info', title = '', duration = 3500) => {
        const id = ++idRef.current;
        setToasts((prev) => [...prev, { id, message, type, title, duration }]);

        // Phase 5: Haptic Feedback
        if (type === 'success') triggerHaptic('success');
        else if (type === 'error') triggerHaptic('error');
        else triggerHaptic('light');

        return id;
    }, []);

    const dismiss = useCallback((id) => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
    }, []);

    return (
        <ToastContext.Provider value={{ toast, dismiss }}>
            {children}
            <ToastStack toasts={toasts} onDismiss={dismiss} />
        </ToastContext.Provider>
    );
}

export function useToast() {
    const ctx = useContext(ToastContext);
    if (!ctx) throw new Error('useToast must be used within a ToastProvider');
    return ctx;
}

/* ── Internal Toast Stack renderer ── */
import { ToastItem } from '../components/ui/Toast';

function ToastStack({ toasts, onDismiss }) {
    if (!toasts.length) return null;
    return (
        <div className="toast-stack" aria-live="polite" aria-atomic="false">
            {toasts.map((t) => (
                <ToastItem key={t.id} toast={t} onDismiss={onDismiss} />
            ))}
        </div>
    );
}
