import './Settings.css';
import { useState } from 'react';
import { User, Bell, CreditCard, Lock, Globe, Trash2, ChevronRight, Camera, Check } from 'lucide-react';

const navItems = [
    { id: 'profile', icon: User, label: 'Profile' },
    { id: 'notifs', icon: Bell, label: 'Notifications' },
    { id: 'billing', icon: CreditCard, label: 'Billing' },
    { id: 'security', icon: Lock, label: 'Security' },
    { id: 'prefs', icon: Globe, label: 'Preferences' },
];

function Toggle({ on, onToggle }) {
    return (
        <button
            type="button"
            className={`toggle ${on ? 'on' : ''}`}
            onClick={onToggle}
            role="switch"
            aria-checked={on}
        >
            <span className="toggle-thumb" />
        </button>
    );
}

export default function Settings() {
    const [active, setActive] = useState('profile');
    const [saved, setSaved] = useState(false);
    const [toggles, setToggles] = useState({
        emailDigest: true, pushBudget: true, pushTx: false,
        weeklyReport: true, mktEmails: false,
    });

    const flipToggle = (key) => setToggles(t => ({ ...t, [key]: !t[key] }));

    const handleSave = () => {
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
    };

    return (
        <div className="settings-page">
            <div className="page-header">
                <div>
                    <h1 className="page-title">Settings</h1>
                    <p className="page-subtitle">Manage your account and preferences</p>
                </div>
            </div>

            <div className="settings-layout">
                {/* ── Side Nav ── */}
                <div className="card settings-nav-card">
                    {navItems.map(({ id, icon: Icon, label }) => (
                        <button
                            key={id}
                            className={`settings-nav-item ${active === id ? 'active' : ''}`}
                            onClick={() => setActive(id)}
                        >
                            <Icon size={16} strokeWidth={2} />
                            <span>{label}</span>
                            <ChevronRight size={13} className="settings-nav-arrow" />
                        </button>
                    ))}
                </div>

                {/* ── Content Panel ── */}
                <div className="card settings-panel">

                    {/* PROFILE */}
                    {active === 'profile' && (
                        <div>
                            <p className="settings-section-title">Profile Information</p>
                            <div className="settings-avatar-row">
                                {/* Gradient avatar ring */}
                                <div className="settings-avatar-ring">
                                    <div className="settings-avatar-inner">AJ</div>
                                    <button className="settings-avatar-edit" aria-label="Change photo">
                                        <Camera size={12} />
                                    </button>
                                </div>
                                <div>
                                    <p className="settings-avatar-name">Alex Johnson</p>
                                    <p className="settings-avatar-sub">alex@budgetize.app · Member since Jan 2024</p>
                                </div>
                            </div>

                            <div className="settings-form">
                                <div className="settings-form-row">
                                    <div className="settings-field">
                                        <label className="settings-label">First Name</label>
                                        <input className="input settings-input" defaultValue="Alex" />
                                    </div>
                                    <div className="settings-field">
                                        <label className="settings-label">Last Name</label>
                                        <input className="input settings-input" defaultValue="Johnson" />
                                    </div>
                                </div>
                                <div className="settings-field">
                                    <label className="settings-label">Email Address</label>
                                    <input className="input settings-input" type="email" defaultValue="alex@budgetize.app" />
                                </div>
                                <div className="settings-field">
                                    <label className="settings-label">Phone Number</label>
                                    <input className="input settings-input" type="tel" defaultValue="+1 (555) 123-4567" />
                                </div>
                                <button
                                    className={`btn btn-primary settings-save-btn ${saved ? 'saved' : ''}`}
                                    onClick={handleSave}
                                    style={{ width: 'fit-content' }}
                                >
                                    {saved ? <><Check size={14} /> Saved!</> : 'Save Changes'}
                                </button>
                            </div>

                            {/* Danger zone */}
                            <div className="settings-danger-zone">
                                <p className="settings-section-title" style={{ color: 'var(--red)', borderColor: 'var(--red-light)' }}>
                                    Danger Zone
                                </p>
                                <div className="settings-danger-row">
                                    <div>
                                        <p className="settings-field-label">Delete Account</p>
                                        <p className="settings-field-sub">Permanently delete your account and all data</p>
                                    </div>
                                    <button className="btn" style={{ background: 'var(--red-light)', color: 'var(--red)', border: '1.5px solid var(--red)', borderRadius: 'var(--r-full)', fontSize: '0.8rem', fontWeight: 700, padding: '8px 18px' }}>
                                        <Trash2 size={13} /> Delete
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* NOTIFICATIONS */}
                    {active === 'notifs' && (
                        <div>
                            <p className="settings-section-title">Notification Preferences</p>
                            {[
                                { key: 'emailDigest', label: 'Weekly Email Digest', sub: 'Summary of your financial activity' },
                                { key: 'pushBudget', label: 'Budget Alerts', sub: 'Notify me when I\'m near a limit' },
                                { key: 'pushTx', label: 'Transaction Alerts', sub: 'Every transaction on your accounts' },
                                { key: 'weeklyReport', label: 'Weekly Report', sub: 'Sent every Monday morning' },
                                { key: 'mktEmails', label: 'Product Announcements', sub: 'Tips, updates, and feature releases' },
                            ].map(({ key, label, sub }) => (
                                <div key={key} className="settings-toggle-row">
                                    <div>
                                        <p className="settings-field-label">{label}</p>
                                        {sub && <p className="settings-field-sub">{sub}</p>}
                                    </div>
                                    <Toggle on={toggles[key]} onToggle={() => flipToggle(key)} />
                                </div>
                            ))}
                        </div>
                    )}

                    {/* PREFERENCES */}
                    {active === 'prefs' && (
                        <div>
                            <p className="settings-section-title">Display Preferences</p>
                            {[
                                { label: 'Currency', options: ['USD ($)', 'EUR (€)', 'GBP (£)', 'CAD ($)'] },
                                { label: 'Language', options: ['English', 'Spanish', 'French', 'German'] },
                                { label: 'Date Format', options: ['MM/DD/YYYY', 'DD/MM/YYYY', 'YYYY-MM-DD'] },
                                { label: 'Week Starts', options: ['Sunday', 'Monday'] },
                            ].map(({ label, options }) => (
                                <div key={label} className="settings-select-row">
                                    <div>
                                        <p className="settings-field-label">{label}</p>
                                    </div>
                                    <select className="input settings-select">
                                        {options.map(o => <option key={o}>{o}</option>)}
                                    </select>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* OTHER TABS — placeholder */}
                    {(active === 'billing' || active === 'security') && (
                        <div className="settings-coming-soon">
                            <div className="empty-state-icon" style={{ width: 56, height: 56, borderRadius: 50, background: 'var(--surface-2)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', color: 'var(--text-muted)' }}>
                                {active === 'billing' ? <CreditCard size={24} /> : <Lock size={24} />}
                            </div>
                            <p style={{ fontWeight: 700, color: 'var(--text)', marginBottom: 8 }}>
                                {active === 'billing' ? 'Billing' : 'Security'} Coming Soon
                            </p>
                            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                                This section is currently in development.
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
