import './Reports.css';
import { useState, useRef, useEffect, useMemo } from 'react';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
    ResponsiveContainer, AreaChart, Area,
} from 'recharts';
import { TrendingUp, TrendingDown, PiggyBank, Target } from 'lucide-react';
import { useData } from '../context/DataContext';

const GradientBar = (props) => {
    const { x, y, width, height, gradientId } = props;
    if (!height || height <= 0) return null;
    return <rect x={x} y={y} width={width} height={height} rx={6} ry={6} fill={`url(#${gradientId})`} />;
};

/* ── Rich bar tooltip ── */
const BarTooltipContent = ({ active, payload, label, formatCurrency }) => {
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

/* ── Rich area tooltip ── */
const SavingsTooltipContent = ({ active, payload, label, formatCurrency }) => {
    if (!active || !payload?.length) return null;
    const val = payload[0].value;
    return (
        <div className="chart-tooltip">
            <p className="chart-tooltip-label">{label}</p>
            <p style={{ color: val >= 0 ? '#F39C12' : '#E74C3C', fontWeight: 700 }}>
                {val >= 0 ? '🐷 Saved:' : '⚠️ Deficit:'} <strong>{formatCurrency(Math.abs(val))}</strong>
            </p>
        </div>
    );
};

/* IntersectionObserver helper for category bar animation */
function useCatReveal() {
    const ref = useRef(null);
    const [visible, setVisible] = useState(false);
    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        const obs = new IntersectionObserver(
            ([entry]) => { if (entry.isIntersecting) { setVisible(true); obs.disconnect(); } },
            { threshold: 0.1 }
        );
        obs.observe(el);
        return () => obs.disconnect();
    }, []);
    return [ref, visible];
}

const PERIOD_CONFIG = {
    '1m': { months: 1, label: 'Last month' },
    '3m': { months: 3, label: 'Last 3 months' },
    '6m': { months: 6, label: 'Last 6 months' },
    '1y': { months: 12, label: 'Last 12 months' },
};

export default function Reports() {
    const { monthlyData, transactions, formatCurrency, getCategoryById } = useData();
    const [period, setPeriod] = useState('6m');
    const [catRef, catVisible] = useCatReveal();

    /* Slice monthlyData to selected period */
    const periodMonths = PERIOD_CONFIG[period].months;
    const filteredMonthlyData = useMemo(
        () => monthlyData.slice(-periodMonths),
        [monthlyData, periodMonths]
    );

    const savingsData = filteredMonthlyData.map(m => ({ ...m, savings: m.income - m.expenses }));

    /* KPIs — computed from filtered period */
    const periodIncome = filteredMonthlyData.reduce((s, m) => s + m.income, 0);
    const periodExpenses = filteredMonthlyData.reduce((s, m) => s + m.expenses, 0);
    const periodSavings = periodIncome - periodExpenses;
    const savingsRate = periodIncome > 0 ? Math.round((periodSavings / periodIncome) * 100) : 0;

    /* Dynamic Spending by Category based on selected Timeframe */
    const liveSpendingByCategory = useMemo(() => {
        // Find the most recent transaction month to anchor the timeframe
        const latestYM = transactions.length > 0
            ? transactions.map(tx => tx.date.slice(0, 7)).sort().at(-1)
            : null;

        if (!latestYM) return [];

        const anchorDate = new Date(`${latestYM}-01T00:00:00`);
        const cutoffDate = new Date(anchorDate);
        cutoffDate.setMonth(cutoffDate.getMonth() - periodMonths + 1);
        const cutoffYM = cutoffDate.toISOString().slice(0, 7);

        const map = {};
        transactions.forEach(tx => {
            if (tx.amount >= 0) return; // skip income
            const txYM = tx.date.slice(0, 7);
            // Include if within the last X months
            if (txYM >= cutoffYM && txYM <= latestYM) {
                const cat = getCategoryById(tx.category);
                if (!map[cat.name]) map[cat.name] = { name: cat.name, value: 0, color: cat.color, emoji: cat.emoji };
                map[cat.name].value += Math.abs(tx.amount);
            }
        });

        return Object.values(map).sort((a, b) => b.value - a.value);
    }, [transactions, periodMonths, getCategoryById]);

    const maxCategory = liveSpendingByCategory.length
        ? liveSpendingByCategory.reduce((a, b) => a.value > b.value ? a : b, {})
        : {};

    return (
        <div className="reports-page">
            {/* ── Header ── */}
            <div className="page-header">
                <div>
                    <h1 className="page-title">Reports</h1>
                    <p className="page-subtitle">{PERIOD_CONFIG[period].label} financial overview</p>
                </div>
                <div className="reports-period">
                    {Object.keys(PERIOD_CONFIG).map(p => (
                        <button
                            key={p}
                            className={`reports-period-btn ${period === p ? 'active' : ''}`}
                            onClick={() => setPeriod(p)}
                        >
                            {p}
                        </button>
                    ))}
                </div>
            </div>

            {/* ── KPI Stat Cards (filtered by period) ── */}
            <div className="reports-ytd-grid">
                {[
                    { label: 'Period Income', value: periodIncome, icon: TrendingUp, color: '#2ECC71', badge: `+${PERIOD_CONFIG[period].label}` },
                    { label: 'Period Expenses', value: periodExpenses, icon: TrendingDown, color: '#3498DB', badge: null },
                    { label: 'Period Savings', value: periodSavings, icon: PiggyBank, color: '#F39C12', badge: null },
                    { label: 'Savings Rate', value: `${savingsRate}%`, icon: Target, color: '#8E44AD', badge: null, raw: true },
                ].map(({ label, value, icon: Icon, color, raw }, i) => (
                    <div
                        key={label}
                        className="reports-ytd-card card"
                        style={{ animationDelay: `${i * 60}ms` }}
                    >
                        <div className="reports-ytd-accent" style={{ background: color }} />
                        <div className="reports-ytd-body">
                            <div className="reports-ytd-top">
                                <div className="reports-ytd-icon" style={{ background: `${color}18`, color }}>
                                    <Icon size={18} strokeWidth={2} />
                                </div>
                                <span className="reports-ytd-trend">{PERIOD_CONFIG[period].label}</span>
                            </div>
                            <p className="reports-ytd-val">{raw ? value : formatCurrency(value)}</p>
                            <p className="reports-ytd-label">{label}</p>
                        </div>
                    </div>
                ))}
            </div>

            {/* ── Charts Row ── */}
            <div className="reports-charts-row">
                <div className="card reports-bar-card">
                    <div className="card-header">
                        <h2 className="card-title">Monthly Breakdown</h2>
                        <span className="badge badge-blue">{PERIOD_CONFIG[period].label}</span>
                    </div>
                    <div style={{ padding: '8px 24px 24px' }}>
                        <ResponsiveContainer width="100%" height={240}>
                            <BarChart data={filteredMonthlyData} barCategoryGap="30%" barGap={4}>
                                <defs>
                                    <linearGradient id="rIncGrad" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="0%" stopColor="#2ECC71" stopOpacity={1} />
                                        <stop offset="100%" stopColor="#27AE60" stopOpacity={0.85} />
                                    </linearGradient>
                                    <linearGradient id="rExpGrad" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="0%" stopColor="#3498DB" stopOpacity={1} />
                                        <stop offset="100%" stopColor="#1A7EC2" stopOpacity={0.85} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="0" horizontal vertical={false} stroke="var(--border-subtle)" />
                                <XAxis dataKey="month" tick={{ fontSize: 12, fill: 'var(--text-muted)', fontWeight: 500 }} axisLine={false} tickLine={false} />
                                <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} tickFormatter={v => `$${(v / 1000).toFixed(0)}k`} width={38} />
                                <Tooltip content={(props) => <BarTooltipContent {...props} formatCurrency={formatCurrency} />} cursor={{ fill: 'rgba(0,0,0,0.04)', radius: 8 }} />
                                <Bar dataKey="income" name="income" shape={<GradientBar gradientId="rIncGrad" />} animationDuration={600} animationEasing="ease-out" />
                                <Bar dataKey="expenses" name="expenses" shape={<GradientBar gradientId="rExpGrad" />} animationDuration={600} animationEasing="ease-out" />
                            </BarChart>
                        </ResponsiveContainer>
                        {/* Legend */}
                        <div style={{ display: 'flex', gap: 16, marginTop: 8, justifyContent: 'center' }}>
                            {[{ label: 'Income', color: '#2ECC71' }, { label: 'Expenses', color: '#3498DB' }].map(l => (
                                <span key={l.label} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                                    <span style={{ width: 10, height: 10, borderRadius: 3, background: l.color, display: 'inline-block' }} />
                                    {l.label}
                                </span>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="card reports-area-card">
                    <div className="card-header">
                        <h2 className="card-title">Savings Trend</h2>
                        <span className="badge badge-yellow">{PERIOD_CONFIG[period].label}</span>
                    </div>
                    <div style={{ padding: '8px 24px 24px' }}>
                        <ResponsiveContainer width="100%" height={240}>
                            <AreaChart data={savingsData}>
                                <defs>
                                    <linearGradient id="savGrad" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="0%" stopColor="#F39C12" stopOpacity={0.25} />
                                        <stop offset="100%" stopColor="#F39C12" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="0" horizontal vertical={false} stroke="var(--border-subtle)" />
                                <XAxis dataKey="month" tick={{ fontSize: 12, fill: 'var(--text-muted)', fontWeight: 500 }} axisLine={false} tickLine={false} />
                                <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} tickFormatter={v => `$${(v / 1000).toFixed(1)}k`} width={42} />
                                <Tooltip content={(props) => <SavingsTooltipContent {...props} formatCurrency={formatCurrency} />} />
                                <Area type="monotone" dataKey="savings" stroke="#F39C12" strokeWidth={2.5} fill="url(#savGrad)" dot={false} activeDot={{ r: 5, fill: '#F39C12', strokeWidth: 0 }} animationDuration={700} animationEasing="ease-out" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/* ── Category Breakdown (Dynamic based on selected timeframe) ── */}
            <div className="card reports-cat-card">
                <div className="card-header">
                    <h2 className="card-title">Spending by Category</h2>
                    <span className="badge badge-blue">
                        {PERIOD_CONFIG[period].label}
                    </span>
                </div>
                <div className="reports-cat-list" ref={catRef}>
                    {liveSpendingByCategory.length === 0 ? (
                        <p style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem', padding: '20px' }}>
                            No expenses recorded during this period.
                        </p>
                    ) : (
                        liveSpendingByCategory
                            .sort((a, b) => b.value - a.value)
                            .map((cat, i) => {
                                const isTop = cat.name === maxCategory?.name;
                                const total = liveSpendingByCategory.reduce((s, c) => s + c.value, 0);
                                const pct = (cat.value / total) * 100;
                                return (
                                    <div
                                        key={cat.name}
                                        className={`reports-cat-row ${isTop ? 'is-top' : ''}`}
                                        style={{ animationDelay: `${i * 55}ms` }}
                                    >
                                        <div className="reports-cat-info">
                                            <span className="reports-cat-bar-dot" style={{ background: cat.color }} />
                                            <span style={{ fontSize: '1rem', lineHeight: 1 }}>{cat.emoji}</span>
                                            <span className="reports-cat-name">{cat.name}</span>
                                            {isTop && <span className="badge badge-yellow">Top</span>}
                                        </div>
                                        <div className="reports-cat-bar-wrap">
                                            <div className="reports-cat-track">
                                                <div
                                                    className="reports-cat-fill"
                                                    style={{
                                                        width: catVisible ? `${pct}%` : '0%',
                                                        background: `linear-gradient(90deg, ${cat.color}aa, ${cat.color})`,
                                                        transitionDelay: catVisible ? `${i * 55}ms` : '0ms',
                                                    }}
                                                />
                                            </div>
                                        </div>
                                        <span className="reports-cat-val">{formatCurrency(cat.value)}</span>
                                        <span className="reports-cat-pct">{Math.round(pct)}%</span>
                                    </div>
                                );
                            })
                    )}
                </div>
            </div>
        </div>
    );
}
