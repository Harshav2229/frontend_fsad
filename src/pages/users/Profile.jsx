import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { UsersApi } from '../../services/ApiService';
import Header from '../../components/common/Header';
import Footer from '../../components/common/Footer';
import Spinner from '../../components/common/Spinner';
import Avatar from '../../components/common/Avatar';
import EmptyState from '../../components/common/EmptyState';
import styles from './Profile.module.css';

export default function Profile() {
    const { userId } = useParams();
    const navigate = useNavigate();
    const { user: authUser } = useAuth();
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function load() {
            try {
                if (authUser && authUser.id === userId) {
                    setUser(authUser);
                } else {
                    setUser(await UsersApi.getById(userId));
                }
            } catch {
                navigate('/dashboard');
            } finally {
                setLoading(false);
            }
        }
        load();
    }, [authUser, navigate, userId]);

    if (loading) {
        return (
            <div className={styles.page}>
                <Header />
                <div className={styles.center}><Spinner size={48} /></div>
            </div>
        );
    }

    if (!user) return null;

    return (
        <div className={styles.page}>
            <Header />
            <main className={styles.content}>
                <div className={`card ${styles.hero}`}>
                    <div className={styles.identity}>
                        <Avatar name={user.name} avatarUrl={user.avatarUrl} size={72} />
                        <div>
                            <p className={styles.kicker}>User Profile</p>
                            <h1>{user.name}</h1>
                            <p className="text-muted">{user.email}</p>
                        </div>
                    </div>
                    <Link to="/dashboard" className="btn btn-secondary">Back to dashboard</Link>
                </div>

                <div className={styles.grid}>
                    <article className={`card ${styles.card}`}>
                        <h2>About</h2>
                        <p className="text-muted">{user.bio || 'No bio has been added for this account yet.'}</p>
                    </article>

                    <article className={`card ${styles.card}`}>
                        <h2>Details</h2>
                        <dl className={styles.details}>
                            <div>
                                <dt>Role</dt>
                                <dd><span className={`badge badge-${user.role}`}>{user.role}</span></dd>
                            </div>
                            <div>
                                <dt>Department</dt>
                                <dd>{user.department || '—'}</dd>
                            </div>
                            <div>
                                <dt>Joined</dt>
                                <dd>{user.joinedAt ? new Date(user.joinedAt).toLocaleDateString() : '—'}</dd>
                            </div>
                        </dl>
                    </article>
                </div>
            </main>
            <Footer />
        </div>
    );
}