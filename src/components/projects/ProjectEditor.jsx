import React, { useState, useEffect } from 'react';
import Modal from '../common/Modal';
import styles from './ProjectEditor.module.css';

const defaultForm = {
    title: '',
    description: '',
    status: 'planning',
    startDate: '',
    endDate: '',
    tags: '',
};

export default function ProjectEditor({ isOpen, onClose, onSave, initial }) {
    const [form, setForm] = useState(defaultForm);
    const [error, setError] = useState('');
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (initial) {
            setForm({
                title: initial.title || '',
                description: initial.description || '',
                status: initial.status || 'planning',
                startDate: initial.startDate ? initial.startDate.slice(0, 10) : '',
                endDate: initial.endDate ? initial.endDate.slice(0, 10) : '',
                tags: (initial.tags || []).join(', '),
            });
        } else {
            setForm(defaultForm);
        }
        setError('');
    }, [initial, isOpen]);

    const set = (k) => (e) => setForm((prev) => ({ ...prev, [k]: e.target.value }));

    async function handleSubmit(e) {
        e.preventDefault();
        if (!form.title.trim()) { setError('Project title is required.'); return; }
        setError('');
        setSaving(true);
        try {
            await onSave({
                title: form.title.trim(),
                description: form.description.trim(),
                status: form.status,
                startDate: form.startDate ? new Date(form.startDate).toISOString() : new Date().toISOString(),
                endDate: form.endDate ? new Date(form.endDate).toISOString() : null,
                tags: form.tags.split(',').map((t) => t.trim()).filter(Boolean),
            });
            onClose();
        } catch (err) {
            setError(err.message || 'Failed to save project.');
        } finally {
            setSaving(false);
        }
    }

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={initial ? 'Edit Project' : 'New Research Project'} size="md">
            <form onSubmit={handleSubmit} noValidate className={styles.form}>
                <div className="form-group">
                    <label className="form-label" htmlFor="proj-title">Project Title *</label>
                    <input id="proj-title" className="form-input" value={form.title} onChange={set('title')} placeholder="e.g. Genomics Data Analysis Pipeline" required />
                </div>

                <div className="form-group">
                    <label className="form-label" htmlFor="proj-desc">Description</label>
                    <textarea id="proj-desc" className="form-textarea" value={form.description} onChange={set('description')} placeholder="Describe the research goals, methodology, and expected outcomes..." rows={4} />
                </div>

                <div className={styles.row}>
                    <div className="form-group">
                        <label className="form-label" htmlFor="proj-status">Status</label>
                        <select id="proj-status" className="form-select" value={form.status} onChange={set('status')}>
                            <option value="planning">Planning</option>
                            <option value="active">Active</option>
                            <option value="archived">Archived</option>
                        </select>
                    </div>
                    <div className="form-group">
                        <label className="form-label" htmlFor="proj-tags">Tags (comma-separated)</label>
                        <input id="proj-tags" className="form-input" value={form.tags} onChange={set('tags')} placeholder="genomics, ML, biology" />
                    </div>
                </div>

                <div className={styles.row}>
                    <div className="form-group">
                        <label className="form-label" htmlFor="proj-start">Start Date</label>
                        <input id="proj-start" className="form-input" type="date" value={form.startDate} onChange={set('startDate')} />
                    </div>
                    <div className="form-group">
                        <label className="form-label" htmlFor="proj-end">End Date</label>
                        <input id="proj-end" className="form-input" type="date" value={form.endDate} onChange={set('endDate')} />
                    </div>
                </div>

                {error && <div className={styles.error}>{error}</div>}

                <div className={styles.actions}>
                    <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
                    <button type="submit" className="btn btn-primary" disabled={saving}>
                        {saving ? '⏳ Saving...' : initial ? 'Save Changes' : 'Create Project'}
                    </button>
                </div>
            </form>
        </Modal>
    );
}
