import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import Avatar from './Avatar';
import Notifications from './Notifications';
import styles from './Header.module.css';

export default function Header() {
    const { user, isAuthenticated, logout } = useAuth();
    const { unreadCount, themeMode, toggleTheme } = useApp();
    const navigate = useNavigate();
    const location = useLocation();
    const [notifOpen, setNotifOpen] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);
    const [mobileMenu, setMobileMenu] = useState(false);
    const notifRef = useRef(null);
    const menuRef = useRef(null);

    useEffect(() => {
        function handleClick(e) {
            if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
            if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
        }
        document.addEventListener('mousedown', handleClick);
        return () => document.removeEventListener('mousedown', handleClick);
    }, []);

    useEffect(() => { setMobileMenu(false); }, [location]);

    function handleLogout() {
        logout();
        navigate('/');
    }

    const isActive = (path) => location.pathname === path || location.pathname.startsWith(path + '/');

    return (
        <header className={styles.header} role="banner">
            <div className={styles.inner}>
                {/* Logo */}
                <Link to={isAuthenticated ? '/dashboard' : '/'} className={styles.logo}>
                    <div className={styles.logoIcon}>R</div>
                    <span className={styles.logoText}>ResearchHub</span>
                </Link>

                {/* Desktop Nav */}
                {isAuthenticated && (
                    <nav className={styles.nav} aria-label="Main navigation">
                        <Link to="/dashboard" className={`${styles.navLink} ${isActive('/dashboard') ? styles.active : ''}`}>Dashboard</Link>
                        <Link to="/projects" className={`${styles.navLink} ${isActive('/projects') ? styles.active : ''}`}>Projects</Link>
                        {user?.role === 'admin' && (
                            <Link to="/admin/users" className={`${styles.navLink} ${isActive('/admin/users') ? styles.active : ''}`}>
                                <span className={styles.adminBadge}>Admin</span> Users
                            </Link>
                        )}
                    </nav>
                )}

                {/* Right actions */}
                <div className={styles.actions}>
                    <button
                        className={`btn btn-ghost btn-icon ${styles.themeBtn}`}
                        onClick={toggleTheme}
                        aria-label={`Switch to ${themeMode === 'dark' ? 'light' : 'dark'} mode`}
                        title={`Switch to ${themeMode === 'dark' ? 'light' : 'dark'} mode`}
                    >
                        <span aria-hidden="true" className={styles.themeIcon}>
                            {themeMode === 'dark' ? '☀' : '☾'}
                        </span>
                    </button>

                    {isAuthenticated ? (
                        <>
                            {/* Notifications */}
                            <div ref={notifRef} className={styles.notifWrapper}>
                                <button
                                    className={`btn btn-ghost btn-icon ${styles.notifBtn}`}
                                    onClick={() => setNotifOpen((v) => !v)}
                                    aria-label={`Notifications ${unreadCount > 0 ? `(${unreadCount} unread)` : ''}`}
                                    aria-expanded={notifOpen}
                                >
                                    🔔
                                    {unreadCount > 0 && <span className={styles.badge}>{unreadCount}</span>}
                                </button>
                                {notifOpen && <Notifications onClose={() => setNotifOpen(false)} />}
                            </div>

                            {/* User menu */}
                            <div ref={menuRef} className={styles.userMenu}>
                                <button
                                    className={styles.userBtn}
                                    onClick={() => setMenuOpen((v) => !v)}
                                    aria-expanded={menuOpen}
                                    aria-label="User menu"
                                >
                                    <Avatar name={user?.name} avatarUrl={user?.avatarUrl} size={34} />
                                    <span className={`${styles.userName} hide-mobile`}>{user?.name?.split(' ')[0]}</span>
                                    <span className={styles.chevron}>▾</span>
                                </button>
                                {menuOpen && (
                                    <div className={styles.dropdown} role="menu">
                                        <div className={styles.dropdownHeader}>
                                            <div className={styles.dropdownName}>{user?.name}</div>
                                            <div className={styles.dropdownEmail}>{user?.email}</div>
                                            <span className={`badge badge-${user?.role}`}>{user?.role}</span>
                                        </div>
                                        <div className={styles.dropdownDivider} />
                                        <Link to={`/users/${user?.id}/profile`} className={styles.dropdownItem} role="menuitem">
                                            👤 Profile & Settings
                                        </Link>
                                        <Link to="/projects" className={styles.dropdownItem} role="menuitem">
                                            📁 My Projects
                                        </Link>
                                        <div className={styles.dropdownDivider} />
                                        <button className={`${styles.dropdownItem} ${styles.logoutItem}`} onClick={handleLogout} role="menuitem">
                                            🚪 Sign Out
                                        </button>
                                    </div>
                                )}
                            </div>

                            {/* Mobile hamburger */}
                            <button
                                className={`btn btn-ghost btn-icon ${styles.hamburger}`}
                                onClick={() => setMobileMenu((v) => !v)}
                                aria-label="Toggle mobile menu"
                                aria-expanded={mobileMenu}
                            >
                                {mobileMenu ? '✕' : '☰'}
                            </button>
                        </>
                    ) : (
                        <div className={styles.authBtns}>
                            <Link to="/auth/login" className="btn btn-secondary btn-sm">Sign In</Link>
                            <Link to="/auth/signup" className="btn btn-primary btn-sm">Get Started</Link>
                        </div>
                    )}
                </div>
            </div>

            {/* Mobile nav menu */}
            {isAuthenticated && mobileMenu && (
                <div className={styles.mobileNav} role="navigation" aria-label="Mobile navigation">
                    <Link to="/dashboard" className={styles.mobileNavLink}>Dashboard</Link>
                    <Link to="/projects" className={styles.mobileNavLink}>Projects</Link>
                    {user?.role === 'admin' && (
                        <Link to="/admin/users" className={styles.mobileNavLink}>Admin Users</Link>
                    )}
                    <Link to={`/users/${user?.id}/profile`} className={styles.mobileNavLink}>Profile</Link>
                    <button className={`${styles.mobileNavLink} ${styles.logoutMobile}`} onClick={handleLogout}>
                        Sign Out
                    </button>
                </div>
            )}
        </header>
    );
}
