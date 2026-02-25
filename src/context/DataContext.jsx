import React, { createContext, useContext, useState, useCallback, useMemo } from 'react';
import { initialTransactions, initialBudgets, initialAccounts, initialCategories, initialMonthlyData } from '../data/initialData';

const DataContext = createContext(null);

export function DataProvider({ children }) {
    const [transactions, setTransactions] = useState(initialTransactions);
    const [budgets, setBudgets] = useState(initialBudgets);
    const [accounts, setAccounts] = useState(initialAccounts);
    const [categories, setCategories] = useState(initialCategories);
    // In a real app, monthly data would be computed from transactions, but for now we keep the mock structure
    const [monthlyData, setMonthlyData] = useState(initialMonthlyData);

    // --- Transactions ---
    const addTransaction = useCallback((newTxt) => {
        setTransactions(prev => [{
            id: `tx-${Date.now()}`,
            ...newTxt
        }, ...prev]);
        // TODO: Ideally, adding a transaction should also update the relevant account balance
        // and budget spent amount, and re-calculate monthlyData. We'll add this in later phases.
    }, []);

    const deleteTransaction = useCallback((id) => {
        setTransactions(prev => prev.filter(t => t.id !== id));
    }, []);

    const updateTransaction = useCallback((id, updates) => {
        setTransactions(prev => prev.map(t => t.id === id ? { ...t, ...updates } : t));
    }, []);

    // --- Budgets ---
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
        return categories.find(c => c.id === id) || { name: 'Unknown', color: '#8FA0B5', bgColor: '#EAF0F8', icon: '❓' };
    }, [categories]);

    const formatCurrency = useCallback((value) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(value);
    }, []);

    const formatDate = useCallback((dateStr) => {
        const date = new Date(dateStr + (dateStr.includes('T') ? '' : 'T00:00:00'));
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    }, []);

    const formatDateShort = useCallback((dateStr) => {
        const date = new Date(dateStr + (dateStr.includes('T') ? '' : 'T00:00:00'));
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }, []);

    // --- Derived Data ---
    // In Phase 4, we will compute this dynamically. For now, we mock spendingByCategory based on initial data.
    const spendingByCategory = useMemo(() => {
        return categories.map(cat => {
            const spent = budgets.find(b => b.category === cat.id)?.spent || 0;
            return {
                name: cat.name,
                value: spent + (Math.random() * 500), // kept random padding from original mock for visual weight
                color: cat.color
            };
        }).filter(c => c.value > 0);
    }, [categories, budgets]);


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
        setAccounts, // Basic setter for now

        categories,
        getCategoryById,

        monthlyData,
        spendingByCategory,
        formatCurrency,
        formatDate,
        formatDateShort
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
