import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { UsersApi } from '../../services/ApiService';
import Header from '../../components/common/Header';
import Footer from '../../components/common/Footer';
import Spinner from '../../components/common/Spinner';
import EmptyState from '../../components/common/EmptyState';
import Avatar from '../../components/common/Avatar';
import styles from './AdminUsers.module.css';

export default function AdminUsers() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [query, setQuery] = useState('');

    useEffect(() => {
        async function load() {
            try {
                setUsers(await UsersApi.getAll());
            } finally {
                setLoading(false);
            }
        }
        load();
    }, []);

    const filteredUsers = useMemo(
        () => users.filter((user) => `${user.name} ${user.email} ${user.role}`.toLowerCase().includes(query.toLowerCase())),
        [query, users],
    );

    return (
        <div className={styles.page}>
            <Header />
            <main className={styles.content}>
                <div className={`card ${styles.hero}`}>
                    <div>
                        <p className={styles.kicker}>Administration</p>
                        <h1>Users</h1>
                        <p className="text-muted">Review the users available in the mock data store.</p>
                    </div>
                    <Link to="/dashboard" className="btn btn-secondary">Back to dashboard</Link>
                </div>

                <div className={styles.toolbar}>
                    <input
                        className="form-input"
                        placeholder="Search users"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                    />
                </div>

                {loading ? (
                    <div className={styles.center}><Spinner size={48} /></div>
                ) : filteredUsers.length === 0 ? (
                    <EmptyState
                        icon="👥"
                        title="No users found"
                        message="Try a different search term or check the mock backend data."
                    />
                ) : (
                    <div className={styles.list}>
                        {filteredUsers.map((user) => (
                            <article key={user.id} className={`card ${styles.card}`}>
                                <div className={styles.userRow}>
                                    <Avatar name={user.name} avatarUrl={user.avatarUrl} size={44} />
                                    <div>
                                        <h3>{user.name}</h3>
                                        <p className="text-muted">{user.email}</p>
                                    </div>
                                </div>
                                <div className={styles.meta}>
                                    <span className={`badge badge-${user.role}`}>{user.role}</span>
                                    <Link to={`/users/${user.id}/profile`} className="btn btn-ghost btn-sm">View profile</Link>
                                </div>
                            </article>
                        ))}
                    </div>
                )}
            </main>
            <Footer />
        </div>
    );
}