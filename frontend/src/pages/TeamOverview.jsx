import React, { useEffect, useState, useCallback } from 'react';
import taskService from '../services/taskService';

export default function TeamOverview({ refreshKey = 0, onViewMember, onOpenAddMember }) {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchOverview = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const data = await taskService.getTeamOverview();
      setMembers(data);
    } catch (err) {
      setError(err.message || 'Failed to load team overview.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOverview();
  }, [fetchOverview, refreshKey]);

  if (loading && members.length === 0) {
    return <div className="loading-box">Loading team overview...</div>;
  }

  if (error) {
    return (
      <div className="card">
        <div className="alert-banner error">{error}</div>
        <button type="button" className="btn btn-primary" onClick={fetchOverview}>
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="stack-md">
      <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
        <div>
          <h2 className="section-title">Team Members Workload</h2>
          <p className="section-subtitle">
            Monitor assigned tasks, completion progress, and overdue items for each member.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={onOpenAddMember}>
          + Add Member
        </button>
      </div>

      {members.length > 0 ? (
        <div className="table-card">
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Member Name</th>
                  <th>Email</th>
                  <th>Total Assigned Tasks</th>
                  <th>To Do</th>
                  <th>In Progress</th>
                  <th>Completed</th>
                  <th>Overdue</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {members.map((member) => (
                  <tr key={member.id}>
                    <td style={{ fontWeight: 700 }}>{member.name}</td>
                    <td style={{ color: 'var(--text-secondary)' }}>{member.email}</td>
                    <td><strong>{member.total_assigned}</strong></td>
                    <td>
                      <span className="badge badge-todo">{member.todo_count}</span>
                    </td>
                    <td>
                      <span className="badge badge-inprogress">{member.in_progress_count}</span>
                    </td>
                    <td>
                      <span className="badge badge-done">{member.completed_count}</span>
                    </td>
                    <td>
                      {member.overdue_count > 0 ? (
                        <span className="badge badge-overdue">{member.overdue_count} Overdue</span>
                      ) : (
                        <span style={{ color: 'var(--text-muted)', fontSize: '13px' }}>0</span>
                      )}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={() => onViewMember(member.id)}
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="empty-state">
          <h3>No team members added yet</h3>
          <p>Add your first team member to start assigning tasks.</p>
          <button type="button" className="btn btn-primary" onClick={onOpenAddMember}>
            + Add Team Member
          </button>
        </div>
      )}
    </div>
  );
}
