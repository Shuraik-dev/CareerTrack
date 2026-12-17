import React, { useEffect, useState } from 'react';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { Modal } from '../components/Modal';
import { ChannelBadge } from '../components/StatusBadge';
import { contactsApi } from '../services/api';
import type { Contact, ContactPayload, OutreachChannel } from '../types/api';
import { extractErrorMessage } from '../utils/format';

const emptyForm = (): ContactPayload => ({
  name: '',
  company: '',
  designation: '',
  contactDetails: '',
  channel: 'LINKEDIN',
});

export function ContactsPage() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [channelFilter, setChannelFilter] = useState<OutreachChannel | ''>('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<ContactPayload>(emptyForm());
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const loadContacts = async (nextChannel = channelFilter, nextSearch = search) => {
    try {
      setError('');
      const data = await contactsApi.list({ channel: nextChannel, search: nextSearch });
      setContacts(data);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load contacts'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadContacts(channelFilter, search);
  }, [channelFilter, search]);

  const openCreateModal = () => {
    setEditingId(null);
    setForm(emptyForm());
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (contact: Contact) => {
    setEditingId(contact.id);
    setForm({
      name: contact.name,
      company: contact.company,
      designation: contact.designation ?? '',
      contactDetails: contact.contactDetails,
      channel: contact.channel,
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
        await contactsApi.update(editingId, form);
      } else {
        await contactsApi.create(form);
      }
      setModalOpen(false);
      await loadContacts();
    } catch (err) {
      setFormError(extractErrorMessage(err, 'Failed to save contact'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (contact: Contact) => {
    if (!window.confirm(`Delete contact ${contact.name}?`)) {
      return;
    }
    try {
      setError('');
      await contactsApi.remove(contact.id);
      await loadContacts();
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to delete contact'));
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Contacts</h1>
          <p className="page-subtitle">
            Save recruiters and employees you reach out to via email or LinkedIn.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openCreateModal}>
          <Plus size={16} />
          <span>Add Contact</span>
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="toolbar">
        <div className="search-input-wrap">
          <Search size={16} className="search-input-icon" />
          <input
            type="text"
            className="form-input"
            placeholder="Search by name, company, or designation..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          className="form-select"
          style={{ width: 'auto', minWidth: '160px' }}
          value={channelFilter}
          onChange={(e) => setChannelFilter(e.target.value as OutreachChannel | '')}
          aria-label="Filter by channel"
        >
          <option value="">All Channels</option>
          <option value="EMAIL">Email</option>
          <option value="LINKEDIN">LinkedIn</option>
        </select>
      </div>

      <div className="card">
        {loading ? (
          <div className="empty-state">Loading contacts...</div>
        ) : contacts.length === 0 ? (
          <div className="empty-state">
            No contacts saved yet. Click &ldquo;Add Contact&rdquo; to add a recruiter or referral contact.
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Company &amp; Designation</th>
                  <th>Contact Details</th>
                  <th>Channel</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {contacts.map((contact) => (
                  <tr key={contact.id}>
                    <td>
                      <div className="cell-title">{contact.name}</div>
                    </td>
                    <td>
                      <div className="cell-title">{contact.company}</div>
                      <div className="cell-subtext">{contact.designation || '—'}</div>
                    </td>
                    <td>{contact.contactDetails}</td>
                    <td>
                      <ChannelBadge channel={contact.channel} />
                    </td>
                    <td>
                      <div className="actions-cell">
                        <button
                          type="button"
                          className="btn-icon"
                          title="Edit contact"
                          aria-label={`Edit ${contact.name}`}
                          onClick={() => openEditModal(contact)}
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          type="button"
                          className="btn-icon danger"
                          title="Delete contact"
                          aria-label={`Delete ${contact.name}`}
                          onClick={() => handleDelete(contact)}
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
        title={editingId !== null ? 'Edit Contact' : 'Add Contact'}
        open={modalOpen}
        onClose={() => setModalOpen(false)}
      >
        {formError && <div className="alert alert-error">{formError}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-field">
              <label className="form-label" htmlFor="contact-name">
                Contact Name *
              </label>
              <input
                id="contact-name"
                type="text"
                className="form-input"
                placeholder="e.g., Neha Sharma"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="contact-company">
                Company *
              </label>
              <input
                id="contact-company"
                type="text"
                className="form-input"
                placeholder="e.g., Atlassian"
                value={form.company}
                onChange={(e) => setForm({ ...form, company: e.target.value })}
                required
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="contact-designation">
                Designation
              </label>
              <input
                id="contact-designation"
                type="text"
                className="form-input"
                placeholder="e.g., Technical Recruiter"
                value={form.designation}
                onChange={(e) => setForm({ ...form, designation: e.target.value })}
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="contact-channel">
                Approached Via *
              </label>
              <select
                id="contact-channel"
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

            <div className="form-field form-field-full">
              <label className="form-label" htmlFor="contact-details">
                Contact Details (Email / LinkedIn URL / Phone) *
              </label>
              <input
                id="contact-details"
                type="text"
                className="form-input"
                placeholder="neha@company.com or https://linkedin.com/in/..."
                value={form.contactDetails}
                onChange={(e) => setForm({ ...form, contactDetails: e.target.value })}
                required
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
              {saving ? 'Saving...' : editingId !== null ? 'Save Changes' : 'Add Contact'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
