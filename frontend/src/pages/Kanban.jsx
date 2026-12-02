import React from 'react';
import KanbanBoard from '../components/KanbanBoard';

export default function Kanban({
  tasks = [],
  loading = false,
  isTeamLead = false,
  members = [],
  selectedMember = 'All',
  onMemberFilterChange,
  onEditTask,
  onDeleteTask,
  onStatusChange,
  onOpenAddTaskWithStatus,
}) {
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
          <h2 className="section-title">
            {isTeamLead ? 'Team Kanban Board' : 'My Kanban Board'}
          </h2>
          <p className="section-subtitle">
            Drag and drop cards between columns or use the status dropdown to update progress.
          </p>
        </div>

        {isTeamLead && (
          <div className="filter-field">
            <label htmlFor="kanban-member-filter" className="filter-label">
              Filter by Member:
            </label>
            <select
              id="kanban-member-filter"
              className="filter-control"
              value={selectedMember}
              onChange={(e) => onMemberFilterChange?.(e.target.value)}
            >
              <option value="All">All Team Members</option>
              {members.map((m) => (
                <option key={m.id} value={String(m.id)}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {loading ? (
        <div className="loading-box">Loading Kanban board...</div>
      ) : tasks.length > 0 ? (
        <KanbanBoard
          tasks={tasks}
          onEdit={onEditTask}
          onDelete={onDeleteTask}
          onStatusChange={onStatusChange}
          onAddTaskWithStatus={isTeamLead ? onOpenAddTaskWithStatus : undefined}
          canManage={isTeamLead}
          showAssignee={isTeamLead}
        />
      ) : (
        <div className="empty-state">
          <h3>No tasks on the board</h3>
          <p>
            {isTeamLead
              ? 'Assign a task to see it appear on the team board.'
              : 'Tasks assigned to you will appear here.'}
          </p>
          {isTeamLead && (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => onOpenAddTaskWithStatus?.('To Do')}
            >
              + Assign Task
            </button>
          )}
        </div>
      )}
    </div>
  );
}
