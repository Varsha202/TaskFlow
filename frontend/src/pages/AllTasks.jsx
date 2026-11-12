import React from 'react';
import TaskFilters from '../components/tasks/TaskFilters';
import TaskTable from '../components/tasks/TaskTable';
import EmptyState from '../components/common/EmptyState';
import Loading from '../components/common/Loading';
import { ListFilter } from 'lucide-react';

export default function AllTasks({
  tasks,
  loading,
  filters,
  onUpdateFilters,
  onResetFilters,
  onEditTask,
  onDeleteTask,
  onStatusChange,
  onOpenAddTask,
}) {
  const isFiltered =
    filters.status !== 'All' ||
    filters.priority !== 'All' ||
    filters.overdue === true ||
    filters.overdue === 'true' ||
    Boolean(filters.search);

  return (
    <div>
      {/* Filters bar */}
      <TaskFilters
        filters={filters}
        onChange={onUpdateFilters}
        onReset={onResetFilters}
        totalCount={tasks.length}
      />

      {/* Main Content Area */}
      {loading ? (
        <Loading message="Loading tasks..." />
      ) : tasks.length > 0 ? (
        <TaskTable
          tasks={tasks}
          onEdit={onEditTask}
          onDelete={onDeleteTask}
          onStatusChange={onStatusChange}
        />
      ) : (
        <EmptyState
          title={isFiltered ? 'No tasks match your filters' : 'No tasks created yet'}
          description={
            isFiltered
              ? 'Try resetting your search query or filters to view all tasks.'
              : 'Stay organized and focused by creating your first task.'
          }
          actionLabel={isFiltered ? 'Reset Filters' : 'Create Task'}
          onAction={isFiltered ? onResetFilters : onOpenAddTask}
          icon={isFiltered ? ListFilter : undefined}
        />
      )}
    </div>
  );
}
