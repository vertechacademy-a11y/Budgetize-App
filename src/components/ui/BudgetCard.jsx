import './BudgetCard.css';
import { useState, useEffect, useRef } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { useData } from '../../context/DataContext';

/* Radial SVG Ring */
function RadialRing({ pct, color, size = 44 }) {
    const radius = 17;
    const circumference = 2 * Math.PI * radius;
    const strokeDash = (pct / 100) * circumference;
    const isOver = pct >= 100;

    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 44 44"
            className="budget-ring"
            aria-label={`${Math.round(pct)}% of budget used`}
        >
            {/* Track */}
            <circle
                cx="22" cy="22" r={radius}
                fill="none"
                stroke="rgba(0,0,0,0.07)"
                strokeWidth="3.5"
            />
            {/* Fill */}
            <circle
                cx="22" cy="22" r={radius}
                fill="none"
                stroke={color}
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeDasharray={`${Math.min(strokeDash, circumference)} ${circumference}`}
                strokeDashoffset="0"
                transform="rotate(-90 22 22)"
                className="budget-ring-fill"
            />
            {/* Center text */}
            <text
                x="22" y="26"
                textAnchor="middle"
                fontSize="9"
                fontWeight="800"
                fill={isOver ? color : 'var(--text)'}
                fontFamily="Inter, sans-serif"
            >
                {Math.round(pct)}%
            </text>
        </svg>
    );
}

export default function BudgetCard({ budget }) {
    const { getCategoryById, formatCurrency } = useData();
    const cat = getCategoryById(budget.category);
    const pct = Math.min((budget.spent / budget.limit) * 100, 105);
    const isOver = budget.spent > budget.limit;
    const isWarn = pct >= 75 && !isOver;
    const isHealthy = !isOver && !isWarn;

    const remaining = budget.limit - budget.spent;
    const ringColor = isOver ? 'var(--red)' : isWarn ? 'var(--yellow)' : cat.color;
    const barColor = isOver
        ? 'var(--red)'
        : isWarn
            ? 'var(--yellow)'
            : cat.color;

    /* IntersectionObserver for animate-on-enter */
    const cardRef = useRef(null);
    const [animated, setAnimated] = useState(false);
    useEffect(() => {
        const obs = new IntersectionObserver(
            ([entry]) => { if (entry.isIntersecting) setAnimated(true); },
            { threshold: 0.2 }
        );
        if (cardRef.current) obs.observe(cardRef.current);
        return () => obs.disconnect();
    }, []);

    return (
        <div
            ref={cardRef}
            className={`budget-card ${animated ? 'animated' : ''} ${isOver ? 'is-over' : isWarn ? 'is-warn' : ''}`}
        >
            {/* Top accent strip */}
            <div className="budget-card-accent" style={{ background: cat.color }} />

            <div className="budget-card-body">
                {/* Header row */}
                <div className="budget-card-header">
                    <div className="budget-card-cat">
                        <div
                            className="budget-cat-icon"
                            style={{ background: cat.bgColor, color: cat.color }}
                        >
                            <span style={{ fontSize: '1.2rem', lineHeight: 1 }}>{cat.emoji || '💳'}</span>
                        </div>
                        <div>
                            <p className="budget-cat-name">{cat.name}</p>
                            <p className="budget-cat-sub">{budget.period}</p>
                        </div>
                    </div>
                    <RadialRing pct={pct} color={ringColor} />
                </div>

                {/* Progress bar */}
                <div className="budget-progress-track">
                    <div
                        className={`budget-progress-fill ${isWarn && !isOver ? 'shimmer' : ''}`}
                        style={{
                            '--bar-color': barColor,
                            '--bar-width': `${Math.min(pct, 100)}%`,
                            width: animated ? `${Math.min(pct, 100)}%` : '0%',
                            background: isOver || isWarn
                                ? barColor
                                : `linear-gradient(90deg, ${cat.color}bb, ${cat.color})`,
                            boxShadow: isOver ? `0 0 10px ${barColor}55` : 'none',
                            animation: isOver ? 'glow-pulse 1.5s ease-in-out infinite' : undefined,
                        }}
                    />
                </div>

                {/* Amounts row */}
                <div className="budget-amounts">
                    <div>
                        <p className="budget-spent">{formatCurrency(budget.spent)}</p>
                        <p className="budget-spent-label">spent</p>
                    </div>
                    <div className="budget-remaining">
                        {isHealthy && <CheckCircle2 size={12} className="budget-check" />}
                        <div className="budget-remain-text">
                            <p className={`budget-remain-val ${isOver ? 'over' : isWarn ? 'warn' : 'ok'}`}>
                                {isOver
                                    ? `${formatCurrency(Math.abs(remaining))} over`
                                    : formatCurrency(remaining)}
                            </p>
                            <p className="budget-remain-label">
                                {isOver ? 'exceeded' : 'remaining'}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Limit */}
                <p className="budget-limit-label">
                    of {formatCurrency(budget.limit)} budget
                </p>
            </div>
        </div>
    );
}
