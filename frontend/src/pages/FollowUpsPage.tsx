import React, { useEffect, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { Modal } from '../components/Modal';
import { followUpsApi } from '../services/api';
import type { FollowUp, FollowUpPayload } from '../types/api';
import { extractErrorMessage, formatDisplayDate, todayIsoDate } from '../utils/format';

const emptyForm = (): FollowUpPayload => ({
  title: '',
  company: '',
  dueDate: todayIsoDate(),
  notes: '',
});

export function FollowUpsPage() {
  const [followUps, setFollowUps] = useState<FollowUp[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<FollowUpPayload>(emptyForm());
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const loadFollowUps = async () => {
    try {
      setError('');
      const data = await followUpsApi.list();
      setFollowUps(data);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load follow-ups'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFollowUps();
  }, []);

  const openCreateModal = () => {
    setEditingId(null);
    setForm(emptyForm());
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (item: FollowUp) => {
    setEditingId(item.id);
    setForm({
      title: item.title,
      company: item.company ?? '',
      dueDate: item.dueDate,
      notes: item.notes ?? '',
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setSaving(true);
    try {
      if (editingId !== null) {
        await followUpsApi.update(editingId, form);
      } else {
        await followUpsApi.create(form);
      }
      setModalOpen(false);
      await loadFollowUps();
    } catch (err) {
      setFormError(extractErrorMessage(err, 'Failed to save follow-up'));
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (id: number) => {
    try {
      setError('');
      await followUpsApi.toggleComplete(id);
      await loadFollowUps();
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to update follow-up status'));
    }
  };

  const handleDelete = async (item: FollowUp) => {
    if (!window.confirm(`Delete follow-up "${item.title}"?`)) {
      return;
    }
    try {
      setError('');
      await followUpsApi.remove(item.id);
      await loadFollowUps();
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to delete follow-up'));
    }
  };

  const today = todayIsoDate();
  const overdue = followUps.filter((f) => !f.completed && f.dueDate < today);
  const dueToday = followUps.filter((f) => !f.completed && f.dueDate === today);
  const upcoming = followUps.filter((f) => !f.completed && f.dueDate > today);
  const completed = followUps.filter((f) => f.completed);

  const renderSection = (
    title: string,
    items: FollowUp[],
    emptyText: string,
    badge?: { text: string; className: string }
  ) => (
    <section className="card" style={{ marginBottom: '20px' }}>
      <div className="card-header">
        <h2 className="card-title">
          {title} ({items.length})
        </h2>
        {badge && <span className={badge.className}>{badge.text}</span>}
      </div>
      {items.length === 0 ? (
        <div className="empty-state">{emptyText}</div>
      ) : (
        <ul className="task-list">
          {items.map((item) => (
            <li key={item.id} className="task-item">
              <div className="task-left">
                <input
                  type="checkbox"
                  className="task-checkbox"
                  checked={item.completed}
                  onChange={() => handleToggle(item.id)}
                  aria-label={`Toggle "${item.title}" completion`}
                />
                <div>
                  <div className={`task-title ${item.completed ? 'completed' : ''}`}>
                    {item.title}
                  </div>
                  <div className="task-meta">
                    {item.company ? `${item.company} · ` : ''}
                    Due {formatDisplayDate(item.dueDate)}
                  </div>
                  {item.notes && <div className="task-meta">{item.notes}</div>}
                </div>
              </div>
              <div className="actions-cell">
                <button
                  type="button"
                  className="btn-icon"
                  title="Edit follow-up"
                  aria-label={`Edit ${item.title}`}
                  onClick={() => openEditModal(item)}
                >
                  <Pencil size={15} />
                </button>
                <button
                  type="button"
                  className="btn-icon danger"
                  title="Delete follow-up"
                  aria-label={`Delete ${item.title}`}
                  onClick={() => handleDelete(item)}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Follow-ups</h1>
          <p className="page-subtitle">
            Schedule your own follow-up reminders and track overdue, today&apos;s, and upcoming tasks.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openCreateModal}>
          <Plus size={16} />
          <span>Add Follow-up</span>
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="empty-state">Loading follow-ups...</div>
      ) : (
        <>
          {renderSection(
            'Overdue Follow-ups',
            overdue,
            'No overdue follow-ups.',
            overdue.length > 0 ? { text: 'Needs attention', className: 'badge badge-red' } : undefined
          )}
          {renderSection(
            "Today's Follow-ups",
            dueToday,
            'No follow-ups scheduled for today.',
            dueToday.length > 0 ? { text: 'Due today', className: 'badge badge-blue' } : undefined
          )}
          {renderSection(
            'Upcoming Follow-ups',
            upcoming,
            'No upcoming follow-ups scheduled.'
          )}
          {renderSection(
            'Completed Follow-ups',
            completed,
            'No completed follow-ups yet.'
          )}
        </>
      )}

      <Modal
        title={editingId !== null ? 'Edit Follow-up' : 'Schedule Follow-up'}
        open={modalOpen}
        onClose={() => setModalOpen(false)}
      >
        {formError && <div className="alert alert-error">{formError}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-field">
            <label className="form-label" htmlFor="followup-title">
              Follow-up Task *
            </label>
            <input
              id="followup-title"
              type="text"
              className="form-input"
              placeholder="e.g., Follow up with recruiter on backend intern application"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              required
            />
          </div>

          <div className="form-grid">
            <div className="form-field">
              <label className="form-label" htmlFor="followup-company">
                Company (optional)
              </label>
              <input
                id="followup-company"
                type="text"
                className="form-input"
                placeholder="e.g., Stripe"
                value={form.company}
                onChange={(e) => setForm({ ...form, company: e.target.value })}
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="followup-date">
                Follow-up Date *
              </label>
              <input
                id="followup-date"
                type="date"
                className="form-input"
                value={form.dueDate}
                onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="form-field" style={{ marginTop: '14px' }}>
            <label className="form-label" htmlFor="followup-notes">
              Notes (optional)
            </label>
            <textarea
              id="followup-notes"
              className="form-textarea"
              placeholder="Any context or message draft to remember..."
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
            />
          </div>

          <div className="form-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setModalOpen(false)}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : editingId !== null ? 'Save Changes' : 'Add Follow-up'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
