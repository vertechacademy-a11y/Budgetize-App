import React, { useState, useEffect, useMemo } from 'react';
import './Dashboard.css';
import { Plus, Bell, ChevronRight, Search, AlertTriangle, Calendar } from 'lucide-react';
import { Wallet, TrendingUp, TrendingDown, PiggyBank } from 'lucide-react';
import {
    BarChart, Bar, PieChart, Pie, Cell,
    XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    ReferenceLine, LabelList
} from 'recharts';
import BalanceHeroCard from '../components/ui/BalanceHeroCard';
import StatCard from '../components/ui/StatCard';
import TransactionRow from '../components/ui/TransactionRow';
import { useData } from '../context/DataContext';
import { useToast } from '../context/ToastContext';
import { useOverlay } from '../hooks/useOverlay';
import Modal from '../components/ui/Modal';
import BottomSheet from '../components/ui/BottomSheet';
import AddTransactionForm from '../components/forms/AddTransactionForm';
import Skeleton from '../components/ui/Skeleton';
import { Link } from 'react-router-dom';
/* ── Custom Recharts bar shape with gradient ── */
const GradientBar = (props) => {
    const { fill, x, y, width, height, gradientId } = props;
    if (!height || height <= 0) return null;
    return (
        <rect
            x={x}
            y={y}
            width={width}
            height={height}
            rx={6}
            ry={6}
            fill={`url(#${gradientId})`}
        />
    );
};

/* ── Rich Tooltips ── */
const BarTooltip = ({ active, payload, label }) => {
    const { formatCurrency } = useData();
    if (!active || !payload?.length) return null;
    const income = payload.find(p => p.dataKey === 'income');
    const expenses = payload.find(p => p.dataKey === 'expenses');
    const net = (income?.value || 0) - (expenses?.value || 0);
    return (
        <div className="chart-tooltip">
            <p className="chart-tooltip-label">{label}</p>
            {income && <p style={{ color: '#2ECC71' }}>↑ Income:   <strong>{formatCurrency(income.value)}</strong></p>}
            {expenses && <p style={{ color: '#3498DB' }}>↓ Expenses: <strong>{formatCurrency(expenses.value)}</strong></p>}
            <div style={{ borderTop: '1px solid rgba(0,0,0,0.08)', marginTop: 6, paddingTop: 6 }}>
                <p style={{ color: net >= 0 ? '#2ECC71' : '#E74C3C', fontWeight: 700 }}>
                    {net >= 0 ? '▲' : '▼'} Net: {formatCurrency(net)}
                </p>
            </div>
        </div>
    );
};

const PieTooltip = ({ active, payload }) => {
    const { formatCurrency, spendingByCategory } = useData();
    if (!active || !payload?.length) return null;
    const item = payload[0];
    const total = spendingByCategory.reduce((s, c) => s + c.value, 0);
    const pct = total > 0 ? Math.round((item.value / total) * 100) : 0;
    return (
        <div className="chart-tooltip">
            <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 4 }}>
                <span style={{ width: 9, height: 9, borderRadius: '50%', background: item.payload.color, flexShrink: 0 }} />
                <span className="chart-tooltip-label" style={{ margin: 0 }}>{item.name}</span>
            </div>
            <p><strong>{formatCurrency(item.value)}</strong> · {pct}% of total</p>
        </div>
    );
};

class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null, errorInfo: null };
    }
    static getDerivedStateFromError(error) {
        return { hasError: true, error };
    }
    componentDidCatch(error, errorInfo) {
        this.setState({ errorInfo });
    }
    render() {
        if (this.state.hasError) {
            return (
                <div style={{ padding: 40, background: '#fff', color: 'red' }}>
                    <h2>Dashboard Crash!</h2>
                    <pre>{this.state.error && this.state.error.toString()}</pre>
                    <pre>{this.state.errorInfo && this.state.errorInfo.componentStack}</pre>
                </div>
            );
        }
        return this.props.children;
    }
}

export default function Dashboard() {
    return (
        <ErrorBoundary>
            <DashboardContent />
        </ErrorBoundary>
    );
}

function DashboardContent() {
    const { transactions, monthlyData, spendingByCategory, formatCurrency, budgets, getCategoryById, currentMonthKPIs, userData } = useData();
    const { toast } = useToast();
    const addTxOverlay = useOverlay();

    // Perceived Performance: 400ms Skeleton Loader on mount
    const [isLoading, setIsLoading] = useState(true);
    const [isNotifOpen, setIsNotifOpen] = useState(false);
    useEffect(() => {
        const t = setTimeout(() => setIsLoading(false), 400);
        return () => clearTimeout(t);
    }, []);

    const recentTx = transactions.slice(0, 8);

    const { totalBalance, monthIncome, monthExpenses, monthlySavings, savingsRate } = currentMonthKPIs;
    // Last 6 months for dashboard bar chart
    const last6 = monthlyData.slice(-6);

    // Dynamic 7-day sparkline derivation
    const sparklines = useMemo(() => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        // Initialize 7 days of empty buckets
        const days = Array.from({ length: 7 }, (_, i) => {
            const d = new Date(today);
            d.setDate(d.getDate() - (6 - i));
            return { date: d.toISOString().split('T')[0], income: 0, expenses: 0 };
        });

        // Fill buckets
        transactions.forEach(tx => {
            const bucket = days.find(d => d.date === tx.date);
            if (bucket) {
                if (tx.amount > 0) bucket.income += tx.amount;
                else bucket.expenses += Math.abs(tx.amount);
            }
        });

        // Cumulative arrays for the sparklines
        const inc = [];
        const exp = [];
        const sav = [];
        const bal = [];

        // Back-calculate balance from current total, or just do a rolling sum for visual effect
        // For visual trend, we'll start with a base and apply daily net.
        let rollingBal = totalBalance;

        // Reverse iterate to back-calculate balance accurately
        for (let i = 6; i >= 0; i--) {
            bal[i] = rollingBal;
            const netDay = days[i].income - days[i].expenses;
            rollingBal -= netDay;
        }

        let cumInc = 0;
        let cumExp = 0;
        days.forEach((d, i) => {
            cumInc += d.income;
            cumExp += d.expenses;
            inc.push(cumInc);
            exp.push(cumExp);
            sav.push(cumInc - cumExp);
        });

        // If no transactions in last 7 days, provide flatlines to avoid react-recharts crashes
        return {
            balance: bal.length ? bal : [0, 0, 0, 0, 0, 0, 0],
            income: inc.some(v => v > 0) ? inc : [0, 0, 0, 0, 0, 0, 0],
            expenses: exp.some(v => v > 0) ? exp : [0, 0, 0, 0, 0, 0, 0],
            savings: sav.some(v => v !== 0) ? sav : [0, 0, 0, 0, 0, 0, 0],
        };
    }, [transactions, totalBalance]);

    const handleOpenAddTx = () => {
        addTxOverlay.open();
    };

    const now = new Date();
    const hour = now.getHours();
    const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

    // Fallback to "User" if no name provided
    const firstName = userData?.name ? userData.name.split(' ')[0] : 'User';

    return (
        <div className="dashboard">

            {/* ── Greeting Header ── */}
            <div className="dashboard-header">
                <div>
                    <h1 className="page-title">{greeting}, {firstName} 👋</h1>
                    <p className="page-subtitle">February 2025 · Your finances are looking great</p>
                </div>
                <div className="dashboard-actions">
                    <div style={{ position: 'relative' }}>
                        <button
                            className="dash-notif-btn"
                            aria-label="Notifications"
                            onClick={() => setIsNotifOpen(!isNotifOpen)}
                        >
                            <Bell size={18} strokeWidth={1.8} />
                            <span className="dash-notif-dot" />
                        </button>

                        {isNotifOpen && (
                            <div className="notif-popover" style={{
                                position: 'absolute', top: 50, right: 0, width: 320,
                                background: 'var(--surface)', borderRadius: 'var(--r-lg)',
                                border: '1px solid var(--border)', boxShadow: '0 8px 30px rgba(0,0,0,0.12)',
                                zIndex: 100, overflow: 'hidden', animation: 'slide-down 0.2s var(--spring)'
                            }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 16px', borderBottom: '1px solid var(--border-subtle)', background: 'var(--surface-2)' }}>
                                    <h4 style={{ margin: 0, fontSize: '0.9rem', fontWeight: 700 }}>Notifications</h4>
                                    <button onClick={() => setIsNotifOpen(false)} style={{ background: 'none', border: 'none', color: 'var(--blue)', fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer' }}>Mark all read</button>
                                </div>
                                <div style={{ maxHeight: 300, overflowY: 'auto' }}>
                                    <div style={{ display: 'flex', gap: 12, padding: '14px 16px', borderBottom: '1px solid var(--border-subtle)', cursor: 'pointer', transition: 'background 0.15s' }}>
                                        <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'var(--red-light)', color: 'var(--red)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                            <AlertTriangle size={14} strokeWidth={2.5} />
                                        </div>
                                        <div>
                                            <p style={{ margin: '0 0 2px 0', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text)' }}>Budget Warning</p>
                                            <p style={{ margin: '0 0 4px 0', fontSize: '0.75rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>You've reached 80% of your Shopping budget.</p>
                                            <p style={{ margin: 0, fontSize: '0.65rem', color: 'var(--text-muted)' }}>2 hours ago</p>
                                        </div>
                                    </div>
                                    <div style={{ display: 'flex', gap: 12, padding: '14px 16px', borderBottom: '1px solid var(--border-subtle)', cursor: 'pointer', transition: 'background 0.15s' }}>
                                        <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'var(--blue-light)', color: 'var(--blue)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                            <Calendar size={14} strokeWidth={2.5} />
                                        </div>
                                        <div>
                                            <p style={{ margin: '0 0 2px 0', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text)' }}>Upcoming Bill</p>
                                            <p style={{ margin: '0 0 4px 0', fontSize: '0.75rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>Netflix ($17.99) is due tomorrow.</p>
                                            <p style={{ margin: 0, fontSize: '0.65rem', color: 'var(--text-muted)' }}>Yesterday</p>
                                        </div>
                                    </div>
                                    <div style={{ display: 'flex', gap: 12, padding: '14px 16px', cursor: 'pointer', transition: 'background 0.15s' }}>
                                        <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'var(--green-light)', color: 'var(--green)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                            <TrendingUp size={14} strokeWidth={2.5} />
                                        </div>
                                        <div>
                                            <p style={{ margin: '0 0 2px 0', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text)' }}>Goal Reached</p>
                                            <p style={{ margin: '0 0 4px 0', fontSize: '0.75rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>You saved 20% more than last month!</p>
                                            <p style={{ margin: 0, fontSize: '0.65rem', color: 'var(--text-muted)' }}>3 days ago</p>
                                        </div>
                                    </div>
                                </div>
                                <div style={{ padding: '10px 16px', background: 'var(--surface-2)', borderTop: '1px solid var(--border-subtle)', textAlign: 'center' }}>
                                    <button style={{ background: 'none', border: 'none', color: 'var(--text-muted)', fontSize: '0.75rem', fontWeight: 500, cursor: 'pointer' }}>View All Settings</button>
                                </div>
                            </div>
                        )}
                    </div>
                    <button className="btn btn-primary" onClick={handleOpenAddTx}>
                        <Plus size={15} strokeWidth={2.5} />
                        <span>Add Transaction</span>
                    </button>
                </div>
            </div>

            {/* ── Hero Balance Card ── */}
            <BalanceHeroCard
                balance={totalBalance}
                income={monthIncome}
                expenses={monthExpenses}
                trend={8.2}
            />

            {/* ── Stat Cards ── */}
            <div className="stats-grid">
                {isLoading ? (
                    <>
                        {[1, 2, 3, 4].map(idx => (
                            <div key={idx} className="card stat-card" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <Skeleton width="40%" height="16px" />
                                    <Skeleton width="32px" height="32px" borderRadius="8px" />
                                </div>
                                <Skeleton width="60%" height="28px" style={{ marginTop: '4px' }} />
                                <Skeleton width="30%" height="14px" />
                                <div style={{ marginTop: 'auto', paddingTop: '16px' }}>
                                    <Skeleton width="100%" height="32px" />
                                </div>
                            </div>
                        ))}
                    </>
                ) : (
                    <>
                        <StatCard
                            label="Total Balance"
                            value={formatCurrency(totalBalance)}
                            trend={8.2}
                            trendLabel="vs last month"
                            icon={Wallet}
                            color="#2ECC71"
                            sparkData={sparklines.balance}
                            delay={0}
                        />
                        <StatCard
                            label="Monthly Income"
                            value={formatCurrency(monthIncome)}
                            trend={19}
                            trendLabel="vs January"
                            icon={TrendingUp}
                            color="#3498DB"
                            sparkData={sparklines.income}
                            delay={80}
                        />
                        <StatCard
                            label="Monthly Expenses"
                            value={formatCurrency(monthExpenses)}
                            trend={-24}
                            trendLabel="vs January"
                            icon={TrendingDown}
                            color="#E74C3C"
                            sparkData={sparklines.expenses}
                            delay={160}
                        />
                        <StatCard
                            label="Monthly Savings"
                            value={formatCurrency(monthlySavings)}
                            trend={savingsRate}
                            trendLabel="Savings rate"
                            icon={PiggyBank}
                            color="#F39C12"
                            sparkData={sparklines.savings}
                            delay={240}
                        />
                    </>
                )}
            </div>

            {/* ── Charts Row ── */}
            {transactions.length > 0 && (
                <div className="charts-row">

                    {/* Bar Chart */}
                    <div className="card chart-card">
                        <div className="card-header">
                            <h2 className="card-title">Income vs Expenses</h2>
                            <span className="badge badge-blue">Last 6 months</span>
                        </div>
                        <div className="chart-body">
                            <ResponsiveContainer width="100%" height={230}>
                                <BarChart data={last6} barCategoryGap="32%" barGap={4}>
                                    <defs>
                                        <linearGradient id="incomeGrad" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="0%" stopColor="#2ECC71" stopOpacity={1} />
                                            <stop offset="100%" stopColor="#27AE60" stopOpacity={0.85} />
                                        </linearGradient>
                                        <linearGradient id="expenseGrad" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="0%" stopColor="#3498DB" stopOpacity={1} />
                                            <stop offset="100%" stopColor="#1A7EC2" stopOpacity={0.85} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid
                                        strokeDasharray="0"
                                        horizontal={true}
                                        vertical={false}
                                        stroke="var(--border-subtle)"
                                    />
                                    <XAxis
                                        dataKey="month"
                                        tick={{ fontSize: 12, fill: 'var(--text-muted)', fontWeight: 500 }}
                                        axisLine={false}
                                        tickLine={false}
                                    />
                                    <YAxis
                                        tick={{ fontSize: 11, fill: 'var(--text-muted)' }}
                                        axisLine={false}
                                        tickLine={false}
                                        tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
                                        width={38}
                                    />
                                    <Tooltip content={<BarTooltip />} cursor={{ fill: 'rgba(0,0,0,0.04)', radius: 8 }} />
                                    <Bar
                                        dataKey="income"
                                        name="income"
                                        shape={<GradientBar gradientId="incomeGrad" />}
                                        animationDuration={800}
                                        animationEasing="ease-out"
                                    />
                                    <Bar
                                        dataKey="expenses"
                                        name="expenses"
                                        shape={<GradientBar gradientId="expenseGrad" />}
                                        animationDuration={800}
                                        animationEasing="ease-out"
                                    />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                        {/* Legend */}
                        <div className="chart-legend">
                            <span className="chart-legend-item">
                                <span className="chart-legend-dot" style={{ background: '#2ECC71' }} />
                                Income
                            </span>
                            <span className="chart-legend-item">
                                <span className="chart-legend-dot" style={{ background: '#3498DB' }} />
                                Expenses
                            </span>
                        </div>
                    </div>

                    {/* Donut Chart */}
                    <div className="card donut-card">
                        <div className="card-header">
                            <h2 className="card-title">Spending Breakdown</h2>
                        </div>
                        <div className="donut-chart-wrap">
                            <ResponsiveContainer width="100%" height={200}>
                                <PieChart>
                                    <Pie
                                        data={spendingByCategory}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={58}
                                        outerRadius={90}
                                        paddingAngle={3}
                                        dataKey="value"
                                        startAngle={90}
                                        endAngle={-270}
                                        animationDuration={900}
                                        animationBegin={200}
                                    >
                                        {spendingByCategory.map((entry, idx) => (
                                            <Cell
                                                key={idx}
                                                fill={entry.color}
                                                stroke="white"
                                                strokeWidth={2}
                                            />
                                        ))}
                                    </Pie>
                                    <Tooltip content={<PieTooltip />} />
                                </PieChart>
                            </ResponsiveContainer>
                            {/* Center label */}
                            <div className="donut-center">
                                <p className="donut-center-amount">{formatCurrency(monthExpenses)}</p>
                                <p className="donut-center-label">
                                    {currentMonthKPIs.latestMonth
                                        ? new Date(2025, parseInt(currentMonthKPIs.latestMonth, 10) - 1, 1)
                                            .toLocaleString('en-US', { month: 'short' })
                                        : new Date().toLocaleString('en-US', { month: 'short' })
                                    } Total
                                </p>
                            </div>
                        </div>

                        {/* Donut legend */}
                        <div className="donut-legend">
                            {spendingByCategory.map((item) => (
                                <div key={item.name} className="donut-legend-row">
                                    <span className="donut-legend-bar" style={{ background: item.color }} />
                                    <span className="donut-legend-name">{item.name}</span>
                                    <span className="donut-legend-value">{formatCurrency(item.value)}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* ── Bottom Row: Budget Health + Recent Transactions ── */}
            <div className="bottom-row">

                {/* Budget Health */}
                <div className="card budget-health-card">
                    <div className="card-header">
                        <h2 className="card-title">Budget Health</h2>
                        <Link to="/budgets" className="card-link">
                            View all <ChevronRight size={13} />
                        </Link>
                    </div>
                    {budgets.length === 0 ? (
                        <div className="empty-state" style={{ minHeight: 180 }}>
                            <div className="empty-state-icon" style={{ marginBottom: 16 }}>
                                <PiggyBank size={24} />
                            </div>
                            <p style={{ fontWeight: 600, color: 'var(--text)', marginBottom: 4 }}>No budgets yet</p>
                            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Create budgets to monitor spending</p>
                        </div>
                    ) : (
                        <div className="budget-mini-list">
                            {budgets.slice(0, 5).map((b) => {
                                const cat = getCategoryById(b.category);
                                const pct = Math.min((b.spent / b.limit) * 100, 100);
                                const isOver = b.spent > b.limit;
                                const isWarn = pct > 75 && !isOver;
                                const barColor = isOver
                                    ? 'var(--red)'
                                    : isWarn
                                        ? 'var(--yellow)'
                                        : cat.color;
                                return (
                                    <div key={b.id} className="budget-mini-item">
                                        <div className="budget-mini-row">
                                            <div className="budget-mini-chip" style={{ background: cat.bgColor, color: cat.color }}>
                                                <span>{cat.name}</span>
                                            </div>
                                            <span className={`budget-mini-pct ${isOver ? 'over' : isWarn ? 'warn' : ''}`}>
                                                {Math.round(pct)}%
                                            </span>
                                        </div>
                                        <div className="progress-bar" style={{ marginTop: 8, height: 7 }}>
                                            <div
                                                className={`progress-fill ${isWarn && !isOver ? 'shimmer' : ''}`}
                                                style={{
                                                    width: `${pct}%`,
                                                    background: isOver || isWarn
                                                        ? barColor
                                                        : `linear-gradient(90deg, ${cat.color}cc, ${cat.color})`,
                                                    animation: isOver ? 'glow-pulse 1.5s ease-in-out infinite' : undefined,
                                                }}
                                            />
                                        </div>
                                        <div className="budget-mini-amounts">
                                            <span>{formatCurrency(b.spent)} spent</span>
                                            <span className="text-muted">{formatCurrency(b.limit)} budget</span>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* Recent Transactions */}
                <div className="card recent-tx-card">
                    <div className="card-header">
                        <h2 className="card-title">Recent Transactions</h2>
                        <Link to="/transactions" className="card-link">
                            View all <ChevronRight size={13} />
                        </Link>
                    </div>
                    <div className="divider" />
                    {recentTx.length === 0 ? (
                        <div className="empty-state">
                            <div className="empty-state-icon">
                                <Search size={22} />
                            </div>
                            <p style={{ fontWeight: 600, color: 'var(--text)', marginBottom: 4 }}>No transactions yet</p>
                            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: 16 }}>Start tracking your spending</p>
                            <button className="btn btn-primary" onClick={handleOpenAddTx} style={{ fontSize: '0.8rem', padding: '8px 16px', borderRadius: 'var(--r-full)' }}>
                                <Plus size={14} strokeWidth={2.5} /> Add First Transaction
                            </button>
                        </div>
                    ) : (
                        <div>
                            {recentTx.map((tx, i) => (
                                <div key={tx.id}>
                                    <TransactionRow transaction={tx} />
                                    {i < recentTx.length - 1 && <div className="divider" />}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Mobile FAB */}
            <button className="fab" aria-label="Add transaction" onClick={handleOpenAddTx}>
                <Plus size={22} strokeWidth={2.5} />
            </button>

            {/* ── Add Transaction Overlay — Modal (desktop) ── */}
            <Modal
                isOpen={addTxOverlay.isOpen}
                onClose={addTxOverlay.close}
                title="Add Transaction"
            >
                <AddTransactionForm onClose={addTxOverlay.close} />
            </Modal>

            {/* ── Add Transaction Overlay — BottomSheet (mobile) ── */}
            <BottomSheet
                isOpen={addTxOverlay.isOpen}
                onClose={addTxOverlay.close}
                title="Add Transaction"
            >
                <AddTransactionForm onClose={addTxOverlay.close} />
            </BottomSheet>
        </div>
    );
}
