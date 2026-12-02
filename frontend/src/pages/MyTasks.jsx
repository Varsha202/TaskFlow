import React, { useState } from 'react';
import TaskFilters from '../components/TaskFilters';
import TaskTable from '../components/TaskTable';
import { TaskDetailModal } from '../components/TaskModal';

export default function MyTasks({
  tasks = [],
  loading = false,
  filters,
  onUpdateFilters,
  onResetFilters,
  members = [],
  isTeamLead = false,
  onEditTask,
  onDeleteTask,
  onStatusChange,
  onOpenAddTask,
}) {
  const [quickTab, setQuickTab] = useState('all');
  const [selectedTask, setSelectedTask] = useState(null);

  const visibleTasks = tasks.filter((t) => {
    if (quickTab === 'pending') return t.status !== 'Done';
    if (quickTab === 'completed') return t.status === 'Done';
    return true;
  });

  const hasActiveFilters =
    filters.status !== 'All' ||
    filters.priority !== 'All' ||
    filters.overdue === true ||
    filters.overdue === 'true' ||
    Boolean(filters.search) ||
    (isTeamLead && filters.assigned_to && filters.assigned_to !== 'All');

  return (
    <div className="stack-md">
      <div
        className="card"
        style={{
          padding: '14px 18px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          flexWrap: 'wrap',
        }}
      >
        <div>
          <h2 className="section-title">{isTeamLead ? 'All Team Tasks' : 'My Assigned Tasks'}</h2>
          <p className="section-subtitle">
            {isTeamLead
              ? 'View, filter, assign, edit, and manage tasks across every team member.'
              : 'Track your assigned deliverables and update your task progress.'}
          </p>
        </div>

        <div className="tab-group">
          <button
            type="button"
            className={`tab-btn ${quickTab === 'all' ? 'active' : ''}`}
            onClick={() => setQuickTab('all')}
          >
            All ({tasks.length})
          </button>
          <button
            type="button"
            className={`tab-btn ${quickTab === 'pending' ? 'active' : ''}`}
            onClick={() => setQuickTab('pending')}
          >
            Pending ({tasks.filter((t) => t.status !== 'Done').length})
          </button>
          <button
            type="button"
            className={`tab-btn ${quickTab === 'completed' ? 'active' : ''}`}
            onClick={() => setQuickTab('completed')}
          >
            Completed ({tasks.filter((t) => t.status === 'Done').length})
          </button>
        </div>
      </div>

      <TaskFilters
        filters={filters}
        onChange={onUpdateFilters}
        onReset={() => {
          setQuickTab('all');
          onResetFilters();
        }}
        totalCount={visibleTasks.length}
        members={members}
        showMemberFilter={isTeamLead}
      />

      {loading ? (
        <div className="loading-box">Loading tasks...</div>
      ) : visibleTasks.length > 0 ? (
        <TaskTable
          tasks={visibleTasks}
          onEdit={onEditTask}
          onDelete={onDeleteTask}
          onStatusChange={onStatusChange}
          onViewDetails={(task) => setSelectedTask(task)}
          canManage={isTeamLead}
          showAssignee={isTeamLead}
        />
      ) : (
        <div className="empty-state">
          <h3>{hasActiveFilters ? 'No tasks match your filters' : 'No tasks found'}</h3>
          <p>
            {hasActiveFilters
              ? 'Try clearing your search or filter selections.'
              : isTeamLead
              ? 'Create and assign your first task to a team member.'
              : 'No tasks are currently assigned to you.'}
          </p>
          {hasActiveFilters ? (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                setQuickTab('all');
                onResetFilters();
              }}
            >
              Clear Filters
            </button>
          ) : (
            isTeamLead && (
              <button type="button" className="btn btn-primary" onClick={onOpenAddTask}>
                + Assign Task
              </button>
            )
          )}
        </div>
      )}

      <TaskDetailModal task={selectedTask} onClose={() => setSelectedTask(null)} />
    </div>
  );
}
