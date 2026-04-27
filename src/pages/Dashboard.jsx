import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ProjectsApi, UsersApi, DocumentsApi } from '../services/ApiService';
import Header from '../components/common/Header';
import Avatar from '../components/common/Avatar';
import Spinner from '../components/common/Spinner';
import styles from './Dashboard.module.css';

function StatCard({ icon, label, value, sub, color }) {
    return (
        <div className={styles.statCard} style={{ '--accent': color }}>
            <div className={styles.statIcon}>{icon}</div>
            <div className={styles.statValue}>{value}</div>
            <div className={styles.statLabel}>{label}</div>
            {sub && <div className={styles.statSub}>{sub}</div>}
        </div>
    );
}

function statusClass(status) {
    return `badge badge-${status}`;
}

export default function Dashboard() {
    const { user } = useAuth();
    const [projects, setProjects] = useState([]);
    const [users, setUsers] = useState([]);
    const [documents, setDocuments] = useState([]);
    const [loading, setLoading] = useState(true);
    const isAdmin = user?.role === 'admin';

    useEffect(() => {
        async function load() {
            try {
                const [p, u, d] = await Promise.all([
                    ProjectsApi.getAll(),
                    UsersApi.getAll(),
                    // get all documents via projects
                    ProjectsApi.getAll().then(() => []),
                ]);
                setProjects(p);
                setUsers(u);
                setDocuments(d);
            } catch {
                setProjects([]);
                setUsers([]);
            } finally {
                setLoading(false);
            }
        }
        load();
    }, []);

    const myProjects = isAdmin
        ? projects
        : projects.filter((p) => p.members?.includes(user?.id) || p.ownerId === user?.id);

    const activeProjects = myProjects.filter((p) => p.status === 'active');
    const primaryProject = myProjects.find((p) => p.status === 'active') || myProjects[0];
    const projectLinks = primaryProject
        ? {
            collaborate: `/projects/${primaryProject.id}/chat`,
            materials: `/projects/${primaryProject.id}/documents`,
            milestones: `/projects/${primaryProject.id}?tab=milestones`,
        }
        : {
            collaborate: '/projects',
            materials: '/projects',
            milestones: '/projects',
        };

    function getUserName(id) {
        return users.find((u) => u.id === id)?.name || 'Unknown';
    }

    if (loading) return (
        <div className={styles.loadPage}>
            <Header />
            <div className={styles.loadCenter}><Spinner size={48} /></div>
        </div>
    );

    return (
        <div className={styles.page}>
            <Header />
            <div className={styles.content}>
                {/* Welcome banner */}
                <div className={styles.welcome}>
                    <div className={styles.welcomeLeft}>
                        <div className={styles.welcomeGreet}>
                            Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 18 ? 'afternoon' : 'evening'} 👋
                        </div>
                        <h1 className={styles.welcomeName}>{user?.name}</h1>
                        <p className={styles.welcomeRole}>
                            <span className={`badge badge-${user?.role}`}>{user?.role}</span>
                            {isAdmin ? ' — Manage your platform from here.' : ' — Continue your research work.'}
                        </p>
                    </div>
                    <div className={styles.welcomeActions}>
                        <Link to="/projects" className="btn btn-secondary">Browse Projects</Link>
                        {isAdmin && <Link to="/admin/users" className="btn btn-primary">Manage Users</Link>}
                    </div>
                </div>

                <div className={`card ${styles.researcherWorkspace}`}>
                    <div className={styles.sectionHeader}>
                        <div>
                            <h2>{isAdmin ? 'Admin Workspace' : 'Researcher Workspace'}</h2>
                            <p className={styles.workspaceHint}>
                                {isAdmin
                                    ? 'Manage projects, users, documents, and communication from one place.'
                                    : 'Join projects, upload materials, track milestones, and collaborate with your team.'}
                            </p>
                        </div>
                    </div>
                    <div className={styles.workspaceGrid}>
                        {!isAdmin && (
                            <Link to="/projects" className={styles.workspaceCard}>
                                <div className={styles.workspaceIcon}>➕</div>
                                <div>
                                    <h3>Join projects</h3>
                                    <p>Browse the project list and join a team you want to contribute to.</p>
                                </div>
                            </Link>
                        )}
                        <Link to={isAdmin ? '/projects' : projectLinks.materials} className={styles.workspaceCard}>
                            <div className={styles.workspaceIcon}>📄</div>
                            <div>
                                <h3>{isAdmin ? 'Manage projects' : 'Upload documents'}</h3>
                                <p>{isAdmin ? 'Open the project list and manage project records.' : 'Open the document library and share research materials.'}</p>
                            </div>
                        </Link>
                        <Link to={isAdmin ? projectLinks.materials : projectLinks.milestones} className={styles.workspaceCard}>
                            <div className={styles.workspaceIcon}>📚</div>
                            <div>
                                <h3>{isAdmin ? 'Manage documents' : 'Track milestones'}</h3>
                                <p>{isAdmin ? 'Open a project document library and review shared files.' : 'Open the milestone board and monitor project progress.'}</p>
                            </div>
                        </Link>
                        <Link to={projectLinks.collaborate} className={styles.workspaceCard}>
                            <div className={styles.workspaceIcon}>{isAdmin ? '👥' : '💬'}</div>
                            <div>
                                <h3>{isAdmin ? 'Monitor communication' : 'Communicate'}</h3>
                                <p>{isAdmin ? 'Open project chat to follow team discussions.' : 'Send updates and discuss work with your project team.'}</p>
                            </div>
                        </Link>
                        {isAdmin && (
                            <Link to="/admin/users" className={styles.workspaceCard}>
                                <div className={styles.workspaceIcon}>👤</div>
                                <div>
                                    <h3>Manage users</h3>
                                    <p>Review users, roles, and team membership.</p>
                                </div>
                            </Link>
                        )}
                    </div>
                </div>

                {/* Two-column layout */}
                <div className={styles.grid}>
                    {/* Main column */}
                    <div className={styles.main}>
                        {/* Stats */}
                        <div className={styles.statsRow}>
                            <StatCard icon="📁" label="My Projects" value={myProjects.length} color="#6366f1" />
                            <StatCard icon="⚡" label="Active" value={activeProjects.length} color="#22c55e" />
                            {isAdmin && <StatCard icon="👥" label="Total Users" value={users.length} color="#06b6d4" />}
                            {isAdmin && (
                                <StatCard
                                    icon="⏳"
                                    label="Pending Docs"
                                    value={projects.length}
                                    sub="Across all projects"
                                    color="#f59e0b"
                                />
                            )}
                        </div>

                        {/* Recent projects */}
                        <div className={styles.section}>
                            <div className={styles.sectionHeader}>
                                <h2>Recent Projects</h2>
                                <Link to="/projects" className="btn btn-ghost btn-sm">View all →</Link>
                            </div>
                            {myProjects.length === 0 ? (
                                <div className={styles.emptyBox}>
                                    <span>📭</span>
                                    <p>No projects yet. <Link to="/projects">Browse or create one.</Link></p>
                                </div>
                            ) : (
                                <div className={styles.projectList}>
                                    {myProjects.slice(0, 4).map((p) => (
                                        <Link key={p.id} to={`/projects/${p.id}`} className={styles.projectRow}>
                                            <div className={styles.projectInfo}>
                                                <div className={styles.projectTitle}>{p.title}</div>
                                                <div className={styles.projectMeta}>
                                                    {p.members?.length || 0} members · {getUserName(p.ownerId)}
                                                </div>
                                            </div>
                                            <div className={styles.projectRight}>
                                                <div className={styles.progressWrap}>
                                                    <div className="progress-bar" style={{ width: 80 }}>
                                                        <div className="progress-fill" style={{ width: `${p.progress || 0}%` }} />
                                                    </div>
                                                    <span className={styles.progressPct}>{p.progress || 0}%</span>
                                                </div>
                                                <span className={statusClass(p.status)}>{p.status}</span>
                                            </div>
                                        </Link>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Sidebar */}
                    <div className={styles.sidebar}>
                        {/* Quick actions */}
                        <div className={`card ${styles.sideSection}`}>
                            <h3>Quick Actions</h3>
                            <div className={styles.quickActions}>
                                <Link to="/projects" className={`btn btn-secondary ${styles.qaBtn}`}>🔍 Find Projects</Link>
                                {isAdmin && (
                                    <Link to="/admin/users" className={`btn btn-secondary ${styles.qaBtn}`}>👥 Manage Users</Link>
                                )}
                                <Link to={`/users/${user?.id}/profile`} className={`btn btn-secondary ${styles.qaBtn}`}>👤 Edit Profile</Link>
                            </div>
                        </div>

                        {/* Team members / users (admin) or my stats */}
                        {isAdmin ? (
                            <div className={`card ${styles.sideSection}`}>
                                <div className={styles.sectionHeader}>
                                    <h3>Recent Users</h3>
                                    <Link to="/admin/users" className="btn btn-ghost btn-sm">All →</Link>
                                </div>
                                <div className={styles.userList}>
                                    {users.slice(0, 5).map((u) => (
                                        <div key={u.id} className={styles.userRow}>
                                            <Avatar name={u.name} avatarUrl={u.avatarUrl} size={32} />
                                            <div className={styles.userInfo}>
                                                <div className={styles.userName}>{u.name}</div>
                                                <div className={styles.userEmail}>{u.email}</div>
                                            </div>
                                            <span className={`badge badge-${u.role}`}>{u.role}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ) : (
                            <div className={`card ${styles.sideSection}`}>
                                <h3>My Progress</h3>
                                <div className={styles.progressStats}>
                                    <div className={styles.progressStat}>
                                        <span>Projects joined</span>
                                        <strong>{myProjects.length}</strong>
                                    </div>
                                    <div className={styles.progressStat}>
                                        <span>Active projects</span>
                                        <strong>{activeProjects.length}</strong>
                                    </div>
                                    <div className={styles.progressStat}>
                                        <span>Planning</span>
                                        <strong>{myProjects.filter((p) => p.status === 'planning').length}</strong>
                                    </div>
                                    <div className={styles.progressStat}>
                                        <span>Archived</span>
                                        <strong>{myProjects.filter((p) => p.status === 'archived').length}</strong>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Admin alerts */}
                        {isAdmin && (
                            <div className={`card ${styles.sideSection} ${styles.alertCard}`}>
                                <h3>⚠️ Pending Approvals</h3>
                                <p className="text-muted text-sm" style={{ marginTop: 8, lineHeight: 1.6 }}>
                                    Check project document libraries for pending document approvals.
                                </p>
                                <Link to="/projects" className="btn btn-accent btn-sm" style={{ marginTop: 12 }}>
                                    Review Documents
                                </Link>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
