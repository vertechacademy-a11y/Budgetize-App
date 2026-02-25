import { useState, useCallback } from 'react';
import { TrendingDown, TrendingUp, ChevronDown, Check } from 'lucide-react';
import FormField from '../ui/FormField';
import CategorySelect from '../ui/CategorySelect';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import './AddTransactionForm.css';
import '../ui/FormField.css';

function today() {
    return new Date().toISOString().split('T')[0];
}

function validate(fields) {
    const errors = {};
    if (!fields.name.trim()) errors.name = 'Transaction name is required';
    if (!fields.amount || isNaN(parseFloat(fields.amount)) || parseFloat(fields.amount) <= 0)
        errors.amount = 'Enter a valid amount greater than $0';
    if (!fields.category) errors.category = 'Please select a category';
    if (!fields.date) errors.date = 'Date is required';
    return errors;
}

export default function AddTransactionForm({ onClose }) {
    const { categories, accounts, addTransaction } = useData();
    const { toast } = useToast();

    const [type, setType] = useState('expense');
    const [name, setName] = useState('');
    const [amount, setAmount] = useState('');
    const [category, setCategory] = useState('');
    const [date, setDate] = useState(today());
    const [account, setAccount] = useState(accounts[0]?.id ?? '');
    const [note, setNote] = useState('');

    const [errors, setErrors] = useState({});
    const [touched, setTouched] = useState({});
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);

    // live validation on touched fields
    const liveErrors = loading ? {} : validate({ name, amount, category, date });

    const fieldError = (key) => touched[key] ? liveErrors[key] : undefined;
    const fieldOk = (key) => touched[key] && !liveErrors[key];

    const touch = (key) => setTouched((t) => ({ ...t, [key]: true }));

    const handleSubmit = useCallback(async () => {
        // Touch all required fields
        setTouched({ name: true, amount: true, category: true, date: true });
        const errs = validate({ name, amount, category, date });
        if (Object.keys(errs).length) {
            setErrors(errs);
            return;
        }

        setLoading(true);
        // simulate 600ms save
        await new Promise((res) => setTimeout(res, 600));

        const rawAmount = parseFloat(amount.replace(/,/g, ''));
        addTransaction({
            name: name.trim(),
            amount: type === 'expense' ? -Math.abs(rawAmount) : Math.abs(rawAmount),
            category,
            date,
            account: account ? Number(account) : undefined,
            note: note.trim() || undefined,
            type,
        });

        setLoading(false);
        setSuccess(true);

        toast('Transaction added successfully!', 'success', 'All done');

        setTimeout(() => {
            onClose?.();
        }, 700);
    }, [name, amount, category, date, account, note, type, addTransaction, toast, onClose]);

    const expenseCategories = categories.filter(c => c.id !== 'income' && c.id !== 'savings');
    const incomeCategories = categories.filter(c => c.id === 'income' || c.id === 'savings');
    const shownCategories = type === 'expense' ? expenseCategories : incomeCategories;

    return (
        <div>
            {/* ── Type Toggle ── */}
            <div className="tx-type-toggle" role="group" aria-label="Transaction type">
                <button
                    type="button"
                    className={`tx-type-btn ${type === 'expense' ? 'active expense' : ''}`}
                    onClick={() => { setType('expense'); setCategory(''); }}
                >
                    <TrendingDown size={14} strokeWidth={2.5} />
                    Expense
                </button>
                <button
                    type="button"
                    className={`tx-type-btn ${type === 'income' ? 'active income' : ''}`}
                    onClick={() => { setType('income'); setCategory(''); }}
                >
                    <TrendingUp size={14} strokeWidth={2.5} />
                    Income
                </button>
            </div>

            {/* ── Name ── */}
            <FormField
                label="Description"
                required
                error={fieldError('name')}
                success={fieldOk('name')}
            >
                <input
                    className="form-input"
                    type="text"
                    placeholder="e.g. Whole Foods, Netflix…"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    onBlur={() => touch('name')}
                    autoFocus
                />
            </FormField>

            {/* ── Amount + Date row ── */}
            <div className="tx-form-row">
                <FormField
                    label="Amount"
                    required
                    error={fieldError('amount')}
                    success={fieldOk('amount')}
                >
                    <div className="currency-input-wrap">
                        <span className="currency-prefix">$</span>
                        <input
                            className="form-input"
                            type="text"
                            inputMode="decimal"
                            placeholder="0.00"
                            value={amount}
                            onChange={(e) => {
                                const raw = e.target.value.replace(/[^0-9.]/g, '');
                                setAmount(raw);
                            }}
                            onBlur={() => touch('amount')}
                            style={{ paddingLeft: 28 }}
                        />
                    </div>
                </FormField>

                <FormField
                    label="Date"
                    required
                    error={fieldError('date')}
                    success={fieldOk('date')}
                >
                    <input
                        className="form-input"
                        type="date"
                        value={date}
                        max={today()}
                        onChange={(e) => { setDate(e.target.value); touch('date'); }}
                    />
                </FormField>
            </div>

            {/* ── Category ── */}
            <FormField
                label="Category"
                required
                error={fieldError('category')}
            >
                <CategorySelect
                    categories={shownCategories}
                    value={category}
                    onChange={(id) => { setCategory(id); touch('category'); }}
                />
            </FormField>

            {/* ── Account + Note row ── */}
            <div className="tx-form-row">
                {accounts.length > 0 && (
                    <FormField label="Account">
                        <div className="form-select-wrap">
                            <select
                                className="form-input"
                                value={account}
                                onChange={(e) => setAccount(e.target.value)}
                            >
                                {accounts.map(a => (
                                    <option key={a.id} value={a.id}>{a.name}</option>
                                ))}
                            </select>
                            <ChevronDown size={14} className="form-select-arrow" />
                        </div>
                    </FormField>
                )}

                <FormField label="Note" hint="Optional">
                    <input
                        className="form-input"
                        type="text"
                        placeholder="Add a note…"
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        maxLength={120}
                    />
                </FormField>
            </div>

            {/* ── Submit ── */}
            <div style={{ marginTop: 24, display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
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
                    style={{ borderRadius: 'var(--r-full)', padding: '10px 24px', minWidth: 160 }}
                >
                    {loading ? (
                        <>
                            <span className="btn-spinner" />
                            Saving…
                        </>
                    ) : success ? (
                        <>
                            <Check size={15} strokeWidth={3} />
                            Saved!
                        </>
                    ) : (
                        'Save Transaction'
                    )}
                </button>
            </div>
        </div>
    );
}
