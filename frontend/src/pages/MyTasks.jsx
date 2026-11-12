import React, { useState } from 'react';
import TaskTable from '../components/tasks/TaskTable';
import EmptyState from '../components/common/EmptyState';
import Loading from '../components/common/Loading';
import { CheckSquare, Plus } from 'lucide-react';

export default function MyTasks({
  tasks,
  loading,
  onEditTask,
  onDeleteTask,
  onStatusChange,
  onOpenAddTask,
}) {
  const [tab, setTab] = useState('all'); // 'all', 'pending', 'completed'

  const filteredTasks = tasks.filter((task) => {
    if (tab === 'pending') return task.status !== 'Done';
    if (tab === 'completed') return task.status === 'Done';
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Header view with quick tabs */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-4 rounded-xl border border-slate-200">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <CheckSquare className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-800">My Task Queue</h2>
            <p className="text-xs text-slate-400">Focus on what needs to be done next</p>
          </div>
        </div>

        {/* Tab buttons */}
        <div className="flex items-center bg-slate-100 p-1 rounded-lg text-xs font-semibold">
          <button
            onClick={() => setTab('all')}
            className={`px-3 py-1.5 rounded-md transition-all ${
              tab === 'all'
                ? 'bg-white text-indigo-600 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            All ({tasks.length})
          </button>
          <button
            onClick={() => setTab('pending')}
            className={`px-3 py-1.5 rounded-md transition-all ${
              tab === 'pending'
                ? 'bg-white text-indigo-600 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Pending ({tasks.filter((t) => t.status !== 'Done').length})
          </button>
          <button
            onClick={() => setTab('completed')}
            className={`px-3 py-1.5 rounded-md transition-all ${
              tab === 'completed'
                ? 'bg-white text-indigo-600 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Completed ({tasks.filter((t) => t.status === 'Done').length})
          </button>
        </div>
      </div>

      {loading ? (
        <Loading message="Loading my tasks..." />
      ) : filteredTasks.length > 0 ? (
        <TaskTable
          tasks={filteredTasks}
          onEdit={onEditTask}
          onDelete={onDeleteTask}
          onStatusChange={onStatusChange}
        />
      ) : (
        <EmptyState
          title={
            tab === 'completed'
              ? 'No completed tasks yet'
              : tab === 'pending'
              ? 'No pending tasks! All caught up.'
              : 'No tasks found'
          }
          description="Create a task to build momentum."
          actionLabel="Add Task"
          onAction={onOpenAddTask}
          icon={CheckSquare}
        />
      )}
    </div>
  );
}
