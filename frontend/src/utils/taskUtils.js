export const TASK_STATUSES = ['To Do', 'In Progress', 'Done'];
export const TASK_PRIORITIES = ['Low', 'Medium', 'High'];

export const STATUS_CONFIG = {
  'To Do': {
    label: 'To Do',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
    dotClass: 'bg-slate-400',
    borderClass: 'border-slate-300',
    headerBg: 'bg-slate-100/80',
  },
  'In Progress': {
    label: 'In Progress',
    badgeClass: 'bg-blue-50 text-blue-700 border-blue-200',
    dotClass: 'bg-blue-500',
    borderClass: 'border-blue-300',
    headerBg: 'bg-blue-50/80',
  },
  'Done': {
    label: 'Done',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    dotClass: 'bg-emerald-500',
    borderClass: 'border-emerald-300',
    headerBg: 'bg-emerald-50/80',
  },
};

export const PRIORITY_CONFIG = {
  'Low': {
    label: 'Low',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    textClass: 'text-emerald-700',
    dotClass: 'bg-emerald-500',
  },
  'Medium': {
    label: 'Medium',
    badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
    textClass: 'text-amber-700',
    dotClass: 'bg-amber-500',
  },
  'High': {
    label: 'High',
    badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
    textClass: 'text-rose-700',
    dotClass: 'bg-rose-500',
  },
};

export function getStatusBadge(status) {
  return STATUS_CONFIG[status] || STATUS_CONFIG['To Do'];
}

export function getPriorityBadge(priority) {
  return PRIORITY_CONFIG[priority] || PRIORITY_CONFIG['Medium'];
}
