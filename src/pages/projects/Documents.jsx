import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { DocumentsApi, ProjectsApi } from '../../services/ApiService';
import Header from '../../components/common/Header';
import Footer from '../../components/common/Footer';
import Spinner from '../../components/common/Spinner';
import EmptyState from '../../components/common/EmptyState';
import styles from './Documents.module.css';

export default function Documents() {
    const { projectId } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const [project, setProject] = useState(null);
    const [documents, setDocuments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [form, setForm] = useState({ title: '', description: '', fileUrl: '' });

    useEffect(() => {
        async function load() {
            try {
                const [projectData, documentData] = await Promise.all([
                    ProjectsApi.getById(projectId),
                    DocumentsApi.getByProject(projectId),
                ]);
                setProject(projectData);
                setDocuments(documentData);
            } catch {
                navigate('/projects');
            } finally {
                setLoading(false);
            }
        }
        load();
    }, [navigate, projectId]);

    const canUpload = user?.role === 'admin' || project?.members?.includes(user?.id) || project?.ownerId === user?.id;

    async function handleUpload(e) {
        e.preventDefault();
        if (!form.title.trim()) return;
        setSaving(true);
        try {
            const created = await DocumentsApi.create({
                projectId,
                title: form.title.trim(),
                description: form.description.trim(),
                fileUrl: form.fileUrl.trim(),
                fileName: form.title.trim(),
                uploadedBy: user?.id,
                uploadedAt: new Date().toISOString(),
                status: 'pending',
                type: 'file',
            });
            setDocuments((prev) => [created, ...prev]);
            setForm({ title: '', description: '', fileUrl: '' });
        } finally {
            setSaving(false);
        }
    }

    function canOpen(url) {
        return typeof url === 'string' && url.trim().length > 0;
    }

    if (loading) {
        return (
            <div className={styles.page}>
                <Header />
                <div className={styles.center}><Spinner size={48} /></div>
            </div>
        );
    }

    if (!project) return null;

    return (
        <div className={styles.page}>
            <Header />
            <main className={styles.content}>
                <div className={`card ${styles.hero}`}>
                    <div>
                        <p className={styles.kicker}>Project Documents</p>
                        <h1>{project.title}</h1>
                        <p className="text-muted">View files and supporting material attached to this project.</p>
                    </div>
                    <Link to={`/projects/${projectId}`} className="btn btn-secondary">
                        Back to project
                    </Link>
                </div>

                {canUpload && (
                    <section className={`card ${styles.uploadCard}`}>
                        <div>
                            <p className={styles.kicker}>Upload Research Material</p>
                            <h2>Add a document to this project</h2>
                            <p className="text-muted">Share a paper, dataset, or file link with your team.</p>
                        </div>
                        <form className={styles.uploadForm} onSubmit={handleUpload}>
                            <div className="form-group">
                                <label className="form-label" htmlFor="doc-title">Title *</label>
                                <input id="doc-title" className="form-input" value={form.title} onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))} placeholder="Document title" />
                            </div>
                            <div className="form-group">
                                <label className="form-label" htmlFor="doc-desc">Description</label>
                                <textarea id="doc-desc" className="form-textarea" rows={3} value={form.description} onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))} placeholder="Short description" />
                            </div>
                            <div className="form-group">
                                <label className="form-label" htmlFor="doc-url">File URL</label>
                                <input id="doc-url" className="form-input" value={form.fileUrl} onChange={(e) => setForm((p) => ({ ...p, fileUrl: e.target.value }))} placeholder="https://..." />
                            </div>
                            <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? '⏳ Uploading...' : 'Upload document'}</button>
                        </form>
                    </section>
                )}

                {documents.length === 0 ? (
                    <EmptyState
                        icon="📄"
                        title="No documents yet"
                        message="This project does not have any documents in the mock data set yet."
                    />
                ) : (
                    <div className={styles.list}>
                        {documents.map((document) => (
                            <article key={document.id} className={`card ${styles.card}`}>
                                <div>
                                    <h3>{document.title}</h3>
                                    <p className="text-muted">{document.description || 'No description provided.'}</p>
                                </div>
                                <div className={styles.meta}>
                                    <span className={`badge badge-${document.status || 'active'}`}>
                                        {document.status || 'active'}
                                    </span>
                                    {canOpen(document.fileUrl) ? (
                                        <a href={document.fileUrl} target="_blank" rel="noreferrer" className="btn btn-ghost btn-sm">
                                            Open file
                                        </a>
                                    ) : null}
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