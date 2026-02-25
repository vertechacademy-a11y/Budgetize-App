import { useState, useEffect, useCallback, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import './Modal.css';

/**
 * Universal Modal — renders via React Portal, desktop only.
 * On mobile, use <BottomSheet> instead.
 *
 * Props:
 *   isOpen   {boolean}  — controls visibility
 *   onClose  {function} — called when user wants to close
 *   title    {string}   — header title (optional)
 *   children {node}     — body content
 *   footer   {node}     — footer content (optional, e.g. action buttons)
 *   maxWidth {string}   — CSS max-width override (default '520px')
 */
export default function Modal({ isOpen, onClose, title, children, footer, maxWidth }) {
    const [visible, setVisible] = useState(false);
    const [closing, setClosing] = useState(false);
    const firstFocusRef = useRef(null);

    // Mount / unmount with animation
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
        }, 200);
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

    // Focus first focusable element
    useEffect(() => {
        if (visible && firstFocusRef.current) {
            setTimeout(() => firstFocusRef.current?.focus(), 50);
        }
    }, [visible]);

    if (!visible) return null;

    return createPortal(
        <div
            className={`modal-backdrop ${closing ? 'closing' : ''}`}
            role="dialog"
            aria-modal="true"
            aria-label={title || 'Dialog'}
            onClick={(e) => { if (e.target === e.currentTarget) close(); }}
        >
            <div
                className={`modal-panel ${closing ? 'closing' : ''}`}
                style={maxWidth ? { maxWidth } : undefined}
            >
                {/* Header */}
                {title && (
                    <div className="modal-header">
                        <h2 className="modal-title">{title}</h2>
                        <button
                            className="modal-close-btn"
                            onClick={close}
                            aria-label="Close"
                            ref={firstFocusRef}
                        >
                            <X size={16} strokeWidth={2.5} />
                        </button>
                    </div>
                )}

                {/* Body */}
                <div className="modal-body">
                    {children}
                </div>

                {/* Footer (optional) */}
                {footer && (
                    <div className="modal-footer">
                        {footer}
                    </div>
                )}
            </div>
        </div>,
        document.body
    );
}
