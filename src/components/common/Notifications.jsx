import React, { useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { NotificationsApi } from '../../services/ApiService';
import styles from './Notifications.module.css';

function timeAgo(iso) {
    const diff = Date.now() - new Date(iso).getTime();
    const m = Math.floor(diff / 60000);
    if (m < 1) return 'just now';
    if (m < 60) return `${m}m ago`;
    const h = Math.floor(m / 60);
    if (h < 24) return `${h}h ago`;
    return `${Math.floor(h / 24)}d ago`;
}

const typeIcon = { document: '📄', message: '💬', milestone: '🎯', default: '🔔' };

export default function Notifications({ onClose }) {
    const { notifications, setNotifications, markRead, markAllRead } = useApp();
    const { user } = useAuth();

    useEffect(() => {
        if (user) {
            NotificationsApi.getByUser(user.id)
                .then(setNotifications)
                .catch(() => { });
        }
    }, [user, setNotifications]);

    async function handleMarkRead(id) {
        await NotificationsApi.markRead(id).catch(() => { });
        markRead(id);
    }

    async function handleMarkAllRead() {
        const unread = notifications.filter((n) => !n.read);
        await Promise.all(unread.map((n) => NotificationsApi.markRead(n.id))).catch(() => { });
        markAllRead();
    }

    return (
        <div className={styles.panel} role="dialog" aria-label="Notifications">
            <div className={styles.header}>
                <h3>Notifications</h3>
                <button className="btn btn-ghost btn-sm" onClick={handleMarkAllRead}>
                    Mark all read
                </button>
            </div>
            <div className={styles.list}>
                {notifications.length === 0 ? (
                    <div className={styles.empty}>No notifications yet</div>
                ) : (
                    notifications.map((n) => (
                        <div
                            key={n.id}
                            className={`${styles.item} ${!n.read ? styles.unread : ''}`}
                            onClick={() => !n.read && handleMarkRead(n.id)}
                            role="button"
                            tabIndex={0}
                            onKeyDown={(e) => e.key === 'Enter' && !n.read && handleMarkRead(n.id)}
                        >
                            <span className={styles.icon}>{typeIcon[n.type] || typeIcon.default}</span>
                            <div className={styles.content}>
                                <div className={styles.title}>{n.title}</div>
                                <div className={styles.message}>{n.message}</div>
                                <div className={styles.time}>{timeAgo(n.createdAt)}</div>
                            </div>
                            {!n.read && <span className={styles.dot} />}
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
