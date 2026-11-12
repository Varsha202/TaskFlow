import React from 'react';
import KanbanColumn from './KanbanColumn';
import { TASK_STATUSES } from '../../utils/taskUtils';

export default function KanbanBoard({
  tasks,
  onEdit,
  onDelete,
  onStatusChange,
  onAddTaskWithStatus,
}) {
  const columns = TASK_STATUSES.map((status) => ({
    status,
    tasks: tasks.filter((task) => task.status === status),
  }));

  const handleDropTask = (task, newStatus) => {
    onStatusChange(task, newStatus);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
      {columns.map((col) => (
        <KanbanColumn
          key={col.status}
          status={col.status}
          tasks={col.tasks}
          onEdit={onEdit}
          onDelete={onDelete}
          onStatusChange={onStatusChange}
          onDropTask={handleDropTask}
          onAddTaskToColumn={onAddTaskWithStatus}
        />
      ))}
    </div>
  );
}
