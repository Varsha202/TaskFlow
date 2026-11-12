import React from 'react';
import { Clock, Calendar, AlertCircle, ArrowRight } from 'lucide-react';
import { formatDate } from '../../utils/dateUtils';
import { getStatusBadge, getPriorityBadge } from '../../utils/taskUtils';

export default function RecentTasks({
  recentTasks = [],
  upcomingTasks = [],
  onViewAll,
  onTaskClick,
}) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Recently Created Tasks */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-indigo-600" />
              <h3 className="text-sm font-bold text-slate-800">Recently Created Tasks</h3>
            </div>
            {recentTasks.length > 0 && (
              <button
                onClick={onViewAll}
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 flex items-center gap-1"
              >
                View all <ArrowRight className="w-3 h-3" />
              </button>
            )}
          </div>

          {recentTasks.length > 0 ? (
            <div className="divide-y divide-slate-100">
              {recentTasks.map((task) => {
                const statusBadge = getStatusBadge(task.status);
                const priorityBadge = getPriorityBadge(task.priority);
                return (
                  <div
                    key={task.id}
                    onClick={() => onTaskClick?.(task)}
                    className="py-3 flex items-center justify-between gap-3 hover:bg-slate-50/80 px-2 -mx-2 rounded-lg cursor-pointer transition-colors"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-slate-800 truncate">
                        {task.title}
                      </p>
                      <p className="text-xs text-slate-400 mt-0.5">
                        Created {formatDate(task.created_at)}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${priorityBadge.badgeClass}`}>
                        {task.priority}
                      </span>
                      <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${statusBadge.badgeClass}`}>
                        {task.status}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="py-12 text-center text-xs text-slate-400">
              No recent tasks found
            </div>
          )}
        </div>
      </div>

      {/* Upcoming Due Dates */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-indigo-600" />
              <h3 className="text-sm font-bold text-slate-800">Upcoming Due Dates</h3>
            </div>
            {upcomingTasks.length > 0 && (
              <button
                onClick={onViewAll}
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 flex items-center gap-1"
              >
                View all <ArrowRight className="w-3 h-3" />
              </button>
            )}
          </div>

          {upcomingTasks.length > 0 ? (
            <div className="divide-y divide-slate-100">
              {upcomingTasks.map((task) => {
                const priorityBadge = getPriorityBadge(task.priority);
                return (
                  <div
                    key={task.id}
                    onClick={() => onTaskClick?.(task)}
                    className="py-3 flex items-center justify-between gap-3 hover:bg-slate-50/80 px-2 -mx-2 rounded-lg cursor-pointer transition-colors"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-slate-800 truncate">
                        {task.title}
                      </p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-xs text-indigo-600 font-medium">
                          Due {formatDate(task.due_date)}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${priorityBadge.badgeClass}`}>
                        {task.priority}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="py-12 text-center text-xs text-slate-400">
              No upcoming pending tasks scheduled
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
