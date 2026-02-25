import { useState, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import './BottomSheet.css';

/**
 * Mobile BottomSheet — shown only on ≤768px.
 * On desktop, use <Modal> instead.
 *
 * Props:
 *   isOpen   {boolean}  — controls visibility
 *   onClose  {function} — called when user wants to close
 *   title    {string}   — header title (optional)
 *   children {node}     — body content
 *   footer   {node}     — footer content (optional)
 */
export default function BottomSheet({ isOpen, onClose, title, children, footer }) {
    const [visible, setVisible] = useState(false);
    const [closing, setClosing] = useState(false);

    useEffect(() => {
        if (isOpen) {
            setVisible(true);
            setClosing(false);
        }
    }, [isOpen]);

    const close = useCallback(() => {
        setClosing(true);
        setTimeout(() => {
            setVisible(false);
            setClosing(false);
            onClose?.();
        }, 220);
    }, [onClose]);

    // Escape key
    useEffect(() => {
        if (!visible) return;
        const handler = (e) => { if (e.key === 'Escape') close(); };
        window.addEventListener('keydown', handler);
        return () => window.removeEventListener('keydown', handler);
    }, [visible, close]);

    // Body scroll lock
    useEffect(() => {
        if (visible) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
        return () => { document.body.style.overflow = ''; };
    }, [visible]);

    if (!visible) return null;

    return createPortal(
        <div
            className={`sheet-backdrop ${closing ? 'closing' : ''}`}
            role="dialog"
            aria-modal="true"
            aria-label={title || 'Dialog'}
            onClick={(e) => { if (e.target === e.currentTarget) close(); }}
        >
            <div className={`sheet-panel ${closing ? 'closing' : ''}`}>
                {/* Drag handle */}
                <div className="sheet-handle" aria-hidden="true" />

                {/* Header */}
                {title && (
                    <div className="sheet-header">
                        <h2 className="sheet-title">{title}</h2>
                        <button
                            className="sheet-close-btn"
                            onClick={close}
                            aria-label="Close"
                        >
                            <X size={16} strokeWidth={2.5} />
                        </button>
                    </div>
                )}

                {/* Body */}
                <div className="sheet-body">
                    {children}
                </div>

                {/* Footer */}
                {footer && (
                    <div className="sheet-footer">
                        {footer}
                    </div>
                )}
            </div>
        </div>,
        document.body
    );
}
