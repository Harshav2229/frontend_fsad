import React from 'react';
import styles from './Footer.module.css';

export default function Footer() {
    return (
        <footer className={styles.footer} role="contentinfo">
            <div className={styles.inner}>
                <div className={styles.brand}>
                    <div className={styles.logoIcon}>R</div>
                    <span>ResearchHub</span>
                </div>
                <p className={styles.copy}>© 2024 ResearchHub. Academic Research Collaboration Platform.</p>
                <nav className={styles.links} aria-label="Footer navigation">
                    <a href="/">Home</a>
                    <a href="/projects">Projects</a>
                    <a href="/auth/login">Sign In</a>
                </nav>
            </div>
        </footer>
    );
}
