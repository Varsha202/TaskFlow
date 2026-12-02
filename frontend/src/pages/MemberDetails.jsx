import React, { useEffect, useState, useCallback } from 'react';
import StatCard from '../components/StatCard';
import TaskFilters from '../components/TaskFilters';
import TaskTable from '../components/TaskTable';
import taskService from '../services/taskService';

export default function MemberDetails({
  memberId,
  refreshKey = 0,
  onBack,
  onEditTask,
  onDeleteTask,
  onStatusChange,
  onAssignTaskToMember,
}) {
  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({
    status: 'All',
    priority: 'All',
    due_date: '',
    overdue: '',
  });

  const fetchMemberDetail = useCallback(async () => {
    if (!memberId) return;
    try {
      setLoading(true);
      setError('');
      const data = await taskService.getMemberTasks(memberId, filters);
      setDetail(data);
    } catch (err) {
      setError(err.message || 'Failed to load member task details.');
    } finally {
      setLoading(false);
    }
  }, [memberId, filters]);

  useEffect(() => {
    fetchMemberDetail();
  }, [fetchMemberDetail, refreshKey]);

  const handleUpdateFilters = (patch) => {
    setFilters((prev) => ({ ...prev, ...patch }));
  };

  const handleResetFilters = () => {
    setFilters({ status: 'All', priority: 'All', due_date: '', overdue: '' });
  };

  if (loading && !detail) {
    return <div className="loading-box">Loading member task flow...</div>;
  }

  if (error) {
    return (
      <div className="card">
        <div className="alert-banner error">{error}</div>
        <button type="button" className="btn btn-secondary" onClick={onBack}>
          ← Back to Team Overview
        </button>
      </div>
    );
  }

  const member = detail?.member;
  const tasks = detail?.tasks || [];

  return (
    <div className="stack-lg">
      <div className="card">
        <div className="section-header" style={{ marginBottom: '16px' }}>
          <div>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={onBack}
              style={{ paddingLeft: 0, marginBottom: '6px' }}
            >
              ← Back to Team Overview
            </button>
            <h2 style={{ margin: 0, fontSize: '20px', fontWeight: 800 }}>
              {member?.name}
            </h2>
            <p className="section-subtitle">{member?.email}</p>
          </div>

          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onAssignTaskToMember?.(member?.id)}
          >
            + Assign Task to {member?.name}
          </button>
        </div>

        <div className="stats-grid" style={{ marginBottom: '18px' }}>
          <StatCard title="Assigned" value={detail?.total_assigned ?? 0} colorScheme="indigo" />
          <StatCard title="To Do" value={detail?.todo_count ?? 0} colorScheme="slate" />
          <StatCard title="In Progress" value={detail?.in_progress_count ?? 0} colorScheme="blue" />
          <StatCard title="Completed" value={detail?.completed_count ?? 0} colorScheme="emerald" />
          <StatCard title="Overdue" value={detail?.overdue_count ?? 0} colorScheme="rose" />
        </div>

        <div>
          <div className="bar-row-head">
            <span>Task Completion Percentage</span>
            <span>{detail?.completion_percentage ?? 0}%</span>
          </div>
          <div className="progress-track">
            <div
              className="progress-fill"
              style={{
                width: `${detail?.completion_percentage ?? 0}%`,
                backgroundColor: 'var(--success)',
              }}
            />
          </div>
        </div>
      </div>

      <TaskFilters
        filters={filters}
        onChange={handleUpdateFilters}
        onReset={handleResetFilters}
        totalCount={tasks.length}
        showDueDateFilter
      />

      {tasks.length > 0 ? (
        <TaskTable
          tasks={tasks}
          onEdit={onEditTask}
          onDelete={onDeleteTask}
          onStatusChange={onStatusChange}
          canManage
        />
      ) : (
        <div className="empty-state">
          <h3>No tasks match these filters</h3>
          <p>Assign a new task to {member?.name} or clear active filters.</p>
          <button type="button" className="btn btn-secondary" onClick={handleResetFilters}>
            Clear Filters
          </button>
        </div>
      )}
    </div>
  );
}
