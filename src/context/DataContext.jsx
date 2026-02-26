import React, { createContext, useContext, useState, useCallback, useMemo, useEffect } from 'react';
import { initialTransactions, initialBudgets, initialAccounts, initialCategories, initialMonthlyData } from '../data/initialData';

const DataContext = createContext(null);

/* ── helpers ── */
const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** Return the YYYY-MM string for a transaction date */
function txYearMonth(dateStr) {
    const d = new Date(dateStr + (dateStr.includes('T') ? '' : 'T00:00:00'));
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

/** Return short month label "Feb" for a YYYY-MM string */
function ymLabel(ym) {
    const [, m] = ym.split('-');
    return MONTH_NAMES[parseInt(m, 10) - 1];
}

/** Generate last N calendar months as YYYY-MM strings, ending this month */
function lastNMonths(n) {
    const now = new Date();
    const result = [];
    for (let i = n - 1; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        result.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
    }
    return result;
}

export function DataProvider({ children }) {
    const [transactions, setTransactions] = useState(initialTransactions);
    const [budgets, setBudgets] = useState(initialBudgets);
    const [accounts, setAccounts] = useState(initialAccounts);
    const [categories] = useState(initialCategories);

    // --- Phase 6: User Preferences ---
    const [currency, setCurrency] = useState(() => localStorage.getItem('budgetize_currency') || 'USD');
    const [theme, setTheme] = useState(() => localStorage.getItem('budgetize_theme') || 'light');

    // --- Phase 10: User Profile ---
    const [userData, setUserDataState] = useState(() => {
        const saved = localStorage.getItem('budgetize_user');
        return saved ? JSON.parse(saved) : { name: 'Alex Johnson', email: 'alex@budgetize.app', avatar: null };
    });

    const setUserData = useCallback((newData) => {
        setUserDataState(newData);
        localStorage.setItem('budgetize_user', JSON.stringify(newData));
    }, []);

    const wipeAllData = useCallback(() => {
        localStorage.clear();
        window.location.reload();
    }, []);

    useEffect(() => {
        localStorage.setItem('budgetize_currency', currency);
    }, [currency]);

    useEffect(() => {
        localStorage.setItem('budgetize_theme', theme);
        if (theme === 'dark') {
            document.body.setAttribute('data-theme', 'dark');
        } else {
            document.body.removeAttribute('data-theme');
        }
    }, [theme]);

    // --- Transactions CRUD ---
    const addTransaction = useCallback((newTx) => {
        setTransactions(prev => [{
            id: `tx-${Date.now()}`,
            ...newTx
        }, ...prev]);
    }, []);

    const updateTransaction = useCallback((id, updates) => {
        setTransactions(prev => prev.map(t => t.id === id ? { ...t, ...updates } : t));
    }, []);

    const deleteTransaction = useCallback((id) => {
        setTransactions(prev => prev.filter(t => t.id !== id));
    }, []);

    // --- Budgets CRUD ---
    const addBudget = useCallback((newBudget) => {
        setBudgets(prev => [...prev, {
            id: `b-${Date.now()}`,
            spent: 0,
            ...newBudget
        }]);
    }, []);

    const updateBudget = useCallback((id, updates) => {
        setBudgets(prev => prev.map(b => b.id === id ? { ...b, ...updates } : b));
    }, []);

    const deleteBudget = useCallback((id) => {
        setBudgets(prev => prev.filter(b => b.id !== id));
    }, []);

    // --- Helpers ---
    const getCategoryById = useCallback((id) => {
        return categories.find(c => c.id === id) || {
            name: 'Unknown', color: '#8FA0B5', bgColor: '#EAF0F8', emoji: '❓', icon: '❓'
        };
    }, [categories]);

    const formatCurrency = useCallback((value) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: currency,
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(value);
    }, [currency]);

    const formatDate = useCallback((dateStr) => {
        const date = new Date(dateStr + (dateStr.includes('T') ? '' : 'T00:00:00'));
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    }, []);

    const formatDateShort = useCallback((dateStr) => {
        const date = new Date(dateStr + (dateStr.includes('T') ? '' : 'T00:00:00'));
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }, []);

    // ─── DERIVED DATA (from real transactions) ────────────────────────────────

    /**
     * monthlyData — last 12 months, computed from transactions.
     * Falls back to initialMonthlyData for months without any transactions
     * so charts still show historic shape.
     */
    const monthlyData = useMemo(() => {
        const months = lastNMonths(12);

        // Build a lookup of initialMonthlyData by label for fallback
        const fallbackMap = {};
        initialMonthlyData.forEach(m => { fallbackMap[m.month] = m; });

        // Aggregate real transactions
        const agg = {};
        months.forEach(ym => { agg[ym] = { income: 0, expenses: 0 }; });
        transactions.forEach(tx => {
            const ym = txYearMonth(tx.date);
            if (!agg[ym]) return; // outside 12-month window
            if (tx.amount > 0) {
                agg[ym].income += tx.amount;
            } else {
                agg[ym].expenses += Math.abs(tx.amount);
            }
        });

        return months.map(ym => {
            const label = ymLabel(ym);
            const real = agg[ym];
            // If no transactions yet for this month, use fallback historic data
            if (real.income === 0 && real.expenses === 0 && fallbackMap[label]) {
                return { month: label, income: fallbackMap[label].income, expenses: fallbackMap[label].expenses };
            }
            return {
                month: label,
                income: Math.round(real.income),
                expenses: Math.round(real.expenses),
            };
        });
    }, [transactions]);

    /**
     * spendingByCategory — absolute expense sums per category for the most recent month.
     */
    const spendingByCategory = useMemo(() => {
        if (transactions.length === 0) {
            // Fallback to budget spent values
            return budgets.map(b => {
                const cat = getCategoryById(b.category);
                return { name: cat.name, value: b.spent, color: cat.color, emoji: cat.emoji };
            }).filter(c => c.value > 0);
        }

        // Find the most recent transaction month
        const latestYM = transactions
            .map(tx => txYearMonth(tx.date))
            .sort()
            .at(-1);

        const map = {};
        transactions.forEach(tx => {
            if (tx.amount >= 0) return; // skip income
            if (txYearMonth(tx.date) !== latestYM) return;
            const cat = getCategoryById(tx.category);
            if (!map[cat.name]) map[cat.name] = { name: cat.name, value: 0, color: cat.color, emoji: cat.emoji };
            map[cat.name].value += Math.abs(tx.amount);
        });

        if (Object.keys(map).length === 0) {
            return budgets.map(b => {
                const cat = getCategoryById(b.category);
                return { name: cat.name, value: b.spent, color: cat.color, emoji: cat.emoji };
            }).filter(c => c.value > 0);
        }

        return Object.values(map).sort((a, b) => b.value - a.value);
    }, [transactions, budgets, getCategoryById]);

    /**
     * currentMonthKPIs — income, expenses, savings, balance for the most recent transaction month.
     * Uses the latest transaction month (not system date) so seed data in 2025 works in 2026.
     */
    const currentMonthKPIs = useMemo(() => {
        // Derive the reference month from the most recent transaction
        const latestYM = transactions.length > 0
            ? transactions.map(tx => txYearMonth(tx.date)).sort().at(-1)
            : null;

        let income = 0;
        let expenses = 0;
        if (latestYM) {
            transactions.forEach(tx => {
                if (txYearMonth(tx.date) !== latestYM) return;
                if (tx.amount > 0) income += tx.amount;
                else expenses += Math.abs(tx.amount);
            });
        }

        const totalBalance = accounts.reduce((s, a) => s + a.balance, 0);

        return {
            totalBalance: Math.round(totalBalance * 100) / 100,
            monthIncome: Math.round(income),
            monthExpenses: Math.round(expenses),
            monthlySavings: Math.round(income - expenses),
            savingsRate: income > 0 ? Math.round(((income - expenses) / income) * 100) : 0,
            latestMonth: latestYM ? latestYM.slice(5) : null, // "02" for February
        };
    }, [transactions, accounts]);

    const value = {
        transactions,
        addTransaction,
        updateTransaction,
        deleteTransaction,

        budgets,
        addBudget,
        updateBudget,
        deleteBudget,

        accounts,
        setAccounts,

        categories,
        getCategoryById,

        // Derived — computed from transactions
        monthlyData,
        spendingByCategory,
        currentMonthKPIs,

        // Phase 6 Preferences
        currency, setCurrency,
        theme, setTheme,

        // Phase 10 Profile
        userData, setUserData,
        wipeAllData,

        // Helpers
        formatCurrency,
        formatDate,
        formatDateShort,
    };

    return (
        <DataContext.Provider value={value}>
            {children}
        </DataContext.Provider>
    );
}

export function useData() {
    const context = useContext(DataContext);
    if (!context) {
        throw new Error('useData must be used within a DataProvider');
    }
    return context;
}
