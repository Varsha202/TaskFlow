import React, { useEffect, useState } from 'react';
import TaskForm from './TaskForm';
import { formatDate } from '../services/taskService';

export default function TaskModal({
  isOpen,
  onClose,
  initialData = null,
  members = [],
  onSubmit,
  isSubmitting = false,
}) {
  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape' && isOpen && !isSubmitting) onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, isSubmitting, onClose]);

  if (!isOpen) return null;

  const isEditing = Boolean(initialData && initialData.id);

  return (
    <div className="modal-overlay" onClick={!isSubmitting ? onClose : undefined}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3 className="modal-title">{isEditing ? 'Edit Task' : 'Create & Assign Task'}</h3>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close modal"
          >
            ✕
          </button>
        </div>
        <div className="modal-body">
          <TaskForm
            initialData={initialData}
            members={members}
            onSubmit={onSubmit}
            onCancel={onClose}
            isSubmitting={isSubmitting}
          />
        </div>
      </div>
    </div>
  );
}

export function DeleteModal({
  isOpen,
  taskTitle = '',
  onConfirm,
  onCancel,
  isDeleting = false,
}) {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={!isDeleting ? onCancel : undefined}>
      <div className="modal-card narrow" onClick={(e) => e.stopPropagation()}>
        <h3 className="modal-title" style={{ marginBottom: '8px' }}>
          Delete Task
        </h3>
        <p style={{ margin: '0 0 20px', fontSize: '14px', color: 'var(--text-secondary)' }}>
          Are you sure you want to delete <strong>"{taskTitle}"</strong>? This action cannot be undone.
        </p>
        <div className="form-actions">
          <button type="button" className="btn btn-secondary" onClick={onCancel} disabled={isDeleting}>
            Cancel
          </button>
          <button type="button" className="btn btn-danger" onClick={onConfirm} disabled={isDeleting}>
            {isDeleting ? 'Deleting...' : 'Delete Task'}
          </button>
        </div>
      </div>
    </div>
  );
}

export function AddMemberModal({ isOpen, onClose, onSubmit, isSubmitting = false }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setName('');
      setEmail('');
      setPassword('');
      setError('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return setError('Member name is required.');
    if (!email.trim() || !email.includes('@')) return setError('Valid email is required.');
    if (!password || password.length < 6) return setError('Password must be at least 6 characters.');
    setError('');
    await onSubmit({ name: name.trim(), email: email.trim(), password });
  };

  return (
    <div className="modal-overlay" onClick={!isSubmitting ? onClose : undefined}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3 className="modal-title">Add Team Member</h3>
          <button type="button" className="icon-btn" onClick={onClose} disabled={isSubmitting}>
            ✕
          </button>
        </div>
        <div className="modal-body">
          {error && <div className="alert-banner error">{error}</div>}
          <form onSubmit={handleSubmit} className="form-stack">
            <div>
              <label htmlFor="member-name" className="form-label">Full Name *</label>
              <input
                id="member-name"
                type="text"
                className="form-input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Priya Nair"
                disabled={isSubmitting}
                autoFocus
              />
            </div>

            <div>
              <label htmlFor="member-email" className="form-label">Email Address *</label>
              <input
                id="member-email"
                type="email"
                className="form-input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="priya@taskflow.local"
                disabled={isSubmitting}
              />
            </div>

            <div>
              <label htmlFor="member-password" className="form-label">Temporary Password *</label>
              <input
                id="member-password"
                type="password"
                className="form-input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                disabled={isSubmitting}
              />
            </div>

            <div className="form-actions">
              <button type="button" className="btn btn-secondary" onClick={onClose} disabled={isSubmitting}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
                {isSubmitting ? 'Adding...' : 'Add Team Member'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export function TaskDetailModal({ task, onClose }) {
  if (!task) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3 className="modal-title">Task Details</h3>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close details">
            ✕
          </button>
        </div>
        <div className="modal-body form-stack">
          <div>
            <span className="form-label">Title</span>
            <p style={{ margin: 0, fontWeight: 700, fontSize: '15px' }}>{task.title}</p>
          </div>
          <div>
            <span className="form-label">Description</span>
            <p style={{ margin: 0, fontSize: '14px', color: 'var(--text-secondary)' }}>
              {task.description || 'No description provided.'}
            </p>
          </div>
          <div className="form-grid-2">
            <div>
              <span className="form-label">Status</span>
              <p style={{ margin: 0, fontSize: '14px', fontWeight: 600 }}>{task.status}</p>
            </div>
            <div>
              <span className="form-label">Priority</span>
              <p style={{ margin: 0, fontSize: '14px', fontWeight: 600 }}>{task.priority}</p>
            </div>
          </div>
          <div className="form-grid-2">
            <div>
              <span className="form-label">Due Date</span>
              <p style={{ margin: 0, fontSize: '14px' }}>
                {task.due_date ? formatDate(task.due_date) : 'No due date'}
                {task.is_overdue && (
                  <span className="badge badge-overdue" style={{ marginLeft: '8px' }}>
                    Overdue
                  </span>
                )}
              </p>
            </div>
            <div>
              <span className="form-label">Assigned By</span>
              <p style={{ margin: 0, fontSize: '14px' }}>{task.created_by_name || 'Team Lead'}</p>
            </div>
          </div>
          <div className="form-actions">
            <button type="button" className="btn btn-primary" onClick={onClose}>
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
