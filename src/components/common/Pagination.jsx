import React from 'react';
import styles from './Pagination.module.css';

export default function Pagination({ page, totalPages, onPageChange }) {
    if (totalPages <= 1) return null;

    const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

    return (
        <nav className={styles.nav} aria-label="Pagination">
            <button
                className={`btn btn-secondary btn-sm ${styles.btn}`}
                onClick={() => onPageChange(page - 1)}
                disabled={page === 1}
                aria-label="Previous page"
            >
                ← Prev
            </button>
            <div className={styles.pages}>
                {pages.map((p) => (
                    <button
                        key={p}
                        className={`${styles.pageBtn} ${p === page ? styles.active : ''}`}
                        onClick={() => onPageChange(p)}
                        aria-label={`Page ${p}`}
                        aria-current={p === page ? 'page' : undefined}
                    >
                        {p}
                    </button>
                ))}
            </div>
            <button
                className={`btn btn-secondary btn-sm ${styles.btn}`}
                onClick={() => onPageChange(page + 1)}
                disabled={page === totalPages}
                aria-label="Next page"
            >
                Next →
            </button>
        </nav>
    );
}
