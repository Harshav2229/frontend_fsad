import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Header from '../components/common/Header';
import Footer from '../components/common/Footer';
import styles from './Landing.module.css';

const features = [
    { icon: '🔬', title: 'Research Projects', desc: 'Create and manage collaborative research projects with full team visibility.' },
    { icon: '📄', title: 'Document Hub', desc: 'Upload, review, and share documents with drag-and-drop ease and PDF preview.' },
    { icon: '💬', title: 'Team Chat', desc: 'Real-time threaded discussions per project to keep your team aligned.' },
    { icon: '🎯', title: 'Milestone Tracking', desc: 'Kanban-style boards to track project milestones and task progress.' },
    { icon: '👥', title: 'Team Management', desc: 'Invite researchers, assign roles, and manage contributions seamlessly.' },
    { icon: '🔔', title: 'Notifications', desc: 'Stay updated with smart notifications for documents, milestones, and messages.' },
];

const stats = [
    { value: '2,400+', label: 'Researchers' },
    { value: '380+', label: 'Active Projects' },
    { value: '14,000+', label: 'Documents Shared' },
    { value: '96%', label: 'Satisfaction Rate' },
];

export default function Landing() {
    const { isAuthenticated } = useAuth();
    const navigate = useNavigate();

    if (isAuthenticated) {
        navigate('/dashboard');
        return null;
    }

    return (
        <div className={styles.page}>
            <Header />

            {/* Hero Section */}
            <section className={styles.hero}>
                <div className={styles.heroBg} aria-hidden="true" />
                <div className={styles.heroContent}>
                    <div className={styles.heroBadge}>🚀 Academic Research Collaboration</div>
                    <h1 className={styles.heroTitle}>
                        Where Research
                        <span className={styles.heroGradient}> Breakthroughs </span>
                        Begin
                    </h1>
                    <p className={styles.heroSubtitle}>
                        The modern platform for academic researchers to collaborate, share knowledge, manage
                        projects, and publish findings — all in one place.
                    </p>
                    <div className={styles.heroCta}>
                        <Link to="/auth/signup" className="btn btn-primary btn-lg">
                            Start Collaborating Free
                        </Link>
                        <Link to="/auth/login" className="btn btn-secondary btn-lg">
                            Sign In →
                        </Link>
                    </div>
                    <div className={styles.heroNote}>
                        🔒 No credit card required · Mock environment · Instant access
                    </div>
                </div>

                {/* Hero illustration */}
                <div className={styles.heroIllustration} aria-hidden="true">
                    <div className={styles.card1}>
                        <div className="flex items-center gap-3" style={{ marginBottom: 12 }}>
                            <div className={styles.illAvatar} style={{ background: '#6366f1' }}>A</div>
                            <div>
                                <div className={styles.illName}>Genomic Pipeline</div>
                                <div className={styles.illSub}>Active • 65% complete</div>
                            </div>
                        </div>
                        <div className="progress-bar"><div className="progress-fill" style={{ width: '65%' }} /></div>
                        <div className={styles.illMembers}>
                            <div className={styles.illAvatar} style={{ background: '#8b5cf6', width: 24, height: 24, fontSize: 10 }}>D</div>
                            <div className={styles.illAvatar} style={{ background: '#06b6d4', width: 24, height: 24, fontSize: 10 }}>J</div>
                            <div className={styles.illAvatar} style={{ background: '#10b981', width: 24, height: 24, fontSize: 10 }}>L</div>
                            <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginLeft: 6 }}>+2 members</span>
                        </div>
                    </div>
                    <div className={styles.card2}>
                        <div className={styles.illMsg}>
                            <div className={styles.illAvatar} style={{ background: '#10b981', width: 28, height: 28, fontSize: 11 }}>M</div>
                            <div className={styles.illBubble}>Just uploaded the final dataset analysis! 📊</div>
                        </div>
                        <div className={styles.illMsg} style={{ flexDirection: 'row-reverse', marginTop: 10 }}>
                            <div className={styles.illAvatar} style={{ background: '#6366f1', width: 28, height: 28, fontSize: 11 }}>A</div>
                            <div className={`${styles.illBubble} ${styles.illBubbleRight}`}>Great work! Starting review now 🎉</div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Stats */}
            <section className={styles.stats}>
                <div className="container">
                    <div className={styles.statsGrid}>
                        {stats.map((s) => (
                            <div key={s.label} className={styles.stat}>
                                <div className={styles.statValue}>{s.value}</div>
                                <div className={styles.statLabel}>{s.label}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Features */}
            <section className={styles.features}>
                <div className="container">
                    <div className={styles.sectionHeader}>
                        <h2>Everything your research team needs</h2>
                        <p>Powerful tools built for academic collaboration, from proposal to publication.</p>
                    </div>
                    <div className={`grid grid-3 ${styles.featuresGrid}`}>
                        {features.map((f) => (
                            <div key={f.title} className={`card ${styles.featureCard}`}>
                                <div className={styles.featureIcon}>{f.icon}</div>
                                <h3>{f.title}</h3>
                                <p>{f.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <Footer />
        </div>
    );
}
