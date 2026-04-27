import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { ProjectsApi, UsersApi, MilestonesApi } from '../../services/ApiService';
import Header from '../../components/common/Header';
import Footer from '../../components/common/Footer';
import Avatar from '../../components/common/Avatar';
import Spinner from '../../components/common/Spinner';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import ProjectEditor from '../../components/projects/ProjectEditor';
import MilestonesBoard from '../../components/projects/MilestonesBoard';
import styles from './ProjectDetail.module.css';

function formatDate(iso) {
    if (!iso) return '—';
    return new Date(iso).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

export default function ProjectDetail() {
    const { projectId } = useParams();
    const { user } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [project, setProject] = useState(null);
    const [members, setMembers] = useState([]);
    const [milestones, setMilestones] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showEditor, setShowEditor] = useState(false);
    const [showDelete, setShowDelete] = useState(false);
    const [activeTab, setActiveTab] = useState('overview');
    const isAdmin = user?.role === 'admin';
    const isOwner = project?.ownerId === user?.id;
    const canManage = isAdmin || isOwner;
    const isMember = project?.members?.includes(user?.id) || isOwner;

    useEffect(() => {
        const params = new URLSearchParams(location.search);
        const requestedTab = params.get('tab');
        if (requestedTab === 'overview' || requestedTab === 'milestones') {
            setActiveTab(requestedTab);
        }
    }, [location.search]);

    useEffect(() => {
        async function load() {
            try {
                const [p, u, m] = await Promise.all([
                    ProjectsApi.getById(projectId),
                    UsersApi.getAll(),
                    MilestonesApi.getByProject(projectId),
                ]);
                setProject(p);
                setMembers(u.filter((usr) => p.members?.includes(usr.id)));
                setMilestones(m);
            } catch {
                navigate('/projects');
            } finally {
                setLoading(false);
            }
        }
        load();
    }, [projectId, navigate]);

    async function handleEdit(data) {
        const updated = await ProjectsApi.update(projectId, data);
        setProject(updated);
    }

    async function handleDelete() {
        await ProjectsApi.delete(projectId);
        navigate('/projects');
    }

    async function handleArchive() {
        const updated = await ProjectsApi.update(projectId, { status: 'archived' });
        setProject(updated);
    }

    async function handleJoin() {
        const members = Array.from(new Set([...(project.members || []), user.id]));
        const updated = await ProjectsApi.update(projectId, { members });
        setProject(updated);
        setMembers((prev) => {
            const current = prev.some((member) => member.id === user.id)
                ? prev
                : [...prev, { id: user.id, name: user.name, email: user.email, role: user.role, avatarUrl: user.avatarUrl }];
            return current;
        });
    }

    function handleMilestonesChange(updated) {
        setMilestones(updated);
    }

    if (loading) return (
        <><Header /><div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh' }}><Spinner size={48} /></div></>
    );

    if (!project) return null;

    const doneCount = milestones.filter((m) => m.status === 'done').length;
    const milestoneProgress = milestones.length > 0 ? Math.round((doneCount / milestones.length) * 100) : 0;

    return (
        <div className={styles.page}>
            <Header />
            <div className={styles.content}>
                {/* Breadcrumb */}
                <nav className={styles.breadcrumb} aria-label="Breadcrumb">
                    <Link to="/projects">Projects</Link>
                    <span>›</span>
                    <span>{project.title}</span>
                </nav>

                {/* Project header */}
                <div className={styles.projectHeader}>
                    <div className={styles.headerLeft}>
                        <div className={styles.titleRow}>
                            <h1>{project.title}</h1>
                            <span className={`badge badge-${project.status}`}>{project.status}</span>
                        </div>
                        <p className={styles.desc}>{project.description}</p>
                        <div className={styles.meta}>
                            <span>📅 {formatDate(project.startDate)} → {formatDate(project.endDate)}</span>
                            <span>👥 {members.length} members</span>
                            {project.tags?.map((t) => (
                                <span key={t} className={styles.tag}>{t}</span>
                            ))}
                        </div>
                    </div>
                    {canManage && (
                        <div className={styles.headerActions}>
                            <button className="btn btn-secondary btn-sm" onClick={() => setShowEditor(true)}>✏️ Edit</button>
                            {project.status !== 'archived' && (
                                <button className="btn btn-secondary btn-sm" onClick={handleArchive}>📦 Archive</button>
                            )}
                            {isAdmin && (
                                <button className="btn btn-danger btn-sm" onClick={() => setShowDelete(true)}>🗑️ Delete</button>
                            )}
                        </div>
                    )}
                    {!canManage && !isMember && (
                        <div className={styles.headerActions}>
                            <button className="btn btn-primary btn-sm" onClick={handleJoin}>➕ Join Project</button>
                        </div>
                    )}
                </div>

                {/* Tabs */}
                <div className={styles.tabs} role="tablist">
                    {['overview', 'milestones'].map((t) => (
                        <button
                            key={t}
                            className={`${styles.tab} ${activeTab === t ? styles.activeTab : ''}`}
                            onClick={() => setActiveTab(t)}
                            role="tab"
                            aria-selected={activeTab === t}
                        >
                            {t === 'overview' ? '📋 Overview' : '🎯 Milestones'}
                        </button>
                    ))}
                    <Link to={`/projects/${projectId}/documents`} className={styles.tab}>📄 Documents</Link>
                    <Link to={`/projects/${projectId}/chat`} className={styles.tab}>💬 Chat</Link>
                </div>

                {/* Tab content */}
                <div className={styles.tabContent}>
                    {activeTab === 'overview' && (
                        <div className={styles.overviewGrid}>
                            {/* Main info */}
                            <div className={styles.mainCol}>
                                <div className={`card ${styles.infoCard}`}>
                                    <h2>Project Overview</h2>
                                    <p className="text-muted" style={{ lineHeight: 1.7, marginTop: 12 }}>{project.description}</p>
                                    <div className={styles.progressSection}>
                                        <div className="flex justify-between" style={{ marginBottom: 8 }}>
                                            <span className="text-muted text-sm">Milestone Progress</span>
                                            <span style={{ fontWeight: 700 }}>{milestoneProgress}%</span>
                                        </div>
                                        <div className="progress-bar" style={{ height: 10 }}>
                                            <div className="progress-fill" style={{ width: `${milestoneProgress}%` }} />
                                        </div>
                                        <div className={styles.milestoneCounts}>
                                            <span>✅ {doneCount} done</span>
                                            <span>⏳ {milestones.filter((m) => m.status === 'inprogress').length} in progress</span>
                                            <span>📋 {milestones.filter((m) => m.status === 'todo').length} todo</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Sidebar: Members */}
                            <div className={styles.sideCol}>
                                <div className={`card ${styles.membersCard}`}>
                                    <h3>Team Members ({members.length})</h3>
                                    <div className={styles.memberList}>
                                        {members.map((m) => (
                                            <Link key={m.id} to={`/users/${m.id}/profile`} className={styles.memberRow}>
                                                <Avatar name={m.name} avatarUrl={m.avatarUrl} size={36} />
                                                <div>
                                                    <div className={styles.memberName}>{m.name}</div>
                                                    <div className={styles.memberRole}>{m.role}</div>
                                                </div>
                                                {m.id === project.ownerId && <span className={styles.ownerBadge}>Owner</span>}
                                            </Link>
                                        ))}
                                    </div>
                                </div>

                                <div className={`card ${styles.quickNav}`}>
                                    <h3>Quick Navigation</h3>
                                    <div className={styles.navButtons}>
                                        <Link to={`/projects/${projectId}/documents`} className="btn btn-secondary">
                                            📄 Documents Library
                                        </Link>
                                        <Link to={`/projects/${projectId}/chat`} className="btn btn-secondary">
                                            💬 Project Chat
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'milestones' && (
                        <MilestonesBoard
                            projectId={projectId}
                            milestones={milestones}
                            members={members}
                            canManage={canManage}
                            onChange={handleMilestonesChange}
                        />
                    )}
                </div>
            </div>

            <ProjectEditor isOpen={showEditor} onClose={() => setShowEditor(false)} onSave={handleEdit} initial={project} />
            <ConfirmDialog
                isOpen={showDelete}
                onClose={() => setShowDelete(false)}
                onConfirm={handleDelete}
                title="Delete Project"
                message={`Are you sure you want to permanently delete "${project.title}"? This action cannot be undone.`}
                confirmLabel="Delete Project"
                danger
            />
            <Footer />
        </div>
    );
}
