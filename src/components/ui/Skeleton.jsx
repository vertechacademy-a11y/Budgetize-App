import React from 'react';
import './Skeleton.css';

export default function Skeleton({ width, height, borderRadius = 'var(--r-md)', style, className = '' }) {
    return (
        <div
            className={`skeleton-loader ${className}`}
            style={{ width, height, borderRadius, ...style }}
        />
    );
}
