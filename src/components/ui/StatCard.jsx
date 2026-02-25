import './StatCard.css';
import { TrendingUp, TrendingDown } from 'lucide-react';

/* Tiny 7-point SVG sparkline */
function Sparkline({ data = [], color = '#2ECC71' }) {
    if (!data || data.length < 2) return null;
    const max = Math.max(...data);
    const min = Math.min(...data);
    const range = max - min || 1;
    const W = 80, H = 32;
    const pts = data.map((v, i) => {
        const x = (i / (data.length - 1)) * W;
        const y = H - ((v - min) / range) * H;
        return `${x},${y}`;
    });
    const polyline = pts.join(' ');
    const lastPt = pts[pts.length - 1].split(',');

    return (
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} fill="none" className="sparkline" aria-hidden="true">
            <defs>
                <linearGradient id={`spk-${color.replace('#', '')}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={color} stopOpacity="0.18" />
                    <stop offset="100%" stopColor={color} stopOpacity="0" />
                </linearGradient>
            </defs>
            {/* Area fill */}
            <polygon
                points={`0,${H} ${polyline} ${W},${H}`}
                fill={`url(#spk-${color.replace('#', '')})`}
            />
            {/* Line */}
            <polyline points={polyline} stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            {/* Current dot */}
            <circle cx={lastPt[0]} cy={lastPt[1]} r="2.5" fill={color} />
        </svg>
    );
}

export default function StatCard({
    label,
    value,
    trend,
    trendLabel,
    icon: Icon,
    color = '#2ECC71',
    bgColor,
    sparkData,
    delay = 0,
}) {
    const isPositive = trend === undefined ? null : trend >= 0;

    return (
        <div
            className="stat-card"
            style={{ animationDelay: `${delay}ms` }}
        >
            {/* Top accent bar */}
            <div className="stat-card-accent" style={{ background: color }} />

            <div className="stat-card-body">
                {/* Top row: icon + trend */}
                <div className="stat-card-top">
                    <div
                        className="stat-card-icon"
                        style={{
                            background: bgColor || `${color}18`,
                            color,
                            boxShadow: `inset 0 2px 8px ${color}20`,
                        }}
                    >
                        <Icon size={19} strokeWidth={2} />
                    </div>

                    {trend !== undefined && (
                        <div className={`stat-card-trend ${isPositive ? 'up' : 'down'}`}>
                            {isPositive ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
                            <span>{Math.abs(trend)}%</span>
                        </div>
                    )}
                </div>

                {/* Value */}
                <p className="stat-card-value">{value}</p>
                <p className="stat-card-label">{label}</p>
                {trendLabel && <p className="stat-card-trend-label">{trendLabel}</p>}

                {/* Sparkline */}
                {sparkData && (
                    <div className="stat-card-spark">
                        <Sparkline data={sparkData} color={color} />
                    </div>
                )}
            </div>
        </div>
    );
}
