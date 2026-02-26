import './MobileHeader.css';
import { Menu, Bell, Settings } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useToast } from '../../context/ToastContext';

export default function MobileHeader() {
    const { toast } = useToast();
    return (
        <header className="mobile-header">
            {/* Logo */}
            <Link to="/" className="mobile-header-logo">
                <img src="/logo.png" alt="Budgetize" className="mobile-header-logo-img" />
                <span className="mobile-header-logo-text">Budgetize</span>
            </Link>

            {/* Actions */}
            <div className="mobile-header-actions">
                <button
                    className="mobile-header-btn"
                    aria-label="Notifications"
                    onClick={() => toast('You\'re all caught up!', 'success')}
                >
                    <Bell size={18} strokeWidth={1.8} />
                    <span className="mobile-header-dot" />
                </button>
                <Link to="/settings" className="mobile-header-btn" aria-label="Settings">
                    <Settings size={18} strokeWidth={1.8} />
                </Link>
            </div>
        </header>
    );
}
