import { useState, useRef } from 'react';
import './TransactionRow.css';
import { Pencil, Trash2, Repeat } from 'lucide-react';
import Modal from './Modal';
import BottomSheet from './BottomSheet';
import EditTransactionForm from '../forms/EditTransactionForm';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import { triggerHaptic } from '../../utils/haptics';

export default function TransactionRow({ transaction: tx }) {
    const { getCategoryById, formatCurrency, formatDate } = useData();
    const { toast } = useToast();
    const cat = getCategoryById(tx.category);
    const isIncome = tx.amount > 0 || tx.type === 'income';

    const [editOpen, setEditOpen] = useState(false);

    // Swipe-to-delete state
    const [swipeX, setSwipeX] = useState(0);
    const [isSwiping, setIsSwiping] = useState(false);
    const startX = useRef(0);

    const handleTouchStart = (e) => {
        startX.current = e.touches[0].clientX;
        setIsSwiping(true);
    };

    const handleTouchMove = (e) => {
        if (!isSwiping) return;
        const diff = e.touches[0].clientX - startX.current;
        // Only allow swiping left, clamp at -76px
        if (diff < 0) {
            setSwipeX(Math.max(diff, -76));
        } else {
            setSwipeX(0); // If swiping right, keep closed
        }
    };

    const handleTouchEnd = () => {
        setIsSwiping(false);
        if (swipeX < -40) {
            setSwipeX(-76); // Snap open to reveal delete button
            triggerHaptic('light'); // tactile snap
        } else {
            setSwipeX(0); // Snap shut
        }
    };

    return (
        <div className="tx-row-container">
            {/* Background absolute delete button (revealed on swipe) */}
            <div className="tx-swipe-bg">
                <button
                    className="tx-swipe-delete-btn"
                    onClick={(e) => {
                        e.stopPropagation();
                        setEditOpen(true);
                        setSwipeX(0); // auto-close
                    }}
                    aria-label="Delete transaction"
                >
                    <Trash2 size={18} strokeWidth={2.5} />
                </button>
            </div>

            <div
                className="tx-row"
                style={{
                    '--accent': cat.color,
                    transform: `translateX(${swipeX}px)`,
                    transition: isSwiping ? 'none' : 'transform 0.25s var(--spring)'
                }}
                onTouchStart={handleTouchStart}
                onTouchMove={handleTouchMove}
                onTouchEnd={handleTouchEnd}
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
                        {tx.isRecurring && (
                            <>
                                <span className="tx-sep">·</span>
                                <span className="tx-recurring-badge" title={`${tx.recurringFrequency || 'Monthly'} Recurring`}>
                                    <Repeat size={10} strokeWidth={3} />
                                    {tx.recurringFrequency ? (
                                        tx.recurringFrequency === 'weekly' ? 'Weekly' :
                                            tx.recurringFrequency === 'bi-weekly' ? 'Bi-weekly' :
                                                tx.recurringFrequency === 'monthly' ? 'Monthly' :
                                                    tx.recurringFrequency === 'every-2-months' ? 'Every 2 months' :
                                                        tx.recurringFrequency === 'quarterly' ? 'Quarterly' :
                                                            tx.recurringFrequency === 'yearly' ? 'Yearly' : 'Re-occurs'
                                    ) : 'Monthly'}
                                </span>
                            </>
                        )}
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

                {/* Hover action buttons (Desktop only) */}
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
        </div>
    );
}
