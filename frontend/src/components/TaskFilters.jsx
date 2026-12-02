import React from 'react';
import { TASK_STATUSES, TASK_PRIORITIES } from '../services/taskService';

export default function TaskFilters({
  filters,
  onChange,
  onReset,
  totalCount = 0,
  members = [],
  showMemberFilter = false,
  showDueDateFilter = false,
}) {
  const hasActiveFilters =
    (filters.status && filters.status !== 'All') ||
    (filters.priority && filters.priority !== 'All') ||
    filters.overdue === true ||
    filters.overdue === 'true' ||
    Boolean(filters.search) ||
    (showMemberFilter && filters.assigned_to && filters.assigned_to !== 'All') ||
    (showDueDateFilter && Boolean(filters.due_date));

  return (
    <div className="filters-bar">
      <div className="filters-group">
        <div className="filter-field">
          <label htmlFor="filter-status" className="filter-label">
            Status:
          </label>
          <select
            id="filter-status"
            className="filter-control"
            value={filters.status || 'All'}
            onChange={(e) => onChange({ status: e.target.value })}
          >
            <option value="All">All Statuses</option>
            {TASK_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-field">
          <label htmlFor="filter-priority" className="filter-label">
            Priority:
          </label>
          <select
            id="filter-priority"
            className="filter-control"
            value={filters.priority || 'All'}
            onChange={(e) => onChange({ priority: e.target.value })}
          >
            <option value="All">All Priorities</option>
            {TASK_PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>

        {showMemberFilter && (
          <div className="filter-field">
            <label htmlFor="filter-member" className="filter-label">
              Member:
            </label>
            <select
              id="filter-member"
              className="filter-control"
              value={filters.assigned_to || 'All'}
              onChange={(e) => onChange({ assigned_to: e.target.value })}
            >
              <option value="All">All Members</option>
              {members.map((m) => (
                <option key={m.id} value={String(m.id)}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>
        )}

        {showDueDateFilter && (
          <div className="filter-field">
            <label htmlFor="filter-due-date" className="filter-label">
              Due Date:
            </label>
            <input
              id="filter-due-date"
              type="date"
              className="filter-control"
              value={filters.due_date || ''}
              onChange={(e) => onChange({ due_date: e.target.value })}
            />
          </div>
        )}

        <button
          type="button"
          onClick={() => {
            const active = filters.overdue === true || filters.overdue === 'true';
            onChange({ overdue: active ? '' : true });
          }}
          className={`overdue-toggle ${
            filters.overdue === true || filters.overdue === 'true' ? 'active' : ''
          }`}
        >
          Overdue Only
        </button>

        {hasActiveFilters && (
          <button type="button" onClick={onReset} className="btn btn-secondary">
            Clear Filters
          </button>
        )}
      </div>

      <div style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 600 }}>
        Showing {totalCount} task{totalCount === 1 ? '' : 's'}
      </div>
    </div>
  );
}
