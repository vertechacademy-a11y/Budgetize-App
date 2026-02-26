import './Sidebar.css';
import { NavLink, Link } from 'react-router-dom';
import {
    LayoutDashboard, Target, ArrowLeftRight, Wallet,
    BarChart3, Settings, LogOut, TrendingUp
} from 'lucide-react';

const navItems = [
    { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/budgets', icon: Target, label: 'Budgets' },
    { to: '/transactions', icon: ArrowLeftRight, label: 'Transactions' },
    { to: '/accounts', icon: Wallet, label: 'Accounts' },
    { to: '/reports', icon: BarChart3, label: 'Reports' },
    { to: '/settings', icon: Settings, label: 'Settings' },
];

import { useData } from '../../context/DataContext';

export default function Sidebar() {
    const { userData } = useData();

    return (
        <aside className="sidebar">
            {/* Logo */}
            <Link to="/" className="sidebar-logo" style={{ textDecoration: 'none' }}>
                <div className="sidebar-logo-img-wrap">
                    <img src="/logo.png" alt="Budgetize" className="sidebar-logo-img" />
                </div>
                <span className="sidebar-logo-text">Budgetize</span>
            </Link>

            {/* Nav */}
            <nav className="sidebar-nav" role="navigation" aria-label="Main navigation">
                <p className="sidebar-nav-label">Main Menu</p>
                {navItems.map(({ to, icon: Icon, label }) => (
                    <NavLink
                        key={to}
                        to={to}
                        end={to === '/'}
                        className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
                    >
                        <span className="sidebar-link-icon">
                            <Icon size={18} strokeWidth={2} />
                        </span>
                        <span className="sidebar-link-label">{label}</span>
                    </NavLink>
                ))}
            </nav>

            {/* Upgrade CTA */}
            <div className="sidebar-footer">
                <div className="sidebar-upgrade">
                    <div className="sidebar-upgrade-icon">
                        <TrendingUp size={15} strokeWidth={2.5} />
                    </div>
                    <div className="sidebar-upgrade-text">
                        <p className="sidebar-upgrade-title">Go Premium</p>
                        <p className="sidebar-upgrade-sub">Unlock all features</p>
                    </div>
                </div>

                <div className="sidebar-sep" />

                {/* User */}
                <div className="sidebar-user">
                    <div className="sidebar-avatar-wrap">
                        <div className="sidebar-avatar">
                            {userData?.name ? userData.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() : 'U'}
                        </div>
                    </div>
                    <div className="sidebar-user-info">
                        <p className="sidebar-user-name">{userData?.name || 'User'}</p>
                        <p className="sidebar-user-email">{userData?.email || ''}</p>
                    </div>
                    <button className="sidebar-logout" title="Sign out" aria-label="Sign out">
                        <LogOut size={14} strokeWidth={2} />
                    </button>
                </div>
            </div>
        </aside>
    );
}
