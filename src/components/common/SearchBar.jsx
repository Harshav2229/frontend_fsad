import React from 'react';
import styles from './SearchBar.module.css';

export default function SearchBar({ value, onChange, placeholder = 'Search...', id }) {
    return (
        <div className={styles.wrapper}>
            <span className={styles.icon} aria-hidden="true">🔍</span>
            <input
                id={id}
                className={styles.input}
                type="search"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder={placeholder}
                aria-label={placeholder}
            />
            {value && (
                <button
                    className={styles.clear}
                    onClick={() => onChange('')}
                    aria-label="Clear search"
                >
                    ✕
                </button>
            )}
        </div>
    );
}
