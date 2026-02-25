import './Accounts.css';
import { useState } from 'react';
import { Eye, EyeOff, Plus, CreditCard, Building2, TrendingUp } from 'lucide-react';
import { AreaChart, Area, ResponsiveContainer, Tooltip } from 'recharts';
import { useData } from '../context/DataContext';

const balanceTrend = [
    { m: 'Aug', v: 20100 }, { m: 'Sep', v: 21400 }, { m: 'Oct', v: 20800 },
    { m: 'Nov', v: 22600 }, { m: 'Dec', v: 23100 }, { m: 'Jan', v: 22900 },
    { m: 'Feb', v: 24905 },
];

const accountColors = {
    checking: '#2ECC71',
    savings: '#3498DB',
    investment: '#8E44AD',
    credit: '#E74C3C',
};

const accountIcons = {
    checking: Building2,
    savings: TrendingUp,
    investment: TrendingUp,
    credit: CreditCard,
};

export default function Accounts() {
    const { accounts, formatCurrency } = useData();
    const [hidden, setHidden] = useState(false);

    const totalAssets = accounts.filter(a => a.type !== 'credit').reduce((s, a) => s + a.balance, 0);
    const totalDebt = accounts.filter(a => a.type === 'credit').reduce((s, a) => s + Math.abs(a.balance), 0);
    const netWorth = totalAssets - totalDebt;

    const maskValue = (v) => hidden ? '•••••' : formatCurrency(v);

    return (
        <div className="accounts-page">
            {/* ── Header ── */}
            <div className="page-header">
                <div>
                    <h1 className="page-title">Accounts</h1>
                    <p className="page-subtitle">All your linked financial accounts</p>
                </div>
                <div style={{ display: 'flex', gap: 12 }}>
                    <button
                        className="btn btn-ghost"
                        style={{ border: '1.5px solid var(--border)', borderRadius: 'var(--r-full)', padding: '9px 18px' }}
                        onClick={() => setHidden(h => !h)}
                    >
                        {hidden ? <Eye size={14} /> : <EyeOff size={14} />}
                        {hidden ? 'Show' : 'Hide'}
                    </button>
                    <button className="btn btn-primary"><Plus size={14} /> Add Account</button>
                </div>
            </div>

            {/* ── Net Worth Banner ── */}
            <div className="accounts-banner">
                <div className="accounts-blob accounts-blob-1" aria-hidden="true" />
                <div className="accounts-blob accounts-blob-2" aria-hidden="true" />

                <div className="accounts-banner-inner">
                    <div className="accounts-networth">
                        <p className="accounts-networth-label">Net Worth</p>
                        <p className="accounts-networth-val">{maskValue(netWorth)}</p>
                        <div className="accounts-trend">
                            <TrendingUp size={13} />
                            <span>+{formatCurrency(2005)} this month</span>
                        </div>
                    </div>

                    <div className="accounts-banner-chart">
                        <ResponsiveContainer width="100%" height={80}>
                            <AreaChart data={balanceTrend} margin={{ top: 4, right: 4, left: 4, bottom: 4 }}>
                                <defs>
                                    <linearGradient id="nwGrad" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="0%" stopColor="#2ECC71" stopOpacity={0.3} />
                                        <stop offset="100%" stopColor="#2ECC71" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <Area
                                    type="monotone"
                                    dataKey="v"
                                    stroke="#2ECC71"
                                    strokeWidth={3}
                                    fill="url(#nwGrad)"
                                    dot={false}
                                    activeDot={{ r: 4, fill: '#2ECC71', strokeWidth: 0 }}
                                    animationDuration={1000}
                                />
                                <Tooltip
                                    content={({ active, payload }) =>
                                        active && payload?.length
                                            ? <div className="chart-tooltip">{formatCurrency(payload[0].value)}</div>
                                            : null
                                    }
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>

                    <div className="accounts-banner-summary">
                        <div className="accounts-summary-item">
                            <p className="accounts-summary-label">Total Assets</p>
                            <p className="accounts-summary-val assets">{maskValue(totalAssets)}</p>
                        </div>
                        <div className="accounts-summary-divider" />
                        <div className="accounts-summary-item">
                            <p className="accounts-summary-label">Total Debt</p>
                            <p className="accounts-summary-val debt">{maskValue(totalDebt)}</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* ── Account Cards Grid ── */}
            <div className="accounts-grid">
                {accounts.map((acct, i) => {
                    const acctColor = accountColors[acct.type] || '#3498DB';
                    const AcctIcon = accountIcons[acct.type] || Building2;
                    const isCredit = acct.type === 'credit';
                    const bal = isCredit ? Math.abs(acct.balance) : acct.balance;

                    return (
                        <div
                            key={acct.id}
                            className="account-card"
                            style={{
                                '--acct-color': acctColor,
                                animationDelay: `${i * 60}ms`,
                            }}
                        >
                            {/* Left color accent */}
                            <div className="account-left-bar" />

                            <div className="account-card-inner">
                                {/* Top row */}
                                <div className="account-card-top">
                                    <div className="account-icon" style={{ background: `${acctColor}18`, color: acctColor }}>
                                        <AcctIcon size={18} strokeWidth={2} />
                                    </div>
                                    <div className="account-type-badge" style={{ background: `${acctColor}18`, color: acctColor }}>
                                        {acct.type.charAt(0).toUpperCase() + acct.type.slice(1)}
                                    </div>
                                </div>

                                {/* Institution & name */}
                                <div className="account-names">
                                    <p className="account-institution">{acct.institution}</p>
                                    <p className="account-name">{acct.name}</p>
                                </div>

                                {/* Balance */}
                                <div className="account-balance-row">
                                    <div>
                                        <p className="account-balance-label">{isCredit ? 'Outstanding Balance' : 'Available Balance'}</p>
                                        <p className={`account-balance ${isCredit ? 'debt' : ''}`}>
                                            {hidden ? '•••••' : formatCurrency(acct.balance)}
                                        </p>
                                    </div>
                                </div>

                                {/* Account number */}
                                <div className="account-number">
                                    <span className="account-number-masked">●●●● ●●●● ●●●●</span>
                                    <span className="account-number-last"> {acct.last4}</span>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
