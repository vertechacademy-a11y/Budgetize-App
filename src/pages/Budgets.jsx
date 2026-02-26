import './Budgets.css';
import { Plus, ChevronRight } from 'lucide-react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import BudgetCard from '../components/ui/BudgetCard';
import Modal from '../components/ui/Modal';
import BottomSheet from '../components/ui/BottomSheet';
import AddBudgetForm from '../components/forms/AddBudgetForm';
import { useData } from '../context/DataContext';
import { useOverlay } from '../hooks/useOverlay';
import { Link } from 'react-router-dom';

const PieTooltip = ({ active, payload }) => {
    const { formatCurrency } = useData();
    if (!active || !payload?.length) return null;
    return (
        <div className="chart-tooltip">
            <p>{payload[0].name}: <strong>{formatCurrency(payload[0].value)}</strong></p>
        </div>
    );
};

export default function Budgets() {
    const { budgets, formatCurrency, getCategoryById } = useData();
    const budgetOverlay = useOverlay();
    const totalBudget = budgets.reduce((s, b) => s + b.limit, 0);
    const totalSpent = budgets.reduce((s, b) => s + b.spent, 0);
    const totalRemain = totalBudget - totalSpent;
    const overallPct = totalBudget > 0 ? Math.round((totalSpent / totalBudget) * 100) : 0;
    const overCount = budgets.filter(b => b.spent > b.limit).length;
    const warnCount = budgets.filter(b => b.limit > 0 && (b.spent / b.limit) >= 0.75 && b.spent <= b.limit).length;

    const pieData = budgets.length > 0 ? budgets.map(b => ({
        name: getCategoryById(b.category)?.name || 'Unknown',
        value: b.limit,
        color: getCategoryById(b.category)?.color || '#ccc',
    })) : [];

    return (
        <div className="budgets-page">
            {/* ── Page Header ── */}
            <div className="page-header">
                <div>
                    <h1 className="page-title">Budgets</h1>
                    <p className="page-subtitle">February 2025 · {budgets.length} active categories</p>
                </div>
                <button className="btn btn-primary" onClick={budgetOverlay.open}>
                    <Plus size={15} strokeWidth={2.5} /> New Budget
                </button>
            </div>

            {/* ── Main Content ── */}
            {budgets.length === 0 ? (
                <div className="empty-state" style={{
                    minHeight: 300,
                    marginTop: 32,
                    background: 'var(--surface-1)',
                    border: '1px solid var(--border)',
                    boxShadow: '0 4px 20px var(--shadow-sm)'
                }}>
                    <div className="empty-state-icon" style={{
                        marginBottom: 20,
                        width: 64,
                        height: 64,
                        background: 'var(--blue-light)',
                        color: 'var(--blue)',
                        boxShadow: '0 4px 12px rgba(10, 132, 255, 0.2)'
                    }}>
                        <PieChartIcon size={32} />
                    </div>
                    <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text)', marginBottom: 8 }}>
                        No Budgets Set
                    </h3>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', marginBottom: 24, maxWidth: 280, textAlign: 'center', lineHeight: 1.5 }}>
                        Take control of your spending. Set limits for your categories.
                    </p>
                    <button className="btn btn-primary" onClick={handleOpenAddBudget} style={{ fontSize: '0.9rem', padding: '12px 24px', borderRadius: 'var(--r-full)' }}>
                        <Plus size={18} strokeWidth={2.5} style={{ marginRight: 6 }} /> Create First Budget
                    </button>
                </div>
            ) : (
                <>
                    {/* ── Dark Summary Banner ── */}
                    <div className="budgets-banner">
                        {/* Decorative blobs */}
                        <div className="budgets-blob budgets-blob-1" aria-hidden="true" />
                        <div className="budgets-blob budgets-blob-2" aria-hidden="true" />

                        <div className="budgets-banner-inner">
                            {/* Donut chart */}
                            <div className="budgets-donut-wrap">
                                <ResponsiveContainer width={160} height={160}>
                                    <PieChart>
                                        <Pie
                                            data={pieData}
                                            cx="50%"
                                            cy="50%"
                                            innerRadius={50}
                                            outerRadius={74}
                                            paddingAngle={3}
                                            dataKey="value"
                                            startAngle={90}
                                            endAngle={-270}
                                            animationDuration={900}
                                        >
                                            {pieData.map((entry, idx) => (
                                                <Cell key={idx} fill={entry.color} stroke="rgba(255,255,255,0.15)" strokeWidth={2} />
                                            ))}
                                        </Pie>
                                        <Tooltip content={<PieTooltip />} />
                                    </PieChart>
                                </ResponsiveContainer>
                                <div className="budgets-donut-center">
                                    <p className="budgets-donut-pct">{overallPct}%</p>
                                    <p className="budgets-donut-label">used</p>
                                </div>
                            </div>

                            {/* Stats */}
                            <div className="budgets-banner-stats">
                                <div className="budgets-stat">
                                    <p className="budgets-stat-val">{formatCurrency(totalBudget)}</p>
                                    <p className="budgets-stat-label">Total Budget</p>
                                </div>
                                <div className="budgets-stat-divider" />
                                <div className="budgets-stat">
                                    <p className="budgets-stat-val">{formatCurrency(totalSpent)}</p>
                                    <p className="budgets-stat-label">Spent</p>
                                </div>
                                <div className="budgets-stat-divider" />
                                <div className="budgets-stat">
                                    <p className={`budgets-stat-val ${totalRemain < 0 ? 'over' : ''}`}>
                                        {totalRemain >= 0 ? formatCurrency(totalRemain) : `-${formatCurrency(Math.abs(totalRemain))}`}
                                    </p>
                                    <p className="budgets-stat-label">Remaining</p>
                                </div>
                            </div>

                            {/* Warning row */}
                            {(overCount > 0 || warnCount > 0) && (
                                <div className="budgets-banner-warnings">
                                    {overCount > 0 && (
                                        <span className="budgets-warn-chip over">{overCount} over budget</span>
                                    )}
                                    {warnCount > 0 && (
                                        <span className="budgets-warn-chip warn">{warnCount} near limit</span>
                                    )}
                                </div>
                            )}

                            {/* Overall progress bar */}
                            <div className="budgets-overall-bar-wrap">
                                <div className="budgets-overall-track">
                                    <div
                                        className="budgets-overall-fill"
                                        style={{ width: `${Math.min(overallPct, 100)}%` }}
                                    />
                                </div>
                                <span className="budgets-overall-label">
                                    {formatCurrency(totalSpent)} of {formatCurrency(totalBudget)}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* ── Budget Cards Grid ── */}
                    <div className="budgets-grid">
                        {budgets.map((b, i) => (
                            <div key={b.id} style={{ animationDelay: `${i * 60}ms` }}>
                                <BudgetCard budget={b} />
                            </div>
                        ))}
                    </div>
                </>
            )}

            {/* ── New Budget Modal (desktop) ── */}
            <Modal isOpen={budgetOverlay.isOpen} onClose={budgetOverlay.close} title="New Budget">
                <AddBudgetForm onClose={budgetOverlay.close} />
            </Modal>

            {/* ── New Budget BottomSheet (mobile) ── */}
            <BottomSheet isOpen={budgetOverlay.isOpen} onClose={budgetOverlay.close} title="New Budget">
                <AddBudgetForm onClose={budgetOverlay.close} />
            </BottomSheet>
        </div>
    );
}
