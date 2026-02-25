import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { DataProvider } from './context/DataContext';
import { ToastProvider } from './context/ToastContext';
import Sidebar from './components/layout/Sidebar';
import BottomNav from './components/layout/BottomNav';
import MobileHeader from './components/layout/MobileHeader';
import PageTransition from './components/layout/PageTransition';
import Dashboard from './pages/Dashboard';
import Budgets from './pages/Budgets';
import Transactions from './pages/Transactions';
import Accounts from './pages/Accounts';
import Reports from './pages/Reports';
import Settings from './pages/Settings';

function AppRoutes() {
    const location = useLocation();
    return (
        <PageTransition key={location.pathname}>
            <Routes location={location}>
                <Route path="/" element={<Dashboard />} />
                <Route path="/budgets" element={<Budgets />} />
                <Route path="/transactions" element={<Transactions />} />
                <Route path="/accounts" element={<Accounts />} />
                <Route path="/reports" element={<Reports />} />
                <Route path="/settings" element={<Settings />} />
            </Routes>
        </PageTransition>
    );
}

export default function App() {
    return (
        <DataProvider>
            <ToastProvider>
                <BrowserRouter>
                    <div className="app-layout">
                        <Sidebar />
                        <main className="app-main">
                            {/* Frosted glass header — mobile only */}
                            <MobileHeader />
                            <div className="app-content">
                                <AppRoutes />
                            </div>
                        </main>
                        <BottomNav />
                    </div>
                </BrowserRouter>
            </ToastProvider>
        </DataProvider>
    );
}
