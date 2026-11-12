import React from 'react';
import { Filter, X, AlertCircle } from 'lucide-react';
import { TASK_STATUSES, TASK_PRIORITIES } from '../../utils/taskUtils';

export default function TaskFilters({
  filters,
  onChange,
  onReset,
  totalCount = 0,
}) {
  const hasActiveFilters =
    filters.status !== 'All' ||
    filters.priority !== 'All' ||
    filters.overdue === true ||
    filters.overdue === 'true' ||
    Boolean(filters.search);

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-4 mb-6 shadow-xs flex flex-wrap items-center justify-between gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 uppercase tracking-wider pr-1">
          <Filter className="w-3.5 h-3.5 text-slate-400" />
          <span>Filters:</span>
        </div>

        {/* Status Filter */}
        <div className="flex items-center gap-1.5">
          <label htmlFor="filter-status" className="text-xs text-slate-500">Status:</label>
          <select
            id="filter-status"
            value={filters.status || 'All'}
            onChange={(e) => onChange({ status: e.target.value })}
            className="text-xs font-medium bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 outline-none focus:border-indigo-500 transition-colors"
          >
            <option value="All">All Statuses</option>
            {TASK_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        {/* Priority Filter */}
        <div className="flex items-center gap-1.5">
          <label htmlFor="filter-priority" className="text-xs text-slate-500">Priority:</label>
          <select
            id="filter-priority"
            value={filters.priority || 'All'}
            onChange={(e) => onChange({ priority: e.target.value })}
            className="text-xs font-medium bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 outline-none focus:border-indigo-500 transition-colors"
          >
            <option value="All">All Priorities</option>
            {TASK_PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>

        {/* Overdue filter */}
        <button
          type="button"
          onClick={() => {
            const isCurrentlyOverdue = filters.overdue === true || filters.overdue === 'true';
            onChange({ overdue: isCurrentlyOverdue ? '' : true });
          }}
          className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-lg border transition-all ${
            filters.overdue === true || filters.overdue === 'true'
              ? 'bg-rose-50 text-rose-700 border-rose-300 font-semibold shadow-xs'
              : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
          }`}
        >
          <AlertCircle className={`w-3.5 h-3.5 ${filters.overdue ? 'text-rose-600' : 'text-slate-400'}`} />
          <span>Overdue Only</span>
        </button>

        {/* Clear Filters */}
        {hasActiveFilters && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 px-2 py-1.5 rounded-lg transition-colors"
          >
            <X className="w-3.5 h-3.5" />
            <span>Clear Filters</span>
          </button>
        )}
      </div>

      <div className="text-xs font-medium text-slate-400">
        Showing <span className="font-semibold text-slate-700">{totalCount}</span> task{totalCount === 1 ? '' : 's'}
      </div>
    </div>
  );
}
