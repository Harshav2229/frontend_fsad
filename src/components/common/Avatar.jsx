import React from 'react';
import styles from './Avatar.module.css';

function getInitials(name = '') {
    return name
        .split(' ')
        .slice(0, 2)
        .map((w) => w[0])
        .join('')
        .toUpperCase();
}

const COLORS = [
    '#6366f1', '#8b5cf6', '#06b6d4', '#10b981',
    '#f59e0b', '#ef4444', '#ec4899', '#3b82f6',
];

function colorForName(name = '') {
    let sum = 0;
    for (let i = 0; i < name.length; i++) sum += name.charCodeAt(i);
    return COLORS[sum % COLORS.length];
}

export default function Avatar({ name, avatarUrl, size = 36, className = '' }) {
    const initials = getInitials(name);
    const bg = colorForName(name);

    if (avatarUrl) {
        return (
            <img
                src={avatarUrl}
                alt={name}
                className={`${styles.avatar} ${className}`}
                style={{ width: size, height: size, fontSize: size * 0.38 }}
            />
        );
    }

    return (
        <div
            className={`${styles.avatar} ${styles.initials} ${className}`}
            style={{ width: size, height: size, fontSize: size * 0.38, background: bg }}
            title={name}
            aria-label={name}
        >
            {initials}
        </div>
    );
}
