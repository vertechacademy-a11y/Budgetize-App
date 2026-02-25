import './Transactions.css';
import { useState } from 'react';
import { Search, Filter, Download, Plus } from 'lucide-react';
import TransactionRow from '../components/ui/TransactionRow';
import Modal from '../components/ui/Modal';
import BottomSheet from '../components/ui/BottomSheet';
import AddTransactionForm from '../components/forms/AddTransactionForm';
import { useData } from '../context/DataContext';
import { useOverlay } from '../hooks/useOverlay';

export default function Transactions() {
    const { transactions, getCategoryById, categories } = useData();
    const addTxOverlay = useOverlay();
    const [search, setSearch] = useState('');
    const [activeCategory, setActiveCategory] = useState('all');

    const filtered = transactions.filter((tx) => {
        const matchSearch =
            tx.name?.toLowerCase().includes(search.toLowerCase()) ||
            getCategoryById(tx.category).name.toLowerCase().includes(search.toLowerCase());
        const matchCat = activeCategory === 'all' || tx.category === activeCategory;
        return matchSearch && matchCat;
    });

    /* Group by date */
    const grouped = {};
    filtered.forEach((tx) => {
        const dateKey = new Date(tx.date).toLocaleDateString('en-US', {
            weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
        });
        if (!grouped[dateKey]) grouped[dateKey] = [];
        grouped[dateKey].push(tx);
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

            {/* ── Search ── */}
            <div className="tx-search-wrap">
                <div className="input-group">
                    <Search size={16} className="input-icon" />
                    <input
                        className="input has-icon tx-search"
                        type="text"
                        placeholder="Search transactions..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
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
                {Object.keys(grouped).length === 0 ? (
                    <div className="empty-state">
                        <div className="empty-state-icon">
                            <Search size={22} />
                        </div>
                        <p>No transactions found</p>
                    </div>
                ) : (
                    Object.entries(grouped).map(([date, txs]) => (
                        <div key={date}>
                            {/* Pill date header */}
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
