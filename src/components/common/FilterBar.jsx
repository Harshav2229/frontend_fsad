import React from 'react';
import styles from './FilterBar.module.css';

export default function FilterBar({ filters, values, onChange }) {
    return (
        <div className={styles.bar} role="group" aria-label="Filters">
            {filters.map((f) => (
                <select
                    key={f.key}
                    className={`form-select ${styles.select}`}
                    value={values[f.key] || ''}
                    onChange={(e) => onChange(f.key, e.target.value)}
                    aria-label={f.label}
                >
                    <option value="">{f.label}: All</option>
                    {f.options.map((o) => (
                        <option key={o.value} value={o.value}>{o.label}</option>
                    ))}
                </select>
            ))}
        </div>
    );
}
