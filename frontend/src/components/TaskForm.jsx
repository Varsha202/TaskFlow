import React, { useState, useEffect } from 'react';
import { TASK_STATUSES, TASK_PRIORITIES } from '../services/taskService';

export default function TaskForm({
  initialData = null,
  members = [],
  onSubmit,
  onCancel,
  isSubmitting = false,
}) {
  const isEditing = Boolean(initialData && initialData.id);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState('To Do');
  const [priority, setPriority] = useState('Medium');
  const [dueDate, setDueDate] = useState('');
  const [assignedTo, setAssignedTo] = useState('');
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (initialData) {
      setTitle(initialData.title || '');
      setDescription(initialData.description || '');
      setStatus(initialData.status || 'To Do');
      setPriority(initialData.priority || 'Medium');
      setDueDate(initialData.due_date ? String(initialData.due_date).slice(0, 10) : '');
      setAssignedTo(
        initialData.assigned_to
          ? String(initialData.assigned_to)
          : members[0]?.id
          ? String(members[0].id)
          : ''
      );
    } else {
      setTitle('');
      setDescription('');
      setStatus('To Do');
      setPriority('Medium');
      setDueDate('');
      setAssignedTo(members[0]?.id ? String(members[0].id) : '');
    }
    setErrors({});
  }, [initialData, members]);

  const validate = () => {
    const errs = {};
    if (!title.trim()) {
      errs.title = 'Task title is required and cannot be empty.';
    }
    if (!TASK_STATUSES.includes(status)) {
      errs.status = 'Status must be To Do, In Progress, or Done.';
    }
    if (!TASK_PRIORITIES.includes(priority)) {
      errs.priority = 'Priority must be Low, Medium, or High.';
    }
    if (!assignedTo) {
      errs.assigned_to = 'Please select a team member to assign this task to.';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    onSubmit({
      title: title.trim(),
      description: description.trim() || null,
      status,
      priority,
      due_date: dueDate || null,
      assigned_to: Number(assignedTo),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="form-stack">
      <div>
        <label htmlFor="task-title" className="form-label">
          Task Title *
        </label>
        <input
          id="task-title"
          type="text"
          className={`form-input ${errors.title ? 'error' : ''}`}
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            if (errors.title) setErrors((prev) => ({ ...prev, title: null }));
          }}
          placeholder="e.g., Implement role dashboard charts"
          disabled={isSubmitting}
          autoFocus
        />
        {errors.title && <p className="field-error">{errors.title}</p>}
      </div>

      <div>
        <label htmlFor="task-desc" className="form-label">
          Description
        </label>
        <textarea
          id="task-desc"
          rows={3}
          className="form-textarea"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Optional details or acceptance criteria..."
          disabled={isSubmitting}
        />
      </div>

      <div>
        <label htmlFor="task-assignee" className="form-label">
          Assign To Member *
        </label>
        <select
          id="task-assignee"
          className={`form-select ${errors.assigned_to ? 'error' : ''}`}
          value={assignedTo}
          onChange={(e) => {
            setAssignedTo(e.target.value);
            if (errors.assigned_to) setErrors((prev) => ({ ...prev, assigned_to: null }));
          }}
          disabled={isSubmitting}
        >
          <option value="">Select team member...</option>
          {members.map((m) => (
            <option key={m.id} value={String(m.id)}>
              {m.name} ({m.email})
            </option>
          ))}
        </select>
        {errors.assigned_to && <p className="field-error">{errors.assigned_to}</p>}
      </div>

      <div className="form-grid-2">
        <div>
          <label htmlFor="task-status" className="form-label">
            Status
          </label>
          <select
            id="task-status"
            className="form-select"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            disabled={isSubmitting}
          >
            {TASK_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="task-priority" className="form-label">
            Priority
          </label>
          <select
            id="task-priority"
            className="form-select"
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            disabled={isSubmitting}
          >
            {TASK_PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="task-due-date" className="form-label">
          Due Date
        </label>
        <input
          id="task-due-date"
          type="date"
          className="form-input"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
          disabled={isSubmitting}
        />
      </div>

      <div className="form-actions">
        <button type="button" className="btn btn-secondary" onClick={onCancel} disabled={isSubmitting}>
          Cancel
        </button>
        <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
          {isSubmitting ? 'Saving...' : isEditing ? 'Save Changes' : 'Create Task'}
        </button>
      </div>
    </form>
  );
}
