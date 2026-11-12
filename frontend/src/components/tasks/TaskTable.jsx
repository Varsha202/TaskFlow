import React from 'react';
import {
  Edit2,
  Trash2,
  AlertCircle,
  Calendar,
  CheckCircle,
  Clock,
  Circle,
} from 'lucide-react';
import { formatDate } from '../../utils/dateUtils';
import { getStatusBadge, getPriorityBadge } from '../../utils/taskUtils';

export default function TaskTable({
  tasks,
  onEdit,
  onDelete,
  onStatusChange,
}) {
  return (
    <div className="overflow-hidden bg-white rounded-xl border border-slate-200 shadow-xs">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/75 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              <th className="py-3.5 px-4 sm:px-6">Task Title</th>
              <th className="py-3.5 px-4 hidden md:table-cell">Description</th>
              <th className="py-3.5 px-4">Status</th>
              <th className="py-3.5 px-4">Priority</th>
              <th className="py-3.5 px-4">Due Date</th>
              <th className="py-3.5 px-4 hidden lg:table-cell">Created</th>
              <th className="py-3.5 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {tasks.map((task) => {
              const statusBadge = getStatusBadge(task.status);
              const priorityBadge = getPriorityBadge(task.priority);

              return (
                <tr
                  key={task.id}
                  className="hover:bg-slate-50/80 transition-colors group"
                >
                  {/* Title & Quick Status Check */}
                  <td className="py-3.5 px-4 sm:px-6">
                    <div className="flex items-start gap-2.5">
                      <button
                        onClick={() => {
                          const nextStatus =
                            task.status === 'Done' ? 'To Do' : 'Done';
                          onStatusChange?.(task, nextStatus);
                        }}
                        className={`mt-0.5 p-0.5 rounded transition-colors ${
                          task.status === 'Done'
                            ? 'text-emerald-600 hover:text-emerald-700'
                            : 'text-slate-300 hover:text-slate-500'
                        }`}
                        title={task.status === 'Done' ? 'Mark as To Do' : 'Mark as Done'}
                        aria-label="Toggle task completion"
                      >
                        {task.status === 'Done' ? (
                          <CheckCircle className="w-4 h-4" />
                        ) : (
                          <Circle className="w-4 h-4" />
                        )}
                      </button>
                      <div>
                        <span
                          className={`font-semibold ${
                            task.status === 'Done'
                              ? 'line-through text-slate-400'
                              : 'text-slate-800'
                          }`}
                        >
                          {task.title}
                        </span>
                        {/* Mobile visible description */}
                        {task.description && (
                          <p className="md:hidden text-xs text-slate-500 mt-0.5 line-clamp-1">
                            {task.description}
                          </p>
                        )}
                      </div>
                    </div>
                  </td>

                  {/* Description */}
                  <td className="py-3.5 px-4 hidden md:table-cell max-w-xs">
                    <p className="text-xs text-slate-500 line-clamp-2">
                      {task.description || <span className="text-slate-300">—</span>}
                    </p>
                  </td>

                  {/* Status Dropdown/Badge */}
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <select
                      value={task.status}
                      onChange={(e) => onStatusChange?.(task, e.target.value)}
                      className={`text-xs font-semibold px-2.5 py-1 rounded-full border cursor-pointer outline-none transition-all ${statusBadge.badgeClass}`}
                    >
                      <option value="To Do">To Do</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Done">Done</option>
                    </select>
                  </td>

                  {/* Priority Badge */}
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-0.5 rounded-full border ${priorityBadge.badgeClass}`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${priorityBadge.dotClass}`} />
                      {task.priority}
                    </span>
                  </td>

                  {/* Due Date & Overdue Badge */}
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    {task.due_date ? (
                      <div className="flex items-center gap-1.5">
                        {task.is_overdue ? (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded-md">
                            <AlertCircle className="w-3.5 h-3.5 text-rose-600" />
                            {formatDate(task.due_date)}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs text-slate-600">
                            <Calendar className="w-3.5 h-3.5 text-slate-400" />
                            {formatDate(task.due_date)}
                          </span>
                        )}
                      </div>
                    ) : (
                      <span className="text-xs text-slate-400">—</span>
                    )}
                  </td>

                  {/* Created Date */}
                  <td className="py-3.5 px-4 whitespace-nowrap hidden lg:table-cell text-xs text-slate-500">
                    {formatDate(task.created_at)}
                  </td>

                  {/* Actions */}
                  <td className="py-3.5 px-4 whitespace-nowrap text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => onEdit(task)}
                        className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                        title="Edit task"
                        aria-label="Edit task"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => onDelete(task)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                        title="Delete task"
                        aria-label="Delete task"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
