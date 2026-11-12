import React from 'react';
import KanbanBoard from '../components/kanban/KanbanBoard';
import Loading from '../components/common/Loading';
import EmptyState from '../components/common/EmptyState';
import { Kanban as KanbanIcon } from 'lucide-react';

export default function Kanban({
  tasks,
  loading,
  onEditTask,
  onDeleteTask,
  onStatusChange,
  onOpenAddTaskWithStatus,
}) {
  return (
    <div className="space-y-4">
      {/* Kanban Info Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-white px-5 py-3.5 rounded-xl border border-slate-200">
        <div>
          <h2 className="text-sm font-bold text-slate-800">Interactive Kanban Board</h2>
          <p className="text-xs text-slate-400">
            Drag and drop task cards between columns or use the dropdown to update progress.
          </p>
        </div>
      </div>

      {loading ? (
        <Loading message="Loading board..." />
      ) : tasks.length > 0 ? (
        <KanbanBoard
          tasks={tasks}
          onEdit={onEditTask}
          onDelete={onDeleteTask}
          onStatusChange={onStatusChange}
          onAddTaskWithStatus={onOpenAddTaskWithStatus}
        />
      ) : (
        <EmptyState
          title="No tasks on the board"
          description="Create your first task to start organizing your workflow."
          actionLabel="Create Task"
          onAction={() => onOpenAddTaskWithStatus('To Do')}
          icon={KanbanIcon}
        />
      )}
    </div>
  );
}
