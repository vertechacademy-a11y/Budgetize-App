import './BalanceHeroCard.css';
import { useEffect, useRef, useState } from 'react';
import { TrendingUp, TrendingDown, PiggyBank, ArrowUpRight } from 'lucide-react';
import { useData } from '../../context/DataContext';

function useCountUp(target, duration = 900) {
    const [value, setValue] = useState(0);
    useEffect(() => {
        let startTime = null;
        const step = (timestamp) => {
            if (!startTime) startTime = timestamp;
            const progress = Math.min((timestamp - startTime) / duration, 1);
            // ease-out cubic
            const eased = 1 - Math.pow(1 - progress, 3);
            setValue(target * eased);
            if (progress < 1) requestAnimationFrame(step);
        };
        const raf = requestAnimationFrame(step);
        return () => cancelAnimationFrame(raf);
    }, [target, duration]);
    return value;
}

export default function BalanceHeroCard({
    balance = 24905.20,
    income = 5000,
    expenses = 2640,
    trend = 8.2,
}) {
    const { formatCurrency } = useData();
    const cardRef = useRef(null);
    const savings = income - expenses;
    const savingsRate = Math.round((savings / income) * 100);
    const animatedBalance = useCountUp(balance, 900);

    // 3D mouse tilt (desktop only)
    const handleMouseMove = (e) => {
        const card = cardRef.current;
        if (!card) return;
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        const rotateX = ((y - centerY) / centerY) * -4;
        const rotateY = ((x - centerX) / centerX) * 4;
        card.style.transform = `perspective(1200px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateZ(4px)`;
    };

    const handleMouseLeave = () => {
        const card = cardRef.current;
        if (!card) return;
        card.style.transition = 'transform 0.55s cubic-bezier(0.23, 1, 0.32, 1)';
        card.style.transform = 'perspective(1200px) rotateX(0deg) rotateY(0deg) translateZ(0px)';
        setTimeout(() => {
            if (card) card.style.transition = '';
        }, 550);
    };

    const handleMouseEnter = () => {
        const card = cardRef.current;
        if (card) card.style.transition = 'transform 0.12s ease';
    };

    return (
        <div
            ref={cardRef}
            className="hero-card"
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            onMouseEnter={handleMouseEnter}
        >
            {/* Decorative glow blobs */}
            <div className="hero-blob hero-blob-1" aria-hidden="true" />
            <div className="hero-blob hero-blob-2" aria-hidden="true" />

            {/* Grain overlay */}
            <div className="hero-grain" aria-hidden="true" />

            {/* Header row */}
            <div className="hero-header">
                <div className="hero-label-row">
                    <div className="hero-chip">
                        <span className="hero-chip-dot" />
                        <span>Total Balance</span>
                    </div>
                </div>
                <div className="hero-logo-mark">
                    <img src="/logo.png" alt="" aria-hidden="true" />
                </div>
            </div>

            {/* Balance */}
            <div className="hero-balance">
                <p className="hero-balance-value">
                    {formatCurrency(animatedBalance)}
                </p>
                <div className="hero-trend">
                    <TrendingUp size={13} />
                    <span>+{trend}% this month</span>
                </div>
            </div>

            {/* Stats row */}
            <div className="hero-stats">
                <div className="hero-stat">
                    <div className="hero-stat-icon hero-stat-income">
                        <TrendingUp size={13} strokeWidth={2.5} />
                    </div>
                    <div>
                        <p className="hero-stat-label">Income</p>
                        <p className="hero-stat-value">{formatCurrency(income)}</p>
                    </div>
                </div>

                <div className="hero-stat-divider" aria-hidden="true" />

                <div className="hero-stat">
                    <div className="hero-stat-icon hero-stat-expense">
                        <TrendingDown size={13} strokeWidth={2.5} />
                    </div>
                    <div>
                        <p className="hero-stat-label">Expenses</p>
                        <p className="hero-stat-value">{formatCurrency(expenses)}</p>
                    </div>
                </div>

                <div className="hero-stat-divider" aria-hidden="true" />

                <div className="hero-stat">
                    <div className="hero-stat-icon hero-stat-savings">
                        <PiggyBank size={13} strokeWidth={2.5} />
                    </div>
                    <div>
                        <p className="hero-stat-label">Saved</p>
                        <p className="hero-stat-value">{formatCurrency(savings)}</p>
                    </div>
                </div>

                <div className="hero-stat-divider" aria-hidden="true" />

                <div className="hero-stat">
                    <div className="hero-stat-icon hero-stat-rate">
                        <ArrowUpRight size={13} strokeWidth={2.5} />
                    </div>
                    <div>
                        <p className="hero-stat-label">Rate</p>
                        <p className="hero-stat-value">{savingsRate}%</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
