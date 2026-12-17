import React, { useEffect, useState } from 'react';
import { ExternalLink, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { Modal } from '../components/Modal';
import { ApplicationStatusBadge } from '../components/StatusBadge';
import { applicationsApi } from '../services/api';
import type { ApplicationStatus, JobApplication, JobApplicationPayload } from '../types/api';
import { extractErrorMessage, formatDisplayDate, todayIsoDate } from '../utils/format';

const STATUS_OPTIONS: { value: ApplicationStatus; label: string }[] = [
  { value: 'APPLIED', label: 'Applied' },
  { value: 'ASSESSMENT', label: 'Assessment' },
  { value: 'INTERVIEW', label: 'Interview' },
  { value: 'SELECTED', label: 'Selected' },
  { value: 'REJECTED', label: 'Rejected' },
];

const emptyForm = (): JobApplicationPayload => ({
  companyName: '',
  jobPosition: '',
  jobLink: '',
  jobDescription: '',
  applicationDate: todayIsoDate(),
  status: 'APPLIED',
});

export function ApplicationsPage() {
  const [applications, setApplications] = useState<JobApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<ApplicationStatus | ''>('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<JobApplicationPayload>(emptyForm());
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const loadApplications = async (nextStatus = statusFilter, nextSearch = search) => {
    try {
      setError('');
      const data = await applicationsApi.list({ status: nextStatus, search: nextSearch });
      setApplications(data);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load applications'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadApplications(statusFilter, search);
  }, [statusFilter, search]);

  const openCreateModal = () => {
    setEditingId(null);
    setForm(emptyForm());
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (app: JobApplication) => {
    setEditingId(app.id);
    setForm({
      companyName: app.companyName,
      jobPosition: app.jobPosition,
      jobLink: app.jobLink ?? '',
      jobDescription: app.jobDescription ?? '',
      applicationDate: app.applicationDate,
      status: app.status,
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
        await applicationsApi.update(editingId, form);
      } else {
        await applicationsApi.create(form);
      }
      setModalOpen(false);
      await loadApplications();
    } catch (err) {
      setFormError(extractErrorMessage(err, 'Failed to save application'));
    } finally {
      setSaving(false);
    }
  };

  const handleQuickStatusChange = async (id: number, status: ApplicationStatus) => {
    try {
      setError('');
      await applicationsApi.updateStatus(id, status);
      await loadApplications();
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to update status'));
    }
  };

  const handleDelete = async (app: JobApplication) => {
    if (!window.confirm(`Delete application for ${app.jobPosition} at ${app.companyName}?`)) {
      return;
    }
    try {
      setError('');
      await applicationsApi.remove(app.id);
      await loadApplications();
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to delete application'));
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Job Applications</h1>
          <p className="page-subtitle">
            Keep track of every role you have applied for and its current stage.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openCreateModal}>
          <Plus size={16} />
          <span>Add Application</span>
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="toolbar">
        <div className="search-input-wrap">
          <Search size={16} className="search-input-icon" />
          <input
            type="text"
            className="form-input"
            placeholder="Search by company or position..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          className="form-select"
          style={{ width: 'auto', minWidth: '170px' }}
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as ApplicationStatus | '')}
          aria-label="Filter by status"
        >
          <option value="">All Statuses</option>
          {STATUS_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      <div className="card">
        {loading ? (
          <div className="empty-state">Loading applications...</div>
        ) : applications.length === 0 ? (
          <div className="empty-state">
            No job applications found. Click &ldquo;Add Application&rdquo; to record your first one.
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Company &amp; Role</th>
                  <th>Job Link / Notes</th>
                  <th>Applied Date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {applications.map((app) => (
                  <tr key={app.id}>
                    <td>
                      <div className="cell-title">{app.companyName}</div>
                      <div className="cell-subtext">{app.jobPosition}</div>
                    </td>
                    <td>
                      {app.jobLink && (
                        <div style={{ marginBottom: app.jobDescription ? '4px' : 0 }}>
                          <a href={app.jobLink} target="_blank" rel="noreferrer">
                            Job Posting <ExternalLink size={12} style={{ verticalAlign: 'middle' }} />
                          </a>
                        </div>
                      )}
                      {app.jobDescription ? (
                        <div className="cell-subtext">{app.jobDescription}</div>
                      ) : (
                        !app.jobLink && <span className="cell-subtext">—</span>
                      )}
                    </td>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      {formatDisplayDate(app.applicationDate)}
                    </td>
                    <td>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        <ApplicationStatusBadge status={app.status} />
                        <select
                          className="form-select"
                          style={{ padding: '4px 8px', fontSize: '12px', width: '130px' }}
                          value={app.status}
                          aria-label={`Change status for ${app.companyName}`}
                          onChange={(e) =>
                            handleQuickStatusChange(app.id, e.target.value as ApplicationStatus)
                          }
                        >
                          {STATUS_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </td>
                    <td>
                      <div className="actions-cell">
                        <button
                          type="button"
                          className="btn-icon"
                          title="Edit application"
                          aria-label={`Edit ${app.companyName}`}
                          onClick={() => openEditModal(app)}
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          type="button"
                          className="btn-icon danger"
                          title="Delete application"
                          aria-label={`Delete ${app.companyName}`}
                          onClick={() => handleDelete(app)}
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
        title={editingId !== null ? 'Edit Job Application' : 'Add Job Application'}
        open={modalOpen}
        onClose={() => setModalOpen(false)}
      >
        {formError && <div className="alert alert-error">{formError}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-field">
              <label className="form-label" htmlFor="app-company">
                Company Name *
              </label>
              <input
                id="app-company"
                type="text"
                className="form-input"
                placeholder="e.g., Stripe"
                value={form.companyName}
                onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                required
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="app-position">
                Job Position *
              </label>
              <input
                id="app-position"
                type="text"
                className="form-input"
                placeholder="e.g., Software Engineer Intern"
                value={form.jobPosition}
                onChange={(e) => setForm({ ...form, jobPosition: e.target.value })}
                required
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="app-date">
                Application Date *
              </label>
              <input
                id="app-date"
                type="date"
                className="form-input"
                value={form.applicationDate}
                onChange={(e) => setForm({ ...form, applicationDate: e.target.value })}
                required
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="app-status">
                Status *
              </label>
              <select
                id="app-status"
                className="form-select"
                value={form.status}
                onChange={(e) =>
                  setForm({ ...form, status: e.target.value as ApplicationStatus })
                }
                required
              >
                {STATUS_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field form-field-full">
              <label className="form-label" htmlFor="app-link">
                Job Link (optional)
              </label>
              <input
                id="app-link"
                type="url"
                className="form-input"
                placeholder="https://company.com/careers/role"
                value={form.jobLink}
                onChange={(e) => setForm({ ...form, jobLink: e.target.value })}
              />
            </div>

            <div className="form-field form-field-full">
              <label className="form-label" htmlFor="app-desc">
                Job Description / Notes (optional)
              </label>
              <textarea
                id="app-desc"
                className="form-textarea"
                placeholder="Key skills, referral info, or role notes..."
                value={form.jobDescription}
                onChange={(e) => setForm({ ...form, jobDescription: e.target.value })}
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
              {saving ? 'Saving...' : editingId !== null ? 'Save Changes' : 'Add Application'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
