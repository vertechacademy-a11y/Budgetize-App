import { useState } from 'react';
import './TransactionRow.css';
import { Pencil, Trash2 } from 'lucide-react';
import Modal from './Modal';
import BottomSheet from './BottomSheet';
import EditTransactionForm from '../forms/EditTransactionForm';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';

export default function TransactionRow({ transaction: tx }) {
    const { getCategoryById, formatCurrency, formatDate, deleteTransaction } = useData();
    const { toast } = useToast();
    const cat = getCategoryById(tx.category);
    const isIncome = tx.amount > 0 || tx.type === 'income';

    const [editOpen, setEditOpen] = useState(false);

    return (
        <>
            <div
                className="tx-row"
                style={{ '--accent': cat.color }}
            >
                {/* Left accent bar (hover reveal) */}
                <div className="tx-hover-bar" aria-hidden="true" />

                {/* Icon */}
                <div
                    className="tx-icon"
                    style={{ background: cat.bgColor, color: cat.color }}
                    aria-hidden="true"
                >
                    <span style={{ fontSize: '1.1rem', lineHeight: 1 }}>{cat.emoji || '💳'}</span>
                </div>

                {/* Details */}
                <div className="tx-details">
                    <p className="tx-name">{tx.name}</p>
                    <div className="tx-meta">
                        <span className="tx-category-dot" style={{ background: cat.color }} />
                        <span className="tx-category">{cat.name}</span>
                        <span className="tx-sep">·</span>
                        <span className="tx-date">{formatDate(tx.date)}</span>
                        {tx.account && <span className="tx-account-tag">{tx.account}</span>}
                    </div>
                </div>

                {/* Amount */}
                <div className="tx-amount-col">
                    <p className={`tx-amount ${isIncome ? 'income' : 'expense'}`}>
                        {isIncome ? '+' : '-'}{formatCurrency(Math.abs(tx.amount))}
                    </p>
                    <span className={`tx-type-badge ${isIncome ? 'income' : 'expense'}`}>
                        {isIncome ? 'Income' : 'Expense'}
                    </span>
                </div>

                {/* Hover action buttons */}
                <div className="tx-actions" aria-label="Transaction actions">
                    <button
                        className="tx-action-btn edit"
                        aria-label="Edit transaction"
                        onClick={(e) => { e.stopPropagation(); setEditOpen(true); }}
                        title="Edit"
                    >
                        <Pencil size={13} strokeWidth={2.5} />
                    </button>
                    <button
                        className="tx-action-btn delete"
                        aria-label="Delete transaction"
                        onClick={(e) => {
                            e.stopPropagation();
                            // Quick delete without confirmation on the row level
                            // Full confirm is inside EditTransactionForm
                            setEditOpen(true); // open edit form's delete tab
                        }}
                        title="Delete"
                    >
                        <Trash2 size={13} strokeWidth={2.5} />
                    </button>
                </div>
            </div>

            {/* Edit Modal (desktop) */}
            <Modal isOpen={editOpen} onClose={() => setEditOpen(false)} title="Edit Transaction">
                <EditTransactionForm transaction={tx} onClose={() => setEditOpen(false)} />
            </Modal>

            {/* Edit BottomSheet (mobile) */}
            <BottomSheet isOpen={editOpen} onClose={() => setEditOpen(false)} title="Edit Transaction">
                <EditTransactionForm transaction={tx} onClose={() => setEditOpen(false)} />
            </BottomSheet>
        </>
    );
}
