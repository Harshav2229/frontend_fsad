import React, { useState } from 'react';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';
import { MilestonesApi } from '../../services/ApiService';
import Modal from '../common/Modal';
import Avatar from '../common/Avatar';
import styles from './MilestonesBoard.module.css';

const COLUMNS = [
    { id: 'todo', label: '📋 To Do', color: 'var(--color-text-muted)' },
    { id: 'inprogress', label: '⚡ In Progress', color: 'var(--color-accent)' },
    { id: 'done', label: '✅ Done', color: 'var(--color-success)' },
];

function formatDate(iso) {
    if (!iso) return '—';
    return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export default function MilestonesBoard({ projectId, milestones, members, canManage, onChange }) {
    const [showAdd, setShowAdd] = useState(false);
    const [form, setForm] = useState({ title: '', description: '', dueDate: '', assignees: [] });
    const [saving, setSaving] = useState(false);

    async function onDragEnd(result) {
        const { destination, source, draggableId } = result;
        if (!destination || destination.droppableId === source.droppableId) return;
        const newStatus = destination.droppableId;
        try {
            await MilestonesApi.update(draggableId, { status: newStatus });
            onChange(milestones.map((m) => m.id === draggableId ? { ...m, status: newStatus } : m));
        } catch {/* silent */ }
    }

    async function handleAdd(e) {
        e.preventDefault();
        if (!form.title.trim()) return;
        setSaving(true);
        try {
            const created = await MilestonesApi.create({
                projectId,
                title: form.title.trim(),
                description: form.description.trim(),
                dueDate: form.dueDate ? new Date(form.dueDate).toISOString() : new Date().toISOString(),
                status: 'todo',
                assignees: form.assignees,
            });
            onChange([...milestones, created]);
            setForm({ title: '', description: '', dueDate: '', assignees: [] });
            setShowAdd(false);
        } catch {/* silent */ } finally {
            setSaving(false);
        }
    }

    async function handleDelete(id) {
        await MilestonesApi.delete(id).catch(() => { });
        onChange(milestones.filter((m) => m.id !== id));
    }

    const byStatus = (status) => milestones.filter((m) => m.status === status);

    return (
        <div className={styles.wrapper}>
            {canManage && (
                <div className={styles.topBar}>
                    <button className="btn btn-primary btn-sm" onClick={() => setShowAdd(true)}>+ Add Milestone</button>
                </div>
            )}

            <DragDropContext onDragEnd={onDragEnd}>
                <div className={styles.board}>
                    {COLUMNS.map((col) => (
                        <div key={col.id} className={styles.column}>
                            <div className={styles.colHeader} style={{ '--col-color': col.color }}>
                                <span>{col.label}</span>
                                <span className={styles.colCount}>{byStatus(col.id).length}</span>
                            </div>
                            <Droppable droppableId={col.id}>
                                {(provided, snapshot) => (
                                    <div
                                        ref={provided.innerRef}
                                        {...provided.droppableProps}
                                        className={`${styles.dropZone} ${snapshot.isDraggingOver ? styles.draggingOver : ''}`}
                                    >
                                        {byStatus(col.id).map((m, index) => (
                                            <Draggable key={m.id} draggableId={m.id} index={index} isDragDisabled={!canManage}>
                                                {(drag, snap) => (
                                                    <div
                                                        ref={drag.innerRef}
                                                        {...drag.draggableProps}
                                                        {...drag.dragHandleProps}
                                                        className={`${styles.card} ${snap.isDragging ? styles.dragging : ''}`}
                                                    >
                                                        <div className={styles.cardTitle}>{m.title}</div>
                                                        {m.description && <div className={styles.cardDesc}>{m.description}</div>}
                                                        <div className={styles.cardMeta}>
                                                            <span>📅 {formatDate(m.dueDate)}</span>
                                                        </div>
                                                        {m.assignees?.length > 0 && (
                                                            <div className={styles.assignees}>
                                                                {m.assignees.map((uid) => {
                                                                    const member = members.find((mb) => mb.id === uid);
                                                                    return member ? (
                                                                        <Avatar key={uid} name={member.name} avatarUrl={member.avatarUrl} size={22} />
                                                                    ) : null;
                                                                })}
                                                            </div>
                                                        )}
                                                        {canManage && (
                                                            <button
                                                                className={styles.deleteBtn}
                                                                onClick={() => handleDelete(m.id)}
                                                                aria-label="Delete milestone"
                                                            >
                                                                ✕
                                                            </button>
                                                        )}
                                                    </div>
                                                )}
                                            </Draggable>
                                        ))}
                                        {provided.placeholder}
                                        {byStatus(col.id).length === 0 && (
                                            <div className={styles.emptyCol}>Drop milestones here</div>
                                        )}
                                    </div>
                                )}
                            </Droppable>
                        </div>
                    ))}
                </div>
            </DragDropContext>

            <Modal isOpen={showAdd} onClose={() => setShowAdd(false)} title="Add Milestone" size="sm">
                <form onSubmit={handleAdd} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                    <div className="form-group">
                        <label className="form-label" htmlFor="ms-title">Title *</label>
                        <input id="ms-title" className="form-input" value={form.title} onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))} placeholder="Milestone title" required />
                    </div>
                    <div className="form-group">
                        <label className="form-label" htmlFor="ms-desc">Description</label>
                        <textarea id="ms-desc" className="form-textarea" value={form.description} onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))} placeholder="Optional description" rows={3} />
                    </div>
                    <div className="form-group">
                        <label className="form-label" htmlFor="ms-due">Due Date</label>
                        <input id="ms-due" className="form-input" type="date" value={form.dueDate} onChange={(e) => setForm((p) => ({ ...p, dueDate: e.target.value }))} />
                    </div>
                    <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                        <button type="button" className="btn btn-secondary" onClick={() => setShowAdd(false)}>Cancel</button>
                        <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? '⏳...' : 'Add Milestone'}</button>
                    </div>
                </form>
            </Modal>
        </div>
    );
}
