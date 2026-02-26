import './Transactions.css';
import { useState, useMemo } from 'react';
import { Search, Download, Plus, ArrowUpDown, ChevronDown } from 'lucide-react';
import TransactionRow from '../components/ui/TransactionRow';
import Modal from '../components/ui/Modal';
import BottomSheet from '../components/ui/BottomSheet';
import AddTransactionForm from '../components/forms/AddTransactionForm';
import { useData } from '../context/DataContext';
import { useOverlay } from '../hooks/useOverlay';

const SORT_OPTIONS = [
    { value: 'date-desc', label: 'Date (Newest)' },
    { value: 'date-asc', label: 'Date (Oldest)' },
    { value: 'amount-desc', label: 'Amount (High → Low)' },
    { value: 'amount-asc', label: 'Amount (Low → High)' },
    { value: 'name-asc', label: 'Name (A → Z)' },
    { value: 'category-asc', label: 'Category (A → Z)' },
];

export default function Transactions() {
    const { transactions, getCategoryById, categories } = useData();
    const addTxOverlay = useOverlay();
    const [search, setSearch] = useState('');
    const [activeCategory, setActiveCategory] = useState('all');
    const [sortKey, setSortKey] = useState('date-desc');
    const [sortOpen, setSortOpen] = useState(false);

    const activeSort = SORT_OPTIONS.find(o => o.value === sortKey);

    const filtered = useMemo(() => {
        let list = transactions.filter((tx) => {
            const matchSearch =
                tx.name?.toLowerCase().includes(search.toLowerCase()) ||
                getCategoryById(tx.category).name.toLowerCase().includes(search.toLowerCase());
            const matchCat = activeCategory === 'all' || tx.category === activeCategory;
            return matchSearch && matchCat;
        });

        // Apply sort
        list = [...list].sort((a, b) => {
            switch (sortKey) {
                case 'date-desc': return new Date(b.date) - new Date(a.date);
                case 'date-asc': return new Date(a.date) - new Date(b.date);
                case 'amount-desc': return Math.abs(b.amount) - Math.abs(a.amount);
                case 'amount-asc': return Math.abs(a.amount) - Math.abs(b.amount);
                case 'name-asc': return (a.name || '').localeCompare(b.name || '');
                case 'category-asc': return getCategoryById(a.category).name.localeCompare(getCategoryById(b.category).name);
                default: return 0;
            }
        });

        return list;
    }, [transactions, search, activeCategory, sortKey, getCategoryById]);

    /* Group by date (only for date sorts) */
    const showGroups = sortKey.startsWith('date');
    const grouped = {};
    filtered.forEach((tx) => {
        const groupKey = showGroups
            ? new Date(tx.date).toLocaleDateString('en-US', {
                weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
            })
            : activeSort.label; // Single group showing sort label
        if (!grouped[groupKey]) grouped[groupKey] = [];
        grouped[groupKey].push(tx);
    });

    return (
        <div className="transactions-page">
            {/* ── Header ── */}
            <div className="page-header">
                <div>
                    <h1 className="page-title">Transactions</h1>
                    <p className="page-subtitle">{filtered.length} transactions found</p>
                </div>
                <div style={{ display: 'flex', gap: 12 }}>
                    <button className="btn btn-ghost" style={{ border: '1.5px solid var(--border)', borderRadius: 'var(--r-full)', padding: '9px 18px' }}>
                        <Download size={14} /> Export
                    </button>
                    <button className="btn btn-primary" onClick={addTxOverlay.open}>
                        <Plus size={14} strokeWidth={2.5} /> Add Transaction
                    </button>
                </div>
            </div>

            {/* ── Search + Sort bar ── */}
            <div className="tx-search-wrap">
                <div className="input-group" style={{ flex: 1, minWidth: '200px' }}>
                    <Search size={16} className="input-icon" />
                    <input
                        className="input has-icon tx-search"
                        type="text"
                        placeholder="Search transactions..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>

                {/* Sort dropdown */}
                <div style={{ position: 'relative', flexShrink: 0 }}>
                    <button
                        id="tx-sort-btn"
                        className="btn btn-ghost"
                        style={{
                            border: '1.5px solid var(--border)',
                            borderRadius: 'var(--r-full)',
                            padding: '9px 16px',
                            display: 'flex', alignItems: 'center', gap: 7,
                            fontSize: '0.83rem', fontWeight: 600,
                            whiteSpace: 'nowrap',
                            background: sortKey !== 'date-desc' ? 'var(--accent-subtle, rgba(46,204,113,0.08))' : undefined,
                            borderColor: sortKey !== 'date-desc' ? 'var(--accent)' : undefined,
                            color: sortKey !== 'date-desc' ? 'var(--accent)' : undefined,
                        }}
                        onClick={() => setSortOpen(o => !o)}
                        aria-haspopup="listbox"
                        aria-expanded={sortOpen}
                    >
                        <ArrowUpDown size={13} strokeWidth={2.5} />
                        {activeSort.label}
                        <ChevronDown size={13} strokeWidth={2.5}
                            style={{ transform: sortOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.18s' }} />
                    </button>

                    {sortOpen && (
                        <>
                            {/* Click-away backdrop */}
                            <div style={{ position: 'fixed', inset: 0, zIndex: 98 }} onClick={() => setSortOpen(false)} />
                            <div
                                role="listbox"
                                style={{
                                    position: 'absolute', top: 'calc(100% + 8px)', right: 0,
                                    background: 'var(--surface)', border: '1px solid var(--border)',
                                    borderRadius: 'var(--r-md)', boxShadow: 'var(--shadow-lg)',
                                    zIndex: 99, minWidth: 210, padding: '4px 0',
                                    animation: 'fadeSlideDown 0.15s ease',
                                }}
                            >
                                {SORT_OPTIONS.map(opt => (
                                    <button
                                        key={opt.value}
                                        role="option"
                                        aria-selected={sortKey === opt.value}
                                        style={{
                                            display: 'block', width: '100%', textAlign: 'left',
                                            padding: '9px 16px', background: 'none', border: 'none',
                                            fontSize: '0.85rem', cursor: 'pointer',
                                            fontWeight: sortKey === opt.value ? 700 : 400,
                                            color: sortKey === opt.value ? 'var(--accent)' : 'var(--text)',
                                            borderLeft: sortKey === opt.value ? '3px solid var(--accent)' : '3px solid transparent',
                                            transition: 'background 0.12s',
                                        }}
                                        onMouseEnter={e => e.currentTarget.style.background = 'var(--surface-2)'}
                                        onMouseLeave={e => e.currentTarget.style.background = 'none'}
                                        onClick={() => { setSortKey(opt.value); setSortOpen(false); }}
                                    >
                                        {opt.label}
                                    </button>
                                ))}
                            </div>
                        </>
                    )}
                </div>
            </div>

            {/* ── Category Chips ── */}
            <div className="tx-filters">
                <button
                    className={`tx-filter-chip ${activeCategory === 'all' ? 'active' : ''}`}
                    onClick={() => setActiveCategory('all')}
                >
                    All
                </button>
                {categories.map((cat) => (
                    <button
                        key={cat.id}
                        className={`tx-filter-chip ${activeCategory === cat.id ? 'active' : ''}`}
                        style={{
                            '--chip-color': cat.color,
                            '--chip-bg': cat.bgColor,
                        }}
                        onClick={() => setActiveCategory(cat.id)}
                    >
                        <span style={{ fontSize: '0.9rem' }}>{cat.emoji || '•'}</span>
                        <span>{cat.name}</span>
                    </button>
                ))}
            </div>

            {/* ── Transaction List ── */}
            <div className="card tx-card">
                {filtered.length === 0 ? (
                    <div className="empty-state">
                        <div className="empty-state-icon">
                            <Search size={22} />
                        </div>
                        <p>No transactions found</p>
                    </div>
                ) : showGroups ? (
                    /* Date-grouped view */
                    Object.entries(grouped).map(([date, txs]) => (
                        <div key={date}>
                            <div className="tx-date-group">
                                <span className="tx-date-group-pill">{date}</span>
                                <span className="tx-date-group-line" />
                            </div>
                            {txs.map((tx, i) => (
                                <div key={tx.id}>
                                    <TransactionRow transaction={tx} />
                                    {i < txs.length - 1 && <div className="divider" />}
                                </div>
                            ))}
                        </div>
                    ))
                ) : (
                    /* Flat sorted view */
                    filtered.map((tx, i) => (
                        <div key={tx.id}>
                            <TransactionRow transaction={tx} />
                            {i < filtered.length - 1 && <div className="divider" />}
                        </div>
                    ))
                )}
            </div>

            {/* ── Add Transaction Modal (desktop) ── */}
            <Modal isOpen={addTxOverlay.isOpen} onClose={addTxOverlay.close} title="Add Transaction">
                <AddTransactionForm onClose={addTxOverlay.close} />
            </Modal>

            {/* ── Add Transaction BottomSheet (mobile) ── */}
            <BottomSheet isOpen={addTxOverlay.isOpen} onClose={addTxOverlay.close} title="Add Transaction">
                <AddTransactionForm onClose={addTxOverlay.close} />
            </BottomSheet>
        </div>
    );
}
