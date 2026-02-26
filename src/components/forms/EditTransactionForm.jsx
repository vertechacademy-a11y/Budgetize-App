import { useState, useCallback } from 'react';
import { TrendingDown, TrendingUp, ChevronDown, Check, Trash2, AlertTriangle, Repeat } from 'lucide-react';
import FormField from '../ui/FormField';
import CategorySelect from '../ui/CategorySelect';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import '../forms/AddTransactionForm.css';
import '../forms/EditTransactionForm.css';
import '../ui/FormField.css';

function validate(fields) {
    const errors = {};
    if (!fields.name.trim()) errors.name = 'Description is required';
    if (!fields.amount || isNaN(parseFloat(fields.amount)) || parseFloat(fields.amount) <= 0)
        errors.amount = 'Enter a valid amount greater than $0';
    if (!fields.category) errors.category = 'Please select a category';
    if (!fields.date) errors.date = 'Date is required';
    return errors;
}

/**
 * EditTransactionForm — pre-filled form for editing an existing transaction.
 *
 * Props:
 *   transaction {object}  — the full transaction object to edit
 *   onClose     {function}
 */
export default function EditTransactionForm({ transaction: tx, onClose }) {
    const { categories, accounts, updateTransaction, deleteTransaction } = useData();
    const { toast } = useToast();

    const isIncome = tx.amount > 0 || tx.type === 'income';

    const [mode, setMode] = useState('edit');  // 'edit' | 'confirm-delete'
    const [type, setType] = useState(isIncome ? 'income' : 'expense');
    const [name, setName] = useState(tx.name || '');
    const [amount, setAmount] = useState(String(Math.abs(tx.amount) || ''));
    const [category, setCategory] = useState(tx.category || '');
    const [date, setDate] = useState(tx.date || '');
    const [account, setAccount] = useState(tx.account ? String(tx.account) : (accounts[0]?.id ? String(accounts[0].id) : ''));
    const [note, setNote] = useState(tx.note || '');
    const [isRecurring, setIsRecurring] = useState(tx.isRecurring || false);
    const [recurringFrequency, setRecurringFrequency] = useState(tx.recurringFrequency || 'monthly');

    const [touched, setTouched] = useState({});
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);

    const liveErrors = loading ? {} : validate({ name, amount, category, date });
    const fieldError = (k) => touched[k] ? liveErrors[k] : undefined;
    const fieldOk = (k) => touched[k] && !liveErrors[k];
    const touch = (k) => setTouched(t => ({ ...t, [k]: true }));

    const handleSave = useCallback(async () => {
        setTouched({ name: true, amount: true, category: true, date: true });
        if (Object.keys(validate({ name, amount, category, date })).length) return;

        setLoading(true);
        await new Promise(r => setTimeout(r, 500));

        const raw = parseFloat(amount.replace(/,/g, ''));
        updateTransaction(tx.id, {
            name: name.trim(),
            amount: type === 'expense' ? -Math.abs(raw) : Math.abs(raw),
            category,
            date,
            account: account ? Number(account) : undefined,
            note: note.trim() || undefined,
            type,
            isRecurring,
            recurringFrequency: isRecurring ? recurringFrequency : null,
        });

        setLoading(false);
        setSuccess(true);
        toast('Transaction updated!', 'success', 'Saved');
        setTimeout(() => onClose?.(), 700);
    }, [name, amount, category, date, account, note, type, tx.id, updateTransaction, toast, onClose]);

    const handleDelete = useCallback(() => {
        deleteTransaction(tx.id);
        toast(`"${tx.name}" deleted`, 'info', 'Deleted');
        onClose?.();
    }, [tx.id, tx.name, deleteTransaction, toast, onClose]);

    const expenseCategories = categories.filter(c => c.id !== 'income' && c.id !== 'savings');
    const incomeCategories = categories.filter(c => c.id === 'income' || c.id === 'savings');
    const shownCategories = type === 'expense' ? expenseCategories : incomeCategories;

    /* ── Delete Confirmation ── */
    if (mode === 'confirm-delete') {
        return (
            <div className="delete-confirm-panel">
                <div className="delete-confirm-icon">
                    <AlertTriangle size={26} strokeWidth={2} />
                </div>
                <p className="delete-confirm-title">Delete transaction?</p>
                <p className="delete-confirm-msg">
                    <span className="delete-confirm-tx-name">"{tx.name}"</span> will be permanently removed.
                    This action cannot be undone.
                </p>
                <div className="delete-confirm-actions">
                    <button
                        className="btn btn-ghost"
                        onClick={() => setMode('edit')}
                        style={{ borderRadius: 'var(--r-full)', padding: '10px 20px' }}
                    >
                        Cancel
                    </button>
                    <button
                        className="btn-danger"
                        onClick={handleDelete}
                    >
                        <Trash2 size={14} strokeWidth={2.5} />
                        Delete
                    </button>
                </div>
            </div>
        );
    }

    /* ── Edit Form ── */
    return (
        <div>
            {/* Type toggle */}
            <div className="tx-type-toggle" role="group" aria-label="Transaction type">
                <button type="button" className={`tx-type-btn ${type === 'expense' ? 'active expense' : ''}`}
                    onClick={() => { setType('expense'); setCategory(''); }}>
                    <TrendingDown size={14} strokeWidth={2.5} /> Expense
                </button>
                <button type="button" className={`tx-type-btn ${type === 'income' ? 'active income' : ''}`}
                    onClick={() => { setType('income'); setCategory(''); }}>
                    <TrendingUp size={14} strokeWidth={2.5} /> Income
                </button>
            </div>

            {/* Name */}
            <FormField label="Description" required error={fieldError('name')} success={fieldOk('name')}>
                <input className="form-input" type="text" placeholder="e.g. Whole Foods, Netflix…"
                    value={name} onChange={e => setName(e.target.value)} onBlur={() => touch('name')} autoFocus />
            </FormField>

            {/* Amount + Date */}
            <div className="tx-form-row">
                <FormField label="Amount" required error={fieldError('amount')} success={fieldOk('amount')}>
                    <div className="currency-input-wrap">
                        <span className="currency-prefix">$</span>
                        <input className="form-input" type="text" inputMode="decimal" placeholder="0.00"
                            value={amount}
                            onChange={e => setAmount(e.target.value.replace(/[^0-9.]/g, ''))}
                            onBlur={() => touch('amount')}
                            style={{ paddingLeft: 28 }} />
                    </div>
                </FormField>
                <FormField label="Date" required error={fieldError('date')} success={fieldOk('date')}>
                    <input className="form-input" type="date" value={date}
                        onChange={e => { setDate(e.target.value); touch('date'); }} />
                </FormField>
            </div>

            {/* Category */}
            <FormField label="Category" required error={fieldError('category')}>
                <CategorySelect categories={shownCategories} value={category}
                    onChange={id => { setCategory(id); touch('category'); }} />
            </FormField>

            {/* Account + Note */}
            <div className="tx-form-row">
                {accounts.length > 0 && (
                    <FormField label="Account">
                        <div className="form-select-wrap">
                            <select className="form-input" value={account} onChange={e => setAccount(e.target.value)}>
                                {accounts.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
                            </select>
                            <ChevronDown size={14} className="form-select-arrow" />
                        </div>
                    </FormField>
                )}
                <FormField label="Note" hint="Optional">
                    <input className="form-input" type="text" placeholder="Add a note…"
                        value={note} onChange={e => setNote(e.target.value)} maxLength={120} />
                </FormField>
            </div>

            {/* ── Recurring Toggle ── */}
            <div style={{ marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '8px', padding: '12px 16px', background: 'var(--surface-2)', borderRadius: 'var(--r-md)', border: '1px solid var(--border)' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div style={{ width: 32, height: 32, borderRadius: 8, background: 'var(--blue-light)', color: 'var(--blue)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <Repeat size={16} strokeWidth={2.5} />
                        </div>
                        <div>
                            <p style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text)' }}>Recurring Transaction</p>
                            <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Repeat this automatically</p>
                        </div>
                    </div>
                    <button
                        type="button"
                        className={`toggle ${isRecurring ? 'on' : ''}`}
                        onClick={() => setIsRecurring(!isRecurring)}
                        role="switch"
                        aria-checked={isRecurring}
                    >
                        <span className="toggle-thumb" />
                    </button>
                </div>
                {isRecurring && (
                    <div className="form-group" style={{ marginTop: 8 }}>
                        <label className="form-label" style={{ fontSize: '0.75rem', marginBottom: 4 }}>Frequency</label>
                        <select
                            className="form-input"
                            value={recurringFrequency}
                            onChange={(e) => setRecurringFrequency(e.target.value)}
                            style={{ height: '36px', fontSize: '0.9rem', padding: '0 10px' }}
                        >
                            <option value="weekly">Weekly</option>
                            <option value="bi-weekly">Bi-weekly</option>
                            <option value="monthly">Monthly</option>
                            <option value="every-2-months">Every 2 months</option>
                            <option value="quarterly">Quarterly</option>
                            <option value="yearly">Yearly</option>
                        </select>
                    </div>
                )}
            </div>

            {/* Actions row: Delete (left) + Cancel / Save (right) */}
            <div style={{ marginTop: 24, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                {/* Delete */}
                <button type="button" onClick={() => setMode('confirm-delete')}
                    style={{
                        display: 'flex', alignItems: 'center', gap: 6,
                        background: 'none', border: 'none', cursor: 'pointer',
                        color: 'var(--red, #E74C3C)', fontSize: '0.8rem', fontWeight: 700,
                        padding: '8px 4px', borderRadius: 'var(--r-sm)',
                        transition: 'opacity 0.15s'
                    }}
                    onMouseEnter={e => e.currentTarget.style.opacity = 0.75}
                    onMouseLeave={e => e.currentTarget.style.opacity = 1}
                >
                    <Trash2 size={13} strokeWidth={2.5} /> Delete
                </button>

                {/* Cancel + Save */}
                <div style={{ display: 'flex', gap: 10 }}>
                    <button type="button" className="btn btn-ghost" onClick={onClose} disabled={loading}
                        style={{ borderRadius: 'var(--r-full)', padding: '10px 20px' }}>
                        Cancel
                    </button>
                    <button type="button"
                        className={`btn btn-primary ${success ? 'btn-success-state' : ''}`}
                        onClick={handleSave} disabled={loading || success}
                        style={{ borderRadius: 'var(--r-full)', padding: '10px 24px', minWidth: 140 }}>
                        {loading ? <><span className="btn-spinner" /> Saving…</>
                            : success ? <><Check size={15} strokeWidth={3} /> Saved!</>
                                : 'Save Changes'}
                    </button>
                </div>
            </div>
        </div>
    );
}
