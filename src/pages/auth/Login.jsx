import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import { AuthApi } from '../../services/ApiService';
import styles from './Auth.module.css';

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const { themeMode, toggleTheme } = useApp();
    const navigate = useNavigate();
    const location = useLocation();
    const from = location.state?.from?.pathname || '/dashboard';

    async function handleSubmit(e) {
        e.preventDefault();
        setError('');
        if (!email || !password) { setError('Please fill in all fields.'); return; }
        setLoading(true);
        try {
            const { token, user } = await AuthApi.login(email, password);
            login(user, token);
            navigate(from, { replace: true });
        } catch (err) {
            setError(err.message || 'Login failed.');
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className={styles.page}>
            <button
                className={`btn btn-ghost btn-icon ${styles.themeToggle}`}
                onClick={toggleTheme}
                aria-label={`Switch to ${themeMode === 'dark' ? 'light' : 'dark'} mode`}
                title={`Switch to ${themeMode === 'dark' ? 'light' : 'dark'} mode`}
                type="button"
            >
                <span aria-hidden="true">{themeMode === 'dark' ? '☀' : '☾'}</span>
            </button>

            <div className={styles.bg} aria-hidden="true" />
            <div className={styles.container}>
                <Link to="/" className={styles.logo}>
                    <div className={styles.logoIcon}>R</div>
                    <span>ResearchHub</span>
                </Link>

                <div className={styles.card}>
                    <h1 className={styles.title}>Welcome back</h1>
                    <p className={styles.subtitle}>Sign in to continue your research collaboration.</p>

                    <form onSubmit={handleSubmit} noValidate aria-label="Login form">
                        <div className={styles.fields}>
                            <div className="form-group">
                                <label className="form-label" htmlFor="login-email">Email address</label>
                                <input
                                    id="login-email"
                                    className="form-input"
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="you@university.edu"
                                    autoComplete="email"
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label className="form-label" htmlFor="login-password">Password</label>
                                <input
                                    id="login-password"
                                    className="form-input"
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="Enter your password"
                                    autoComplete="current-password"
                                    required
                                />
                            </div>
                        </div>

                        {error && (
                            <div className={styles.error} role="alert">{error}</div>
                        )}

                        <button
                            type="submit"
                            className="btn btn-primary"
                            style={{ width: '100%', justifyContent: 'center', marginTop: 4 }}
                            disabled={loading}
                        >
                            {loading ? '⏳ Signing in...' : 'Sign In →'}
                        </button>
                    </form>

                    <p className={styles.switchLink}>
                        Don&apos;t have an account?{' '}
                        <Link to="/auth/signup">Create one free</Link>
                    </p>
                </div>
            </div>
        </div>
    );
}
