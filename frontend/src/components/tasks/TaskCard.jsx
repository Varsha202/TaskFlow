import React from 'react';
import {
  Calendar,
  AlertCircle,
  Edit2,
  Trash2,
  GripVertical,
} from 'lucide-react';
import { formatDate } from '../../utils/dateUtils';
import { getPriorityBadge, TASK_STATUSES } from '../../utils/taskUtils';

export default function TaskCard({
  task,
  onEdit,
  onDelete,
  onStatusChange,
  onDragStart,
  isDragging = false,
}) {
  const priorityBadge = getPriorityBadge(task.priority);

  return (
    <div
      draggable
      onDragStart={(e) => onDragStart && onDragStart(e, task)}
      className={`bg-white rounded-xl border border-slate-200/90 p-4 shadow-xs hover:shadow-md transition-all cursor-grab active:cursor-grabbing group select-none ${
        isDragging ? 'opacity-40 scale-98 border-indigo-300' : ''
      }`}
    >
      {/* Top Row: Priority Badge & Drag handle & Actions */}
      <div className="flex items-center justify-between gap-2 mb-2">
        <span
          className={`inline-flex items-center gap-1.5 text-[11px] font-semibold px-2 py-0.5 rounded-full border ${priorityBadge.badgeClass}`}
        >
          <span className={`w-1.5 h-1.5 rounded-full ${priorityBadge.dotClass}`} />
          {task.priority}
        </span>

        <div className="flex items-center gap-0.5 opacity-80 group-hover:opacity-100 transition-opacity">
          <button
            onClick={() => onEdit(task)}
            className="p-1 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded transition-colors"
            title="Edit task"
            aria-label="Edit task"
          >
            <Edit2 className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => onDelete(task)}
            className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded transition-colors"
            title="Delete task"
            aria-label="Delete task"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
          <div className="text-slate-300 ml-0.5 hidden sm:block">
            <GripVertical className="w-4 h-4" />
          </div>
        </div>
      </div>

      {/* Title */}
      <h4 className="text-sm font-semibold text-slate-800 leading-snug mb-1.5 line-clamp-2">
        {task.title}
      </h4>

      {/* Description */}
      {task.description && (
        <p className="text-xs text-slate-500 mb-3 line-clamp-2 leading-relaxed">
          {task.description}
        </p>
      )}

      {/* Footer: Due date + Status selector dropdown fallback */}
      <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2 text-xs">
        {task.due_date ? (
          task.is_overdue ? (
            <span className="inline-flex items-center gap-1 font-semibold text-rose-600 bg-rose-50 px-2 py-0.5 rounded border border-rose-200">
              <AlertCircle className="w-3 h-3" />
              {formatDate(task.due_date)}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-slate-500">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              {formatDate(task.due_date)}
            </span>
          )
        ) : (
          <span className="text-slate-400">No due date</span>
        )}

        {/* Fallback Status selector */}
        <select
          value={task.status}
          onChange={(e) => onStatusChange?.(task, e.target.value)}
          onClick={(e) => e.stopPropagation()}
          className="text-[11px] font-medium text-slate-600 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded px-1.5 py-0.5 outline-none cursor-pointer"
          title="Change status"
        >
          {TASK_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
