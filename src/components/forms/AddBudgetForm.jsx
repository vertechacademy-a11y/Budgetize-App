import { useState, useCallback } from 'react';
import { ChevronDown, Check } from 'lucide-react';
import FormField from '../ui/FormField';
import CategorySelect from '../ui/CategorySelect';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import '../ui/FormField.css';
import '../forms/AddTransactionForm.css';

function validate(fields) {
    const errors = {};
    if (!fields.category) errors.category = 'Please select a category';
    if (!fields.limit || isNaN(parseFloat(fields.limit)) || parseFloat(fields.limit) <= 0)
        errors.limit = 'Enter a monthly limit greater than $0';
    return errors;
}

export default function AddBudgetForm({ onClose }) {
    const { categories, budgets, addBudget } = useData();
    const { toast } = useToast();

    const [category, setCategory] = useState('');
    const [limit, setLimit] = useState('');

    const [touched, setTouched] = useState({});
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);

    const liveErrors = loading ? {} : validate({ category, limit });
    const fieldError = (k) => touched[k] ? liveErrors[k] : undefined;
    const fieldOk = (k) => touched[k] && !liveErrors[k];
    const touch = (k) => setTouched((t) => ({ ...t, [k]: true }));

    // Categories that already have a budget
    const alreadyBudgeted = budgets.map(b => b.category);
    // Exclude income / savings from budgets, and already-budgeted ones
    const available = categories.filter(
        c => c.id !== 'income' && c.id !== 'savings' && !alreadyBudgeted.includes(c.id)
    );

    const handleSubmit = useCallback(async () => {
        setTouched({ category: true, limit: true });
        const errs = validate({ category, limit });
        if (Object.keys(errs).length) return;

        setLoading(true);
        await new Promise(res => setTimeout(res, 500));

        addBudget({
            category,
            limit: parseFloat(limit.replace(/,/g, '')),
            period: 'monthly',
        });

        setLoading(false);
        setSuccess(true);
        toast('Budget created!', 'success', 'Budget added');
        setTimeout(() => onClose?.(), 700);
    }, [category, limit, addBudget, toast, onClose]);

    if (available.length === 0) {
        return (
            <div style={{ textAlign: 'center', padding: '28px 0', color: 'var(--text-secondary)' }}>
                <div style={{ fontSize: '2.5rem', marginBottom: 12 }}>🎉</div>
                <p style={{ fontWeight: 700, color: 'var(--text)', marginBottom: 8 }}>All categories budgeted!</p>
                <p style={{ fontSize: '0.85rem' }}>You've set up budgets for every available category.</p>
            </div>
        );
    }

    return (
        <div>
            {/* ── Category ── */}
            <FormField
                label="Category"
                required
                error={fieldError('category')}
            >
                <CategorySelect
                    categories={available}
                    value={category}
                    onChange={(id) => { setCategory(id); touch('category'); }}
                />
            </FormField>

            {/* ── Monthly Limit ── */}
            <FormField
                label="Monthly Limit"
                required
                error={fieldError('limit')}
                success={fieldOk('limit')}
            >
                <div className="currency-input-wrap">
                    <span className="currency-prefix">$</span>
                    <input
                        className="form-input"
                        type="text"
                        inputMode="decimal"
                        placeholder="0.00"
                        value={limit}
                        onChange={(e) => setLimit(e.target.value.replace(/[^0-9.]/g, ''))}
                        onBlur={() => touch('limit')}
                        style={{ paddingLeft: 28 }}
                    />
                </div>
            </FormField>

            {/* Period (read-only pill) */}
            <div style={{ marginBottom: 20 }}>
                <p className="form-field-label" style={{ marginBottom: 6 }}>Period</p>
                <div style={{
                    display: 'inline-flex', alignItems: 'center', gap: 6,
                    background: 'var(--green-light)', color: 'var(--green-dark)',
                    borderRadius: 'var(--r-full)', padding: '6px 14px',
                    fontSize: '0.8rem', fontWeight: 700
                }}>
                    📅 Monthly
                </div>
            </div>

            {/* ── Submit ── */}
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                <button
                    type="button"
                    className="btn btn-ghost"
                    onClick={onClose}
                    disabled={loading}
                    style={{ borderRadius: 'var(--r-full)', padding: '10px 20px' }}
                >
                    Cancel
                </button>
                <button
                    type="button"
                    className={`btn btn-primary ${success ? 'btn-success-state' : ''}`}
                    onClick={handleSubmit}
                    disabled={loading || success}
                    style={{ borderRadius: 'var(--r-full)', padding: '10px 24px', minWidth: 140 }}
                >
                    {loading ? (
                        <><span className="btn-spinner" /> Saving…</>
                    ) : success ? (
                        <><Check size={15} strokeWidth={3} /> Saved!</>
                    ) : (
                        'Create Budget'
                    )}
                </button>
            </div>
        </div>
    );
}
