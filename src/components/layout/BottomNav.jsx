import './BottomNav.css';
import { useLocation, NavLink } from 'react-router-dom';
import { LayoutDashboard, Target, ArrowLeftRight, Wallet, BarChart3 } from 'lucide-react';

const navItems = [
    { to: '/', icon: LayoutDashboard, label: 'Home' },
    { to: '/budgets', icon: Target, label: 'Budgets' },
    { to: '/transactions', icon: ArrowLeftRight, label: 'Transfers' },
    { to: '/accounts', icon: Wallet, label: 'Accounts' },
    { to: '/reports', icon: BarChart3, label: 'Reports' },
];

export default function BottomNav() {
    return (
        <nav className="bottom-nav" role="navigation" aria-label="Main navigation">
            {navItems.map(({ to, icon: Icon, label }) => (
                <NavLink
                    key={to}
                    to={to}
                    end={to === '/'}
                    className={({ isActive }) => `bottom-nav-item ${isActive ? 'active' : ''}`}
                >
                    {({ isActive }) => (
                        <>
                            {isActive && <span className="bottom-nav-indicator" aria-hidden="true" />}
                            <span className="bottom-nav-icon-wrap">
                                <Icon size={20} strokeWidth={isActive ? 2.5 : 1.8} />
                            </span>
                            <span className="bottom-nav-label">{label}</span>
                        </>
                    )}
                </NavLink>
            ))}
        </nav>
    );
}
