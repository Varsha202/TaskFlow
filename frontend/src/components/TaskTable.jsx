import React from 'react';
import { formatDate, TASK_STATUSES } from '../services/taskService';

function getStatusSelectClass(status) {
  if (status === 'In Progress') return 'status-select inprogress';
  if (status === 'Done') return 'status-select done';
  return 'status-select todo';
}

function getPriorityBadgeClass(priority) {
  if (priority === 'High') return 'badge badge-high';
  if (priority === 'Low') return 'badge badge-low';
  return 'badge badge-medium';
}

export default function TaskTable({
  tasks = [],
  onEdit,
  onDelete,
  onStatusChange,
  onViewDetails,
  canManage = false,
  showAssignee = false,
}) {
  return (
    <div className="table-card">
      <div className="table-scroll">
        <table className="data-table">
          <thead>
            <tr>
              <th>Task Title</th>
              <th>Description</th>
              {showAssignee && <th>Assigned Member</th>}
              <th>Status</th>
              <th>Priority</th>
              <th>Due Date</th>
              <th style={{ textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {tasks.map((task) => (
              <tr key={task.id}>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <button
                      type="button"
                      onClick={() => {
                        const next = task.status === 'Done' ? 'To Do' : 'Done';
                        onStatusChange?.(task, next);
                      }}
                      className="icon-btn"
                      title={task.status === 'Done' ? 'Mark as To Do' : 'Mark as Done'}
                      aria-label="Toggle task completion"
                      style={{
                        width: '24px',
                        height: '24px',
                        color: task.status === 'Done' ? 'var(--success)' : 'var(--border-strong)',
                      }}
                    >
                      {task.status === 'Done' ? '✓' : '○'}
                    </button>
                    <span className={task.status === 'Done' ? 'task-title-done' : ''} style={{ fontWeight: 600 }}>
                      {task.title}
                    </span>
                  </div>
                </td>

                <td className="task-desc-cell">
                  {task.description || <span style={{ color: 'var(--border-strong)' }}>—</span>}
                </td>

                {showAssignee && (
                  <td>
                    <span style={{ fontSize: '13px', fontWeight: 500 }}>
                      {task.assigned_to_name || `User #${task.assigned_to}`}
                    </span>
                  </td>
                )}

                <td>
                  <select
                    value={task.status}
                    onChange={(e) => onStatusChange?.(task, e.target.value)}
                    className={getStatusSelectClass(task.status)}
                    aria-label={`Status for ${task.title}`}
                  >
                    {TASK_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </td>

                <td>
                  <span className={getPriorityBadgeClass(task.priority)}>{task.priority}</span>
                </td>

                <td>
                  {task.due_date ? (
                    task.is_overdue ? (
                      <span className="badge badge-overdue">
                        Overdue · {formatDate(task.due_date)}
                      </span>
                    ) : (
                      <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                        {formatDate(task.due_date)}
                      </span>
                    )
                  ) : (
                    <span style={{ color: 'var(--text-muted)' }}>—</span>
                  )}
                </td>

                <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                  {canManage ? (
                    <div style={{ display: 'inline-flex', gap: '4px' }}>
                      <button
                        type="button"
                        className="icon-btn"
                        onClick={() => onEdit?.(task)}
                        title="Edit task"
                        aria-label="Edit task"
                      >
                        ✎
                      </button>
                      <button
                        type="button"
                        className="icon-btn danger"
                        onClick={() => onDelete?.(task)}
                        title="Delete task"
                        aria-label="Delete task"
                      >
                        🗑
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      className="btn btn-ghost"
                      onClick={() => onViewDetails?.(task)}
                    >
                      Details
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
