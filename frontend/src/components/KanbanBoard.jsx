import React, { useState } from 'react';
import { formatDate, TASK_STATUSES } from '../services/taskService';

function getPriorityClass(priority) {
  if (priority === 'High') return 'badge badge-high';
  if (priority === 'Low') return 'badge badge-low';
  return 'badge badge-medium';
}

function getDotColor(status) {
  if (status === 'In Progress') return '#2563eb';
  if (status === 'Done') return '#059669';
  return '#64748b';
}

export default function KanbanBoard({
  tasks = [],
  onEdit,
  onDelete,
  onStatusChange,
  onAddTaskWithStatus,
  canManage = false,
  showAssignee = false,
}) {
  const [dragOverStatus, setDragOverStatus] = useState(null);

  const handleDragStart = (e, task) => {
    e.dataTransfer.setData('application/json', JSON.stringify(task));
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDrop = (e, targetStatus) => {
    e.preventDefault();
    setDragOverStatus(null);
    try {
      const raw = e.dataTransfer.getData('application/json');
      if (!raw) return;
      const task = JSON.parse(raw);
      if (task.status !== targetStatus) {
        onStatusChange?.(task, targetStatus);
      }
    } catch {
      // Ignore invalid drag payload
    }
  };

  return (
    <div className="kanban-grid">
      {TASK_STATUSES.map((status) => {
        const columnTasks = tasks.filter((t) => t.status === status);
        return (
          <div
            key={status}
            className={`kanban-col ${dragOverStatus === status ? 'drag-over' : ''}`}
            onDragOver={(e) => {
              e.preventDefault();
              setDragOverStatus(status);
            }}
            onDragLeave={() => setDragOverStatus(null)}
            onDrop={(e) => handleDrop(e, status)}
          >
            <div className="kanban-col-head">
              <div className="kanban-col-title">
                <span
                  className="legend-dot"
                  style={{ backgroundColor: getDotColor(status) }}
                />
                <span>{status}</span>
                <span className="kanban-count">{columnTasks.length}</span>
              </div>

              {canManage && onAddTaskWithStatus && (
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => onAddTaskWithStatus(status)}
                  title={`Add task to ${status}`}
                  aria-label={`Add task to ${status}`}
                >
                  +
                </button>
              )}
            </div>

            {columnTasks.map((task) => (
              <div
                key={task.id}
                draggable
                onDragStart={(e) => handleDragStart(e, task)}
                className="kanban-card"
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className={getPriorityClass(task.priority)}>{task.priority}</span>

                  {canManage && (
                    <div style={{ display: 'flex', gap: '2px' }}>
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
                  )}
                </div>

                <h4 className="kanban-card-title">{task.title}</h4>
                {task.description && <p className="kanban-card-desc">{task.description}</p>}

                {showAssignee && task.assigned_to_name && (
                  <div className="kanban-card-meta">
                    Assignee: <strong>{task.assigned_to_name}</strong>
                  </div>
                )}

                <div className="kanban-card-footer">
                  {task.due_date ? (
                    task.is_overdue ? (
                      <span className="badge badge-overdue">Overdue · {formatDate(task.due_date)}</span>
                    ) : (
                      <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                        Due {formatDate(task.due_date)}
                      </span>
                    )
                  ) : (
                    <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>No due date</span>
                  )}

                  <select
                    value={task.status}
                    onChange={(e) => onStatusChange?.(task, e.target.value)}
                    className="filter-control"
                    style={{ fontSize: '12px', padding: '4px 8px' }}
                    aria-label={`Move ${task.title}`}
                  >
                    {TASK_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            ))}

            {columnTasks.length === 0 && (
              <div className="kanban-empty">No tasks in {status}</div>
            )}
          </div>
        );
      })}
    </div>
  );
}
