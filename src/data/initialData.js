// ─── Budgetize Initial Data for Context ───

export const currentUser = {
    name: 'Alex Johnson',
    email: 'alex@budgetize.app',
    avatar: null,
    currency: 'USD',
    joinDate: '2024-01-15',
};

export const initialAccounts = [
    {
        id: 1,
        name: 'Chase Checking',
        type: 'checking',
        institution: 'Chase Bank',
        balance: 4820.50,
        last4: '4821', // Changed from 'masked: ...' so we can format it better in Accounts.jsx
        color: '#42A5F5',
        icon: 'building',
    },
    {
        id: 2,
        name: 'High-Yield Savings',
        type: 'savings',
        institution: 'Ally Bank',
        balance: 12340.00,
        last4: '9302',
        color: '#3DAA63',
        icon: 'piggy-bank',
    },
    {
        id: 3,
        name: 'Visa Platinum',
        type: 'credit',
        institution: 'Capital One',
        balance: -1205.30,
        last4: '7741',
        color: '#EF5350',
        icon: 'credit-card',
    },
    {
        id: 4,
        name: 'Brokerage',
        type: 'investment',
        institution: 'Fidelity',
        balance: 8750.00,
        last4: '2219',
        color: '#9C77F5',
        icon: 'trending-up',
    },
];

export const initialCategories = [
    { id: 'food', name: 'Food & Dining', emoji: '🍕', icon: 'utensils', color: '#F5B731', bgColor: '#FEF6E0' },
    { id: 'housing', name: 'Housing', emoji: '🏠', icon: 'home', color: '#42A5F5', bgColor: '#E3F2FD' },
    { id: 'transport', name: 'Transport', emoji: '🚗', icon: 'car', color: '#EF5350', bgColor: '#FEECEC' },
    { id: 'entertainment', name: 'Entertainment', emoji: '🍿', icon: 'play-circle', color: '#9C77F5', bgColor: '#F0EBFF' },
    { id: 'health', name: 'Health', emoji: '💊', icon: 'heart', color: '#3DAA63', bgColor: '#E8F7EE' },
    { id: 'shopping', name: 'Shopping', emoji: '🛍️', icon: 'shopping-bag', color: '#FF8C42', bgColor: '#FFF0E6' },
    { id: 'income', name: 'Income', emoji: '💰', icon: 'dollar-sign', color: '#3DAA63', bgColor: '#E8F7EE' },
    { id: 'subscriptions', name: 'Subscriptions', emoji: '📱', icon: 'refresh-cw', color: '#42A5F5', bgColor: '#E3F2FD' },
    { id: 'savings', name: 'Savings', emoji: '🐷', icon: 'piggy-bank', color: '#3DAA63', bgColor: '#E8F7EE' },
    { id: 'travel', name: 'Travel', emoji: '✈️', icon: 'map', color: '#26C6DA', bgColor: '#E0F7FA' },
    { id: 'education', name: 'Education', emoji: '📚', icon: 'book', color: '#8E44AD', bgColor: '#F5EEF8' },
    { id: 'other', name: 'Other', emoji: '📦', icon: 'more-horizontal', color: '#9AABB9', bgColor: '#F0F5FB' },
];

export const initialTransactions = [
    // Feb 2025
    { id: 'tx-1', date: '2025-02-25', name: 'Whole Foods Market', category: 'food', amount: -87.34, account: 1, note: 'Weekly groceries' }, // name changed from merchant to align with earlier mock logic
    { id: 'tx-2', date: '2025-02-24', name: 'Netflix', category: 'subscriptions', amount: -17.99, account: 1, isRecurring: true, recurringFrequency: 'monthly' },
    { id: 'tx-3', date: '2025-02-24', name: 'Shell Gas Station', category: 'transport', amount: -52.00, account: 1 },
    { id: 'tx-4', date: '2025-02-23', name: 'Chipotle', category: 'food', amount: -13.75, account: 1 },
    { id: 'tx-5', date: '2025-02-22', name: 'Spotify Premium', category: 'subscriptions', amount: -10.99, account: 1, isRecurring: true, recurringFrequency: 'yearly' },
    { id: 'tx-6', date: '2025-02-21', name: 'Salary Deposit', category: 'income', amount: 4200.00, account: 1, note: 'Monthly salary', isRecurring: true, recurringFrequency: 'bi-weekly' },
    { id: 'tx-7', date: '2025-02-20', name: 'Amazon', category: 'shopping', amount: -134.50, account: 3 },
    { id: 'tx-8', date: '2025-02-19', name: 'Planet Fitness', category: 'health', amount: -24.99, account: 1 },
    { id: 'tx-9', date: '2025-02-18', name: 'Uber', category: 'transport', amount: -18.40, account: 1 },
    { id: 'tx-10', date: '2025-02-17', name: 'Starbucks', category: 'food', amount: -6.80, account: 1 },
    { id: 'tx-11', date: '2025-02-16', name: 'CVS Pharmacy', category: 'health', amount: -32.10, account: 1 },
    { id: 'tx-12', date: '2025-02-15', name: 'Rent Payment', category: 'housing', amount: -1800.00, account: 1, note: 'Monthly rent', isRecurring: true, recurringFrequency: 'monthly' },
    { id: 'tx-13', date: '2025-02-14', name: 'Apple Music', category: 'subscriptions', amount: -10.99, account: 1, isRecurring: true, recurringFrequency: 'monthly' },
    { id: 'tx-14', date: '2025-02-13', name: 'Trader Joe\'s', category: 'food', amount: -65.20, account: 1 },
    { id: 'tx-15', date: '2025-02-12', name: 'Freelance Payment', category: 'income', amount: 800.00, account: 1, note: 'Side project' },
    // more data omitted for brevity but keeping enough to have a good view
];

export const initialBudgets = [
    { id: 'b-1', category: 'food', limit: 500, spent: 277.59, period: 'monthly' },
    { id: 'b-2', category: 'housing', limit: 2000, spent: 1920.00, period: 'monthly' },
    { id: 'b-3', category: 'transport', limit: 200, spent: 93.90, period: 'monthly' },
    { id: 'b-4', category: 'entertainment', limit: 150, spent: 28.00, period: 'monthly' },
    { id: 'b-5', category: 'health', limit: 100, spent: 57.09, period: 'monthly' },
    { id: 'b-6', category: 'shopping', limit: 300, spent: 223.80, period: 'monthly' },
    { id: 'b-7', category: 'subscriptions', limit: 80, spent: 39.97, period: 'monthly' },
];

export const initialMonthlyData = [
    { month: 'Sep', income: 4200, expenses: 2950 },
    { month: 'Oct', income: 4200, expenses: 3210 },
    { month: 'Nov', income: 5100, expenses: 3890 },
    { month: 'Dec', income: 4200, expenses: 4620 },
    { month: 'Jan', income: 4850, expenses: 3480 },
    { month: 'Feb', income: 5000, expenses: 2640 },
];
