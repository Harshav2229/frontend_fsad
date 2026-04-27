import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { AuthApi } from '../../services/ApiService';
import styles from './Auth.module.css';

export default function Signup() {
    const [formData, setFormData] = useState({ name: '', email: '', password: '', confirm: '', role: 'researcher' });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { themeMode, toggleTheme } = useApp();
    const navigate = useNavigate();

    const set = (k) => (e) => setFormData((prev) => ({ ...prev, [k]: e.target.value }));

    async function handleSubmit(e) {
        e.preventDefault();
        setError('');
        const { name, email, password, confirm, role } = formData;
        if (!name || !email || !password) { setError('Please fill in all required fields.'); return; }
        if (password.length < 6) { setError('Password must be at least 6 characters.'); return; }
        if (password !== confirm) { setError('Passwords do not match.'); return; }
        setLoading(true);
        try {
            await AuthApi.signup(name, email, password, role);
            navigate('/auth/login', { replace: true });
        } catch (err) {
            setError(err.message || 'Signup failed.');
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
                    <h1 className={styles.title}>Create your account</h1>
                    <p className={styles.subtitle}>Join thousands of researchers collaborating on ResearchHub.</p>

                    <form onSubmit={handleSubmit} noValidate aria-label="Signup form">
                        <div className={styles.fields}>
                            <div className="form-group">
                                <label className="form-label" htmlFor="signup-name">Full name *</label>
                                <input
                                    id="signup-name"
                                    className="form-input"
                                    type="text"
                                    value={formData.name}
                                    onChange={set('name')}
                                    placeholder="Dr. Jane Smith"
                                    autoComplete="name"
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label className="form-label" htmlFor="signup-email">Email address *</label>
                                <input
                                    id="signup-email"
                                    className="form-input"
                                    type="email"
                                    value={formData.email}
                                    onChange={set('email')}
                                    placeholder="you@university.edu"
                                    autoComplete="email"
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label className="form-label" htmlFor="signup-role">Account type *</label>
                                <select
                                    id="signup-role"
                                    className="form-select"
                                    value={formData.role}
                                    onChange={set('role')}
                                    required
                                >
                                    <option value="researcher">User / Researcher</option>
                                    <option value="admin">Admin</option>
                                </select>
                            </div>
                            <div className={styles.row}>
                                <div className="form-group">
                                    <label className="form-label" htmlFor="signup-password">Password *</label>
                                    <input
                                        id="signup-password"
                                        className="form-input"
                                        type="password"
                                        value={formData.password}
                                        onChange={set('password')}
                                        placeholder="Min 6 characters"
                                        autoComplete="new-password"
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label className="form-label" htmlFor="signup-confirm">Confirm password *</label>
                                    <input
                                        id="signup-confirm"
                                        className="form-input"
                                        type="password"
                                        value={formData.confirm}
                                        onChange={set('confirm')}
                                        placeholder="Repeat password"
                                        autoComplete="new-password"
                                        required
                                    />
                                </div>
                            </div>
                        </div>

                        {error && <div className={styles.error} role="alert">{error}</div>}

                        <button
                            type="submit"
                            className="btn btn-primary"
                            style={{ width: '100%', justifyContent: 'center', marginTop: 4 }}
                            disabled={loading}
                        >
                            {loading ? '⏳ Creating account...' : 'Create Account →'}
                        </button>
                        <p className={styles.terms}>
                            By signing up you agree to our Terms of Service. You will choose whether to create a <strong>User / Researcher</strong> or <strong>Admin</strong> account.
                        </p>
                    </form>

                    <p className={styles.switchLink}>
                        Already have an account? <Link to="/auth/login">Sign in</Link>
                    </p>
                </div>
            </div>
        </div>
    );
}
