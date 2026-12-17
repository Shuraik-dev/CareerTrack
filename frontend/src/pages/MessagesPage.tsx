import React, { useCallback, useEffect, useState } from 'react';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { Modal } from '../components/Modal';
import { ChannelBadge, MessageStatusBadge } from '../components/StatusBadge';
import { contactsApi, messagesApi } from '../services/api';
import type {
  Contact,
  MessageStatus,
  OutreachChannel,
  OutreachMessage,
  OutreachMessagePayload,
} from '../types/api';
import { extractErrorMessage, formatDisplayDate, todayIsoDate } from '../utils/format';

const emptyForm = (): OutreachMessagePayload => ({
  contactId: null,
  recipientName: '',
  company: '',
  channel: 'EMAIL',
  messageDate: todayIsoDate(),
  purpose: '',
  notes: '',
  status: 'SENT',
  replyNotes: '',
});

export function MessagesPage() {
  const [messages, setMessages] = useState<OutreachMessage[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<MessageStatus | ''>('');
  const [channelFilter, setChannelFilter] = useState<OutreachChannel | ''>('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<OutreachMessagePayload>(emptyForm());
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const loadMessages = useCallback(async () => {
    try {
      const data = await messagesApi.list({
        status: statusFilter,
        channel: channelFilter,
        search,
      });
      setError('');
      setMessages(data);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load messages'));
    } finally {
      setLoading(false);
    }
  }, [statusFilter, channelFilter, search]);

  useEffect(() => {
    void loadMessages();
  }, [loadMessages]);

  useEffect(() => {
    contactsApi
      .list()
      .then(setContacts)
      .catch(() => {});
  }, []);

  const openCreateModal = () => {
    setEditingId(null);
    setForm(emptyForm());
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (msg: OutreachMessage) => {
    setEditingId(msg.id);
    setForm({
      contactId: msg.contactId,
      recipientName: msg.recipientName,
      company: msg.company,
      channel: msg.channel,
      messageDate: msg.messageDate,
      purpose: msg.purpose,
      notes: msg.notes ?? '',
      status: msg.status,
      replyNotes: msg.replyNotes ?? '',
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleContactSelect = (value: string) => {
    if (!value) {
      setForm({ ...form, contactId: null });
      return;
    }
    const id = Number(value);
    const selected = contacts.find((c) => c.id === id);
    if (selected) {
      setForm({
        ...form,
        contactId: selected.id,
        recipientName: selected.name,
        company: selected.company,
        channel: selected.channel,
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setSaving(true);
    try {
      if (editingId !== null) {
        await messagesApi.update(editingId, form);
      } else {
        await messagesApi.create(form);
      }
      setModalOpen(false);
      await loadMessages();
    } catch (err) {
      setFormError(extractErrorMessage(err, 'Failed to save message'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (msg: OutreachMessage) => {
    if (!window.confirm(`Delete outreach record for ${msg.recipientName} (${msg.company})?`)) {
      return;
    }
    try {
      setError('');
      await messagesApi.remove(msg.id);
      await loadMessages();
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to delete message'));
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Outreach Messages</h1>
          <p className="page-subtitle">
            Log cold emails and LinkedIn messages, track replies, and keep conversation notes.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openCreateModal}>
          <Plus size={16} />
          <span>Log Message</span>
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="toolbar">
        <div className="search-input-wrap">
          <Search size={16} className="search-input-icon" />
          <input
            type="text"
            className="form-input"
            placeholder="Search by contact, company, or purpose..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          className="form-select"
          style={{ width: 'auto', minWidth: '150px' }}
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as MessageStatus | '')}
          aria-label="Filter by message status"
        >
          <option value="">All Statuses</option>
          <option value="SENT">Sent</option>
          <option value="REPLIED">Replied</option>
          <option value="NO_REPLY">No Reply</option>
        </select>
        <select
          className="form-select"
          style={{ width: 'auto', minWidth: '150px' }}
          value={channelFilter}
          onChange={(e) => setChannelFilter(e.target.value as OutreachChannel | '')}
          aria-label="Filter by outreach channel"
        >
          <option value="">All Channels</option>
          <option value="EMAIL">Email</option>
          <option value="LINKEDIN">LinkedIn</option>
        </select>
      </div>

      <div className="card">
        {loading ? (
          <div className="empty-state">Loading outreach messages...</div>
        ) : messages.length === 0 ? (
          <div className="empty-state">
            No outreach messages recorded yet. Click &ldquo;Log Message&rdquo; to track a cold email or LinkedIn message.
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Contact &amp; Company</th>
                  <th>Channel &amp; Date</th>
                  <th>Purpose &amp; Notes</th>
                  <th>Status &amp; Reply</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {messages.map((msg) => (
                  <tr key={msg.id}>
                    <td>
                      <div className="cell-title">{msg.recipientName}</div>
                      <div className="cell-subtext">{msg.company}</div>
                    </td>
                    <td>
                      <ChannelBadge channel={msg.channel} />
                      <div className="cell-subtext" style={{ marginTop: '6px' }}>
                        {formatDisplayDate(msg.messageDate)}
                      </div>
                    </td>
                    <td>
                      <div className="cell-title">{msg.purpose}</div>
                      {msg.notes && <div className="cell-subtext">{msg.notes}</div>}
                    </td>
                    <td>
                      <MessageStatusBadge status={msg.status} />
                      {msg.replyNotes && (
                        <div className="cell-subtext" style={{ marginTop: '6px' }}>
                          <strong>Reply:</strong> {msg.replyNotes}
                        </div>
                      )}
                    </td>
                    <td>
                      <div className="actions-cell">
                        <button
                          type="button"
                          className="btn-icon"
                          title="Edit or record reply"
                          aria-label={`Edit message to ${msg.recipientName}`}
                          onClick={() => openEditModal(msg)}
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          type="button"
                          className="btn-icon danger"
                          title="Delete message"
                          aria-label={`Delete message to ${msg.recipientName}`}
                          onClick={() => handleDelete(msg)}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal
        title={editingId !== null ? 'Edit Outreach Message' : 'Log Outreach Message'}
        open={modalOpen}
        onClose={() => setModalOpen(false)}
      >
        {formError && <div className="alert alert-error">{formError}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            {contacts.length > 0 && (
              <div className="form-field form-field-full">
                <label className="form-label" htmlFor="msg-contact">
                  Saved Contact (optional — auto-fills details)
                </label>
                <select
                  id="msg-contact"
                  className="form-select"
                  value={form.contactId ?? ''}
                  onChange={(e) => handleContactSelect(e.target.value)}
                >
                  <option value="">Enter recipient manually</option>
                  {contacts.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} — {c.company} ({c.channel === 'EMAIL' ? 'Email' : 'LinkedIn'})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="form-field">
              <label className="form-label" htmlFor="msg-recipient">
                Recipient Name *
              </label>
              <input
                id="msg-recipient"
                type="text"
                className="form-input"
                placeholder="e.g., Neha Sharma"
                value={form.recipientName}
                onChange={(e) => setForm({ ...form, recipientName: e.target.value })}
                required
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="msg-company">
                Company *
              </label>
              <input
                id="msg-company"
                type="text"
                className="form-input"
                placeholder="e.g., Atlassian"
                value={form.company}
                onChange={(e) => setForm({ ...form, company: e.target.value })}
                required
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="msg-channel">
                Channel *
              </label>
              <select
                id="msg-channel"
                className="form-select"
                value={form.channel}
                onChange={(e) =>
                  setForm({ ...form, channel: e.target.value as OutreachChannel })
                }
                required
              >
                <option value="EMAIL">Email</option>
                <option value="LINKEDIN">LinkedIn</option>
              </select>
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="msg-date">
                Message Date *
              </label>
              <input
                id="msg-date"
                type="date"
                className="form-input"
                value={form.messageDate}
                onChange={(e) => setForm({ ...form, messageDate: e.target.value })}
                required
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="msg-purpose">
                Message Purpose *
              </label>
              <input
                id="msg-purpose"
                type="text"
                className="form-input"
                placeholder="e.g., Referral request for SDE role"
                value={form.purpose}
                onChange={(e) => setForm({ ...form, purpose: e.target.value })}
                required
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="msg-status">
                Status *
              </label>
              <select
                id="msg-status"
                className="form-select"
                value={form.status}
                onChange={(e) =>
                  setForm({ ...form, status: e.target.value as MessageStatus })
                }
                required
              >
                <option value="SENT">Sent</option>
                <option value="REPLIED">Replied</option>
                <option value="NO_REPLY">No Reply</option>
              </select>
            </div>

            <div className="form-field form-field-full">
              <label className="form-label" htmlFor="msg-notes">
                Outreach Notes (optional)
              </label>
              <textarea
                id="msg-notes"
                className="form-textarea"
                placeholder="What you sent or shared..."
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
              />
            </div>

            <div className="form-field form-field-full">
              <label className="form-label" htmlFor="msg-reply-notes">
                Reply &amp; Conversation Notes (optional)
              </label>
              <textarea
                id="msg-reply-notes"
                className="form-textarea"
                placeholder="Record received reply, next steps, or feedback..."
                value={form.replyNotes}
                onChange={(e) => setForm({ ...form, replyNotes: e.target.value })}
              />
            </div>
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
              {saving ? 'Saving...' : editingId !== null ? 'Save Changes' : 'Log Message'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
