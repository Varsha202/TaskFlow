import React, { useEffect, useState, useCallback } from 'react';
import StatCard from '../components/StatCard';
import taskService, { formatDate } from '../services/taskService';

export function SimpleCharts({ statusDistribution = [], priorityDistribution = [], completionPercentage = 0 }) {
  const totalStatus = statusDistribution.reduce((sum, item) => sum + item.value, 0);
  const totalPriority = priorityDistribution.reduce((sum, item) => sum + item.value, 0);

  // Build SVG donut segments
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  return (
    <div className="two-col-grid">
      <div className="card">
        <div className="section-header">
          <div>
            <h3 className="section-title">Task Status Distribution</h3>
            <p className="section-subtitle">{completionPercentage}% overall completion</p>
          </div>
        </div>

        {totalStatus > 0 ? (
          <div className="chart-wrap">
            <svg viewBox="0 0 140 140" className="donut-svg" aria-label="Task status chart">
              <circle cx="70" cy="70" r={radius} fill="none" stroke="#f1f5f9" strokeWidth="18" />
              {statusDistribution.map((item) => {
                const ratio = item.value / totalStatus;
                const dash = ratio * circumference;
                const currentOffset = offset;
                offset += dash;
                if (item.value === 0) return null;
                return (
                  <circle
                    key={item.name}
                    cx="70"
                    cy="70"
                    r={radius}
                    fill="none"
                    stroke={item.color}
                    strokeWidth="18"
                    strokeDasharray={`${dash} ${circumference - dash}`}
                    strokeDashoffset={-currentOffset}
                    transform="rotate(-90 70 70)"
                  />
                );
              })}
              <text x="70" y="68" textAnchor="middle" fontSize="18" fontWeight="800" fill="#0f172a">
                {completionPercentage}%
              </text>
              <text x="70" y="84" textAnchor="middle" fontSize="10" fontWeight="600" fill="#64748b">
                Done
              </text>
            </svg>

            <div className="chart-legend">
              {statusDistribution.map((item) => (
                <div key={item.name} className="legend-row">
                  <span className="legend-label">
                    <span className="legend-dot" style={{ backgroundColor: item.color }} />
                    {item.name}
                  </span>
                  <strong>{item.value}</strong>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <p className="section-subtitle">No tasks recorded yet.</p>
        )}
      </div>

      <div className="card">
        <div className="section-header">
          <div>
            <h3 className="section-title">Task Priority Breakdown</h3>
            <p className="section-subtitle">Workload grouped by urgency</p>
          </div>
        </div>

        {totalPriority > 0 ? (
          <div className="bar-chart-list">
            {priorityDistribution.map((item) => {
              const pct = totalPriority > 0 ? Math.round((item.value / totalPriority) * 100) : 0;
              return (
                <div key={item.name}>
                  <div className="bar-row-head">
                    <span>{item.name} Priority</span>
                    <span>{item.value} ({pct}%)</span>
                  </div>
                  <div className="progress-track">
                    <div
                      className="progress-fill"
                      style={{ width: `${pct}%`, backgroundColor: item.color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="section-subtitle">No priority data available.</p>
        )}
      </div>
    </div>
  );
}

export default function TeamLeadDashboard({ refreshKey = 0, onNavigate, onEditTask }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchStats = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const data = await taskService.getLeadDashboard();
      setStats(data);
    } catch (err) {
      setError(err.message || 'Failed to load Team Lead dashboard.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats, refreshKey]);

  if (loading && !stats) {
    return <div className="loading-box">Loading team dashboard...</div>;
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
          title="Total Team Members"
          value={stats?.total_team_members ?? 0}
          subtitle="Active members"
          colorScheme="indigo"
          iconText="👥"
          onClick={() => onNavigate('team')}
        />
        <StatCard
          title="Total Tasks"
          value={stats?.total_tasks ?? 0}
          subtitle="Across all members"
          colorScheme="slate"
          iconText="📋"
          onClick={() => onNavigate('tasks')}
        />
        <StatCard
          title="To Do Tasks"
          value={stats?.todo_tasks ?? 0}
          subtitle="Awaiting start"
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
          title="Completed Tasks"
          value={stats?.completed_tasks ?? 0}
          subtitle={`${stats?.completion_percentage ?? 0}% complete`}
          colorScheme="emerald"
          iconText="✓"
          onClick={() => onNavigate('tasks', { status: 'Done' })}
        />
        <StatCard
          title="Overdue Tasks"
          value={stats?.overdue_tasks ?? 0}
          subtitle="Past due & incomplete"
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
              <h3 className="section-title">Recently Created Team Tasks</h3>
              <p className="section-subtitle">Latest assignments across the team</p>
            </div>
            <button type="button" className="btn btn-ghost" onClick={() => onNavigate('tasks')}>
              View All →
            </button>
          </div>

          {(stats?.recent_tasks || []).length > 0 ? (
            <div>
              {stats.recent_tasks.map((task) => (
                <div
                  key={task.id}
                  className="list-item-row"
                  style={{ cursor: 'pointer' }}
                  onClick={() => onEditTask?.(task)}
                >
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '14px' }}>{task.title}</div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                      Assigned to {task.assigned_to_name || 'Member'}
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
            <p className="section-subtitle">No tasks created yet.</p>
          )}
        </div>

        <div className="card">
          <div className="section-header">
            <div>
              <h3 className="section-title">Upcoming Due Dates</h3>
              <p className="section-subtitle">Next scheduled team deliverables</p>
            </div>
            <button type="button" className="btn btn-ghost" onClick={() => onNavigate('team')}>
              Team Overview →
            </button>
          </div>

          {(stats?.upcoming_tasks || []).length > 0 ? (
            <div>
              {stats.upcoming_tasks.map((task) => (
                <div
                  key={task.id}
                  className="list-item-row"
                  style={{ cursor: 'pointer' }}
                  onClick={() => onEditTask?.(task)}
                >
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '14px' }}>{task.title}</div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                      {task.assigned_to_name || 'Member'} · Due {formatDate(task.due_date)}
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
            <p className="section-subtitle">No upcoming incomplete tasks scheduled.</p>
          )}
        </div>
      </div>
    </div>
  );
}
