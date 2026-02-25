import './Dashboard.css';
import { Plus, Bell, ChevronRight } from 'lucide-react';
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
import { Link } from 'react-router-dom';

/* ── 7-day mock sparkline data ── */
const balanceSpark = [22100, 23400, 22900, 24100, 23700, 24500, 24905];
const incomeSpark = [3800, 4200, 4100, 4500, 4200, 4800, 5000];
const expenseSpark = [3200, 2800, 3100, 2700, 2900, 2500, 2640];
const savingsSpark = [600, 1400, 1000, 1800, 1300, 2300, 2360];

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

/* ── Tooltips ── */
const BarTooltip = ({ active, payload, label }) => {
    const { formatCurrency } = useData();
    if (!active || !payload?.length) return null;
    return (
        <div className="chart-tooltip">
            <p className="chart-tooltip-label">{label}</p>
            {payload.map((p) => (
                <p key={p.name} style={{ color: p.name === 'income' ? '#2ECC71' : '#3498DB' }}>
                    {p.name === 'income' ? 'Income' : 'Expenses'}: {formatCurrency(p.value)}
                </p>
            ))}
        </div>
    );
};

const PieTooltip = ({ active, payload }) => {
    const { formatCurrency } = useData();
    if (!active || !payload?.length) return null;
    return (
        <div className="chart-tooltip">
            <p>{payload[0].name}: <strong>{formatCurrency(payload[0].value)}</strong></p>
        </div>
    );
};

export default function Dashboard() {
    const { transactions, monthlyData, spendingByCategory, formatCurrency, budgets, getCategoryById } = useData();
    const { toast } = useToast();
    const addTxOverlay = useOverlay();
    const recentTx = transactions.slice(0, 8);
    const monthIncome = 5000;
    const monthExpenses = 2640;
    const totalBalance = 24905.20;

    const handleOpenAddTx = () => {
        addTxOverlay.open();
    };

    const now = new Date();
    const hour = now.getHours();
    const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

    return (
        <div className="dashboard">

            {/* ── Greeting Header ── */}
            <div className="dashboard-header">
                <div>
                    <h1 className="page-title">{greeting}, Alex 👋</h1>
                    <p className="page-subtitle">February 2025 · Your finances are looking great</p>
                </div>
                <div className="dashboard-actions">
                    <button className="dash-notif-btn" aria-label="Notifications">
                        <Bell size={18} strokeWidth={1.8} />
                        <span className="dash-notif-dot" />
                    </button>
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
                <StatCard
                    label="Total Balance"
                    value={formatCurrency(totalBalance)}
                    trend={8.2}
                    trendLabel="vs last month"
                    icon={Wallet}
                    color="#2ECC71"
                    sparkData={balanceSpark}
                    delay={0}
                />
                <StatCard
                    label="Monthly Income"
                    value={formatCurrency(monthIncome)}
                    trend={19}
                    trendLabel="vs January"
                    icon={TrendingUp}
                    color="#3498DB"
                    sparkData={incomeSpark}
                    delay={80}
                />
                <StatCard
                    label="Monthly Expenses"
                    value={formatCurrency(monthExpenses)}
                    trend={-24}
                    trendLabel="vs January"
                    icon={TrendingDown}
                    color="#E74C3C"
                    sparkData={expenseSpark}
                    delay={160}
                />
                <StatCard
                    label="Monthly Savings"
                    value={formatCurrency(monthIncome - monthExpenses)}
                    trend={72}
                    trendLabel="vs January"
                    icon={PiggyBank}
                    color="#F39C12"
                    sparkData={savingsSpark}
                    delay={240}
                />
            </div>

            {/* ── Charts Row ── */}
            <div className="charts-row">

                {/* Bar Chart */}
                <div className="card chart-card">
                    <div className="card-header">
                        <h2 className="card-title">Income vs Expenses</h2>
                        <span className="badge badge-blue">Last 6 months</span>
                    </div>
                    <div className="chart-body">
                        <ResponsiveContainer width="100%" height={230}>
                            <BarChart data={monthlyData} barCategoryGap="32%" barGap={4}>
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
                            <p className="donut-center-label">Feb Total</p>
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
                    <div>
                        {recentTx.map((tx, i) => (
                            <div key={tx.id}>
                                <TransactionRow transaction={tx} />
                                {i < recentTx.length - 1 && <div className="divider" />}
                            </div>
                        ))}
                    </div>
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
