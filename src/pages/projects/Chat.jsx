import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { MessagesApi, ProjectsApi, UsersApi } from '../../services/ApiService';
import Header from '../../components/common/Header';
import Footer from '../../components/common/Footer';
import Spinner from '../../components/common/Spinner';
import EmptyState from '../../components/common/EmptyState';
import { useAuth } from '../../context/AuthContext';
import styles from './Chat.module.css';

export default function Chat() {
    const { projectId } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const [project, setProject] = useState(null);
    const [messages, setMessages] = useState([]);
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [messageText, setMessageText] = useState('');

    useEffect(() => {
        async function load() {
            try {
                const [projectData, messageData, userData] = await Promise.all([
                    ProjectsApi.getById(projectId),
                    MessagesApi.getByProject(projectId),
                    UsersApi.getAll(),
                ]);
                setProject(projectData);
                setMessages(messageData);
                setUsers(userData);
            } catch {
                navigate('/projects');
            } finally {
                setLoading(false);
            }
        }
        load();
    }, [navigate, projectId]);

    async function handleSend(e) {
        e.preventDefault();
        if (!messageText.trim()) return;
        setSaving(true);
        try {
            const created = await MessagesApi.create({
                projectId,
                senderId: user?.id,
                content: messageText.trim(),
                attachments: [],
            });
            setMessages((prev) => [...prev, created]);
            setMessageText('');
        } finally {
            setSaving(false);
        }
    }

    function getSenderName(message) {
        const senderId = message.senderId || message.userId;
        const userMatch = users.find((u) => u.id === senderId);
        if (userMatch) return userMatch.name;
        if (senderId === user?.id) return user?.name || 'You';
        return 'Team member';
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
                        <p className={styles.kicker}>Project Chat</p>
                        <h1>{project.title}</h1>
                        <p className="text-muted">A lightweight message timeline backed by the mock API.</p>
                    </div>
                    <Link to={`/projects/${projectId}`} className="btn btn-secondary">
                        Back to project
                    </Link>
                </div>

                {messages.length === 0 ? (
                    <EmptyState
                        icon="💬"
                        title="No chat history yet"
                        message="Start a conversation from the mock data set by adding messages to this project."
                    />
                ) : (
                    <div className={styles.thread}>
                        {messages.map((message) => (
                            <article
                                key={message.id}
                                className={`${styles.message} ${(message.senderId || message.userId) === user?.id ? styles.mine : ''}`}
                            >
                                <div className={styles.meta}>
                                    <strong>{getSenderName(message)}</strong>
                                    <span>{new Date(message.createdAt).toLocaleString()}</span>
                                </div>
                                <p>{message.content || message.text}</p>
                            </article>
                        ))}
                    </div>
                )}

                <form className={`card ${styles.composer}`} onSubmit={handleSend}>
                    <label className="form-label" htmlFor="chat-message">Send a message</label>
                    <textarea
                        id="chat-message"
                        className="form-textarea"
                        rows={4}
                        value={messageText}
                        onChange={(e) => setMessageText(e.target.value)}
                        placeholder="Write an update for your project team..."
                    />
                    <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                        <button className="btn btn-primary" type="submit" disabled={saving}>
                            {saving ? '⏳ Sending...' : 'Send message'}
                        </button>
                    </div>
                </form>
            </main>
            <Footer />
        </div>
    );
}