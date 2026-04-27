import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { ProjectsApi, UsersApi } from '../../services/ApiService';
import Header from '../../components/common/Header';
import Footer from '../../components/common/Footer';
import SearchBar from '../../components/common/SearchBar';
import FilterBar from '../../components/common/FilterBar';
import Pagination from '../../components/common/Pagination';
import EmptyState from '../../components/common/EmptyState';
import Spinner from '../../components/common/Spinner';
import ProjectEditor from '../../components/projects/ProjectEditor';
import styles from './ProjectList.module.css';

const PAGE_SIZE = 6;

const filters = [
    {
        key: 'status',
        label: 'Status',
        options: [
            { value: 'active', label: 'Active' },
            { value: 'planning', label: 'Planning' },
            { value: 'archived', label: 'Archived' },
        ],
    },
];

export default function ProjectList() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [projects, setProjects] = useState([]);
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [filterVals, setFilterVals] = useState({});
    const [page, setPage] = useState(1);
    const [showEditor, setShowEditor] = useState(false);
    const isAdmin = user?.role === 'admin';

    useEffect(() => {
        Promise.all([ProjectsApi.getAll(), UsersApi.getAll()])
            .then(([p, u]) => { setProjects(p); setUsers(u); })
            .catch(() => { })
            .finally(() => setLoading(false));
    }, []);

    function getUserName(id) {
        return users.find((u) => u.id === id)?.name || 'Unknown';
    }

    function isMember(project) {
        return project.ownerId === user?.id || project.members?.includes(user?.id);
    }

    const filtered = projects.filter((p) => {
        const q = search.toLowerCase();
        const matchSearch = !q || p.title.toLowerCase().includes(q) || p.description?.toLowerCase().includes(q);
        const matchStatus = !filterVals.status || p.status === filterVals.status;
        return matchSearch && matchStatus;
    });

    const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
    const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

    function handleFilterChange(k, v) {
        setFilterVals((prev) => ({ ...prev, [k]: v }));
        setPage(1);
    }

    function handleSearch(v) { setSearch(v); setPage(1); }

    async function handleCreate(data) {
        const created = await ProjectsApi.create({
            ...data,
            ownerId: user.id,
            members: [user.id],
            milestones: [],
            progress: 0,
        });
        setProjects((prev) => [created, ...prev]);
        navigate(`/projects/${created.id}`);
    }

    async function handleJoin(project) {
        const members = Array.from(new Set([...(project.members || []), user.id]));
        const updated = await ProjectsApi.update(project.id, { members });
        setProjects((prev) => prev.map((item) => (item.id === project.id ? updated : item)));
    }

    if (loading) return (
        <><Header /><div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh' }}><Spinner size={48} /></div></>
    );

    return (
        <div className={styles.page}>
            <Header />
            <div className={styles.content}>
                <div className={styles.pageHeader}>
                    <div>
                        <h1>Research Projects</h1>
                        <p className="text-muted">Discover and collaborate on cutting-edge research.</p>
                    </div>
                    {isAdmin && (
                        <button className="btn btn-primary" onClick={() => setShowEditor(true)}>
                            + New Project
                        </button>
                    )}
                </div>

                <div className={styles.toolbar}>
                    <div className={styles.searchWrap}>
                        <SearchBar value={search} onChange={handleSearch} placeholder="Search projects..." id="project-search" />
                    </div>
                    <FilterBar filters={filters} values={filterVals} onChange={handleFilterChange} />
                </div>

                {paged.length === 0 ? (
                    <EmptyState
                        icon="🔬"
                        title="No projects found"
                        message="Try adjusting your search or filters, or create a new project."
                        action={isAdmin ? <button className="btn btn-primary" onClick={() => setShowEditor(true)}>Create Project</button> : null}
                    />
                ) : (
                    <div className={styles.grid}>
                        {paged.map((project) => (
                            <ProjectCard
                                key={project.id}
                                project={project}
                                ownerName={getUserName(project.ownerId)}
                                canJoin={!isAdmin && !isMember(project)}
                                onJoin={() => handleJoin(project)}
                            />
                        ))}
                    </div>
                )}

                <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
            </div>

            <ProjectEditor
                isOpen={showEditor}
                onClose={() => setShowEditor(false)}
                onSave={handleCreate}
            />
            <Footer />
        </div>
    );
}

function ProjectCard({ project, ownerName, canJoin, onJoin }) {
    const statusLabel = project.status.charAt(0).toUpperCase() + project.status.slice(1);
    const tagColors = ['#6366f1', '#06b6d4', '#10b981', '#f59e0b', '#ec4899'];

    return (
        <article className={styles.card} aria-label={`Project: ${project.title}`}>
            <div className={styles.cardTop}>
                <span className={`badge badge-${project.status}`}>{statusLabel}</span>
                <span className={styles.memberCount}>👥 {project.members?.length || 0}</span>
            </div>
            <h2 className={styles.cardTitle}>{project.title}</h2>
            <p className={styles.cardDesc}>{project.description}</p>

            <div className={styles.cardTags}>
                {project.tags?.slice(0, 3).map((t, i) => (
                    <span key={t} className={styles.tag} style={{ background: `${tagColors[i % tagColors.length]}22`, color: tagColors[i % tagColors.length] }}>
                        {t}
                    </span>
                ))}
            </div>

            <div className={styles.cardProgress}>
                <div className="flex justify-between text-sm" style={{ marginBottom: 6 }}>
                    <span className="text-muted">Progress</span>
                    <span style={{ fontWeight: 600 }}>{project.progress || 0}%</span>
                </div>
                <div className="progress-bar">
                    <div className="progress-fill" style={{ width: `${project.progress || 0}%` }} />
                </div>
            </div>

            <div className={styles.cardFooter}>
                <span className={styles.owner}>by {ownerName}</span>
                <div className={styles.cardActions}>
                    {canJoin && (
                        <button type="button" className="btn btn-secondary btn-sm" onClick={onJoin}>
                            Join project
                        </button>
                    )}
                    <Link to={`/projects/${project.id}`} className={styles.cardLink}>View →</Link>
                </div>
            </div>
        </article>
    );
}
