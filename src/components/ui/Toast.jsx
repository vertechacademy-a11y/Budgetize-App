import { useEffect, useRef, useState } from 'react';
import { CheckCircle, AlertCircle, Info, AlertTriangle, X } from 'lucide-react';
import './Toast.css';

const ICONS = {
    success: CheckCircle,
    error: AlertCircle,
    info: Info,
    warning: AlertTriangle,
};

const TITLES = {
    success: 'Success',
    error: 'Error',
    info: 'Info',
    warning: 'Warning',
};

/**
 * ToastItem — a single toast notification.
 * Exported as named export so ToastContext can import it.
 */
export function ToastItem({ toast, onDismiss }) {
    const { id, message, type = 'info', title, duration = 3500 } = toast;
    const [dismissing, setDismissing] = useState(false);
    const [width, setWidth] = useState(100); // progress bar width %
    const startRef = useRef(null);
    const rafRef = useRef(null);

    const dismiss = () => {
        setDismissing(true);
        setTimeout(() => onDismiss(id), 220);
    };

    // Progress bar countdown
    useEffect(() => {
        startRef.current = Date.now();

        const tick = () => {
            const elapsed = Date.now() - startRef.current;
            const remaining = Math.max(0, 1 - elapsed / duration);
            setWidth(remaining * 100);

            if (remaining > 0) {
                rafRef.current = requestAnimationFrame(tick);
            } else {
                dismiss();
            }
        };

        rafRef.current = requestAnimationFrame(tick);
        return () => {
            cancelAnimationFrame(rafRef.current);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const Icon = ICONS[type] || Info;
    const resolvedTitle = title || TITLES[type];

    return (
        <div className={`toast ${type} ${dismissing ? 'dismissing' : ''}`} role="alert">
            {/* Colored left bar */}
            <div className="toast-bar" />

            {/* Icon */}
            <div className="toast-icon">
                <Icon size={15} strokeWidth={2.5} />
            </div>

            {/* Content */}
            <div className="toast-content">
                {resolvedTitle && <p className="toast-title">{resolvedTitle}</p>}
                {message && <p className="toast-message">{message}</p>}
            </div>

            {/* Close */}
            <button className="toast-close" onClick={dismiss} aria-label="Dismiss notification">
                <X size={13} strokeWidth={2.5} />
            </button>

            {/* Auto-dismiss progress bar */}
            <div
                className="toast-progress"
                style={{ width: `${width}%`, transition: 'width 0.05s linear' }}
            />
        </div>
    );
}

/* Default export for compatibility */
export default ToastItem;
