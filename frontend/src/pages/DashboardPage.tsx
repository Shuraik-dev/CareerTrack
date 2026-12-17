import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  CalendarCheck,
  CalendarClock,
  MailCheck,
  Send,
  UserCheck,
  XCircle,
} from 'lucide-react';
import { dashboardApi, followUpsApi } from '../services/api';
import type { DashboardSummary, FollowUp } from '../types/api';
import { extractErrorMessage, formatDisplayDate } from '../utils/format';

export function DashboardPage() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = async () => {
    try {
      setError('');
      const data = await dashboardApi.getSummary();
      setSummary(data);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load dashboard'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const handleCompleteTask = async (task: FollowUp) => {
    try {
      await followUpsApi.toggleComplete(task.id);
      await loadDashboard();
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to update task'));
    }
  };

  if (loading) {
    return <div className="empty-state">Loading dashboard...</div>;
  }

  const metrics = summary
    ? [
        { label: 'Total Applications', value: summary.totalApplications, icon: Briefcase },
        { label: 'Interviews', value: summary.interviews, icon: UserCheck },
        { label: 'Rejections', value: summary.rejections, icon: XCircle },
        { label: 'Messages Sent', value: summary.messagesSent, icon: Send },
        { label: 'Replies Received', value: summary.repliesReceived, icon: MailCheck },
        { label: 'Follow-ups Due Today', value: summary.followUpsDueToday, icon: CalendarClock },
      ]
    : [];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">
            Overview of your job applications, outreach messages, and today&apos;s follow-ups.
          </p>
        </div>
        <Link to="/applications" className="btn btn-primary">
          Track Application
        </Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="metrics-grid">
        {metrics.map((metric) => {
          const Icon = metric.icon;
          return (
            <div key={metric.label} className="metric-card">
              <div>
                <div className="metric-label">{metric.label}</div>
                <div className="metric-value">{metric.value}</div>
              </div>
              <div className="metric-icon">
                <Icon size={20} />
              </div>
            </div>
          );
        })}
      </div>

      <div className="dashboard-sections">
        <section className="card">
          <div className="card-header">
            <h2 className="card-title">Today&apos;s Tasks</h2>
            <Link to="/follow-ups" className="btn btn-secondary btn-sm">
              View all
            </Link>
          </div>
          {summary && summary.todayTasks.length > 0 ? (
            <ul className="task-list">
              {summary.todayTasks.map((task) => (
                <li key={task.id} className="task-item">
                  <div className="task-left">
                    <input
                      type="checkbox"
                      className="task-checkbox"
                      checked={task.completed}
                      onChange={() => handleCompleteTask(task)}
                      aria-label={`Mark "${task.title}" as completed`}
                    />
                    <div>
                      <div className="task-title">{task.title}</div>
                      <div className="task-meta">
                        {task.company ? `${task.company} · ` : ''}
                        Due today
                      </div>
                      {task.notes && <div className="task-meta">{task.notes}</div>}
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => handleCompleteTask(task)}
                  >
                    <CalendarCheck size={14} />
                    <span>Done</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <div className="empty-state">
              No follow-up tasks due today.
            </div>
          )}
        </section>

        <section className="card">
          <div className="card-header">
            <h2 className="card-title">
              Overdue Follow-ups ({summary?.overdueFollowUps ?? 0})
            </h2>
            <Link to="/follow-ups" className="btn btn-secondary btn-sm">
              Manage
            </Link>
          </div>
          {summary && summary.overdueTasks.length > 0 ? (
            <ul className="task-list">
              {summary.overdueTasks.map((task) => (
                <li key={task.id} className="task-item">
                  <div className="task-left">
                    <input
                      type="checkbox"
                      className="task-checkbox"
                      checked={task.completed}
                      onChange={() => handleCompleteTask(task)}
                      aria-label={`Mark "${task.title}" as completed`}
                    />
                    <div>
                      <div className="task-title">{task.title}</div>
                      <div className="task-meta">
                        {task.company ? `${task.company} · ` : ''}
                        Due {formatDisplayDate(task.dueDate)}
                      </div>
                    </div>
                  </div>
                  <span className="badge badge-red">Overdue</span>
                </li>
              ))}
            </ul>
          ) : (
            <div className="empty-state">
              No overdue follow-ups. You are all caught up.
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
