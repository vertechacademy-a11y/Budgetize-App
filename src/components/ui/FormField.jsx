import { CheckCircle, AlertCircle } from 'lucide-react';
import './FormField.css';

/**
 * FormField — label + input wrapper with animated error/success states.
 *
 * Props:
 *   label    {string}   — field label text
 *   error    {string}   — error message (triggers shake + red border)
 *   success  {boolean}  — shows green checkmark
 *   required {boolean}  — adds red * to label
 *   hint     {string}   — small hint below the field
 *   children {node}     — the actual <input> / <select> / etc.
 */
export default function FormField({ label, error, success, required, hint, children }) {
    const state = error ? 'error' : success ? 'success' : '';

    return (
        <div className={`form-field ${state}`}>
            {label && (
                <label className="form-field-label">
                    {label}
                    {required && <span className="form-field-required" aria-hidden="true">*</span>}
                </label>
            )}

            <div className="form-field-inner">
                {children}
                {success && !error && (
                    <span className="form-field-success-icon" aria-hidden="true">
                        <CheckCircle size={15} strokeWidth={2.5} />
                    </span>
                )}
            </div>

            {error && (
                <p className="form-field-error" role="alert">
                    <AlertCircle size={12} strokeWidth={2.5} />
                    {error}
                </p>
            )}

            {hint && !error && (
                <p className="form-field-hint">{hint}</p>
            )}
        </div>
    );
}
