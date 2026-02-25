import './Reports.css';
import { useState, useRef, useEffect } from 'react';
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

const barTooltip = ({ active, payload, label, formatCurrency }) => {
    if (!active || !payload?.length) return null;
    return (
        <div className="chart-tooltip">
            <p className="chart-tooltip-label">{label}</p>
            {payload.map(p => (
                <p key={p.name} style={{ color: p.name === 'income' ? '#2ECC71' : '#3498DB' }}>
                    {p.name === 'income' ? 'Income' : 'Expenses'}: {formatCurrency(p.value)}
                </p>
            ))}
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

export default function Reports() {
    const { monthlyData, spendingByCategory, formatCurrency } = useData();
    const [period, setPeriod] = useState('6m');
    const periods = ['1m', '3m', '6m', '1y'];
    const [catRef, catVisible] = useCatReveal();

    const savingsData = monthlyData.map(m => ({ ...m, savings: m.income - m.expenses }));
    const ytdIncome = monthlyData.reduce((s, m) => s + m.income, 0);
    const ytdExpenses = monthlyData.reduce((s, m) => s + m.expenses, 0);
    const ytdSavings = ytdIncome - ytdExpenses;
    const savingsRate = Math.round((ytdSavings / ytdIncome) * 100);
    const maxCategory = spendingByCategory.reduce((a, b) => a.value > b.value ? a : b, {});

    return (
        <div className="reports-page">
            {/* ── Header ── */}
            <div className="page-header">
                <div>
                    <h1 className="page-title">Reports</h1>
                    <p className="page-subtitle">Year-to-date financial overview</p>
                </div>
                <div className="reports-period">
                    {periods.map(p => (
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

            {/* ── YTD Stat Cards ── */}
            <div className="reports-ytd-grid">
                {[
                    { label: 'YTD Income', value: ytdIncome, icon: TrendingUp, color: '#2ECC71', trend: '+14%' },
                    { label: 'YTD Expenses', value: ytdExpenses, icon: TrendingDown, color: '#3498DB', trend: '-8%' },
                    { label: 'YTD Savings', value: ytdSavings, icon: PiggyBank, color: '#F39C12', trend: '+52%' },
                    { label: 'Savings Rate', value: `${savingsRate}%`, icon: Target, color: '#8E44AD', trend: '+3pts', raw: true },
                ].map(({ label, value, icon: Icon, color, trend, raw }, i) => (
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
                                <span className="reports-ytd-trend">{trend}</span>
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
                    <div className="card-header"><h2 className="card-title">Monthly Breakdown</h2></div>
                    <div style={{ padding: '8px 24px 24px' }}>
                        <ResponsiveContainer width="100%" height={240}>
                            <BarChart data={monthlyData} barCategoryGap="30%" barGap={4}>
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
                                <Tooltip content={(props) => barTooltip({ ...props, formatCurrency })} cursor={{ fill: 'rgba(0,0,0,0.04)', radius: 8 }} />
                                <Bar dataKey="income" name="income" shape={<GradientBar gradientId="rIncGrad" />} animationDuration={800} animationEasing="ease-out" />
                                <Bar dataKey="expenses" name="expenses" shape={<GradientBar gradientId="rExpGrad" />} animationDuration={800} animationEasing="ease-out" />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="card reports-area-card">
                    <div className="card-header"><h2 className="card-title">Savings Trend</h2></div>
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
                                <Tooltip content={({ active, payload, label }) =>
                                    active && payload?.length ? (
                                        <div className="chart-tooltip">
                                            <p className="chart-tooltip-label">{label}</p>
                                            <p style={{ color: '#F39C12' }}>Saved: {formatCurrency(payload[0].value)}</p>
                                        </div>
                                    ) : null
                                } />
                                <Area type="monotone" dataKey="savings" stroke="#F39C12" strokeWidth={2.5} fill="url(#savGrad)" dot={false} activeDot={{ r: 5, fill: '#F39C12', strokeWidth: 0 }} animationDuration={1000} animationEasing="ease-out" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/* ── Category Breakdown ── */}
            <div className="card reports-cat-card">
                <div className="card-header">
                    <h2 className="card-title">Spending by Category</h2>
                    <span className="badge badge-blue">February 2025</span>
                </div>
                <div className="reports-cat-list" ref={catRef}>
                    {spendingByCategory
                        .sort((a, b) => b.value - a.value)
                        .map((cat, i) => {
                            const isTop = cat.name === maxCategory.name;
                            const total = spendingByCategory.reduce((s, c) => s + c.value, 0);
                            const pct = (cat.value / total) * 100;
                            return (
                                <div
                                    key={cat.name}
                                    className={`reports-cat-row ${isTop ? 'is-top' : ''}`}
                                    style={{ animationDelay: `${i * 55}ms` }}
                                >
                                    <div className="reports-cat-info">
                                        <span className="reports-cat-bar-dot" style={{ background: cat.color }} />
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
                        })}
                </div>
            </div>
        </div>
    );
}
