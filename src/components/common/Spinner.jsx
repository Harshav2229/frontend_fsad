import React from 'react';
import styles from './Spinner.module.css';

export default function Spinner({ size = 32, color }) {
    return (
        <div
            className={styles.spinner}
            style={{
                width: size,
                height: size,
                borderTopColor: color || 'var(--color-primary)',
            }}
            role="status"
            aria-label="Loading"
        />
    );
}
