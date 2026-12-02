import React, { useEffect, useState, useCallback } from 'react';
import StatCard from '../components/StatCard';
import { SimpleCharts } from './TeamLeadDashboard';
import taskService, { formatDate } from '../services/taskService';

export default function TeamMemberDashboard({ refreshKey = 0, onNavigate, onSelectTask }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchStats = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const data = await taskService.getMemberDashboard();
      setStats(data);
    } catch (err) {
      setError(err.message || 'Failed to load your dashboard.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats, refreshKey]);

  if (loading && !stats) {
    return <div className="loading-box">Loading your dashboard...</div>;
  }

  if (error) {
    return (
      <div className="card">
        <div className="alert-banner error">{error}</div>
        <button type="button" className="btn btn-primary" onClick={fetchStats}>
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="stack-lg">
      <div className="stats-grid">
        <StatCard
          title="My Total Tasks"
          value={stats?.total_tasks ?? 0}
          subtitle="Assigned to you"
          colorScheme="indigo"
          iconText="📋"
          onClick={() => onNavigate('tasks')}
        />
        <StatCard
          title="To Do"
          value={stats?.todo_tasks ?? 0}
          subtitle="Ready to start"
          colorScheme="slate"
          iconText="⏳"
          onClick={() => onNavigate('tasks', { status: 'To Do' })}
        />
        <StatCard
          title="In Progress"
          value={stats?.in_progress_tasks ?? 0}
          subtitle="Currently active"
          colorScheme="blue"
          iconText="⚡"
          onClick={() => onNavigate('tasks', { status: 'In Progress' })}
        />
        <StatCard
          title="Completed"
          value={stats?.completed_tasks ?? 0}
          subtitle={`${stats?.completion_percentage ?? 0}% complete`}
          colorScheme="emerald"
          iconText="✓"
          onClick={() => onNavigate('tasks', { status: 'Done' })}
        />
        <StatCard
          title="Overdue"
          value={stats?.overdue_tasks ?? 0}
          subtitle="Needs attention"
          colorScheme="rose"
          iconText="!"
          onClick={() => onNavigate('tasks', { overdue: true })}
        />
      </div>

      <SimpleCharts
        statusDistribution={stats?.status_distribution || []}
        priorityDistribution={stats?.priority_distribution || []}
        completionPercentage={stats?.completion_percentage || 0}
      />

      <div className="two-col-grid">
        <div className="card">
          <div className="section-header">
            <div>
              <h3 className="section-title">Recently Assigned Tasks</h3>
              <p className="section-subtitle">Your latest tasks</p>
            </div>
            <button type="button" className="btn btn-ghost" onClick={() => onNavigate('tasks')}>
              My Tasks →
            </button>
          </div>

          {(stats?.recent_tasks || []).length > 0 ? (
            <div>
              {stats.recent_tasks.map((task) => (
                <div
                  key={task.id}
                  className="list-item-row"
                  style={{ cursor: 'pointer' }}
                  onClick={() => onSelectTask?.(task)}
                >
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '14px' }}>{task.title}</div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                      Priority: {task.priority}
                      {task.is_overdue && ' · Overdue'}
                    </div>
                  </div>
                  <span
                    className={`badge ${
                      task.status === 'Done'
                        ? 'badge-done'
                        : task.status === 'In Progress'
                        ? 'badge-inprogress'
                        : 'badge-todo'
                    }`}
                  >
                    {task.status}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="section-subtitle">You have no assigned tasks yet.</p>
          )}
        </div>

        <div className="card">
          <div className="section-header">
            <div>
              <h3 className="section-title">Upcoming Due Dates</h3>
              <p className="section-subtitle">Stay ahead of deadlines</p>
            </div>
            <button type="button" className="btn btn-ghost" onClick={() => onNavigate('kanban')}>
              Kanban Board →
            </button>
          </div>

          {(stats?.upcoming_tasks || []).length > 0 ? (
            <div>
              {stats.upcoming_tasks.map((task) => (
                <div
                  key={task.id}
                  className="list-item-row"
                  style={{ cursor: 'pointer' }}
                  onClick={() => onSelectTask?.(task)}
                >
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '14px' }}>{task.title}</div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                      Due {formatDate(task.due_date)}
                    </div>
                  </div>
                  <span
                    className={`badge ${
                      task.priority === 'High'
                        ? 'badge-high'
                        : task.priority === 'Low'
                        ? 'badge-low'
                        : 'badge-medium'
                    }`}
                  >
                    {task.priority}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="section-subtitle">No upcoming pending tasks scheduled.</p>
          )}
        </div>
      </div>
    </div>
  );
}
