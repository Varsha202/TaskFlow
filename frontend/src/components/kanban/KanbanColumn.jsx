import React, { useState } from 'react';
import TaskCard from '../tasks/TaskCard';
import { STATUS_CONFIG } from '../../utils/taskUtils';
import { Plus } from 'lucide-react';

export default function KanbanColumn({
  status,
  tasks = [],
  onEdit,
  onDelete,
  onStatusChange,
  onDropTask,
  onAddTaskToColumn,
}) {
  const [isDragOver, setIsDragOver] = useState(false);
  const statusCfg = STATUS_CONFIG[status] || STATUS_CONFIG['To Do'];

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    try {
      const taskDataStr = e.dataTransfer.getData('application/json');
      if (taskDataStr) {
        const task = JSON.parse(taskDataStr);
        if (task.status !== status) {
          onDropTask(task, status);
        }
      }
    } catch (err) {
      console.error('Failed to parse dragged task', err);
    }
  };

  const handleDragStart = (e, task) => {
    e.dataTransfer.setData('application/json', JSON.stringify(task));
    e.dataTransfer.effectAllowed = 'move';
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`flex flex-col bg-slate-100/70 rounded-2xl p-4 border transition-all min-h-[500px] ${
        isDragOver
          ? 'border-indigo-400 bg-indigo-50/50 shadow-inner'
          : 'border-slate-200/80'
      }`}
    >
      {/* Column Header */}
      <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-200/60">
        <div className="flex items-center gap-2">
          <span className={`w-2.5 h-2.5 rounded-full ${statusCfg.dotClass}`} />
          <h3 className="font-bold text-sm text-slate-800">{status}</h3>
          <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-200/80 text-slate-600">
            {tasks.length}
          </span>
        </div>
        <button
          onClick={() => onAddTaskToColumn(status)}
          className="p-1 rounded-md text-slate-400 hover:text-indigo-600 hover:bg-white transition-colors"
          title={`Add task to ${status}`}
          aria-label={`Add task to ${status}`}
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>

      {/* Task Cards Container */}
      <div className="flex-1 space-y-3 overflow-y-auto pr-1">
        {tasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            onEdit={onEdit}
            onDelete={onDelete}
            onStatusChange={onStatusChange}
            onDragStart={handleDragStart}
          />
        ))}

        {tasks.length === 0 && (
          <div className="flex flex-col items-center justify-center py-12 px-4 border border-dashed border-slate-300 rounded-xl text-center">
            <p className="text-xs text-slate-400">No tasks in {status}</p>
          </div>
        )}
      </div>
    </div>
  );
}
