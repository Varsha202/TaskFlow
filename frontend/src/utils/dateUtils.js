/**
 * Format a YYYY-MM-DD date or ISO timestamp string into a readable format.
 */
export function formatDate(dateString) {
  if (!dateString) return '—';
  // If only date (YYYY-MM-DD), append T00:00:00 to avoid timezone shift on local parse
  const date = dateString.includes('T')
    ? new Date(dateString)
    : new Date(`${dateString}T00:00:00`);

  if (isNaN(date.getTime())) return dateString;

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

/**
 * Format relative date (Today, Tomorrow, Yesterday, or standard date)
 */
export function formatRelativeDate(dateString) {
  if (!dateString) return 'No due date';

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const targetDate = dateString.includes('T')
    ? new Date(dateString)
    : new Date(`${dateString}T00:00:00`);
  targetDate.setHours(0, 0, 0, 0);

  const diffTime = targetDate.getTime() - today.getTime();
  const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Tomorrow';
  if (diffDays === -1) return 'Yesterday';
  if (diffDays < -1) return `${Math.abs(diffDays)} days ago`;

  return formatDate(dateString);
}

/**
 * Returns today's date formatted as YYYY-MM-DD for form inputs.
 */
export function getTodayDateString() {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Check if a task is overdue on the client side:
 * - Has due_date
 * - due_date < today
 * - status != 'Done'
 */
export function isOverdueClient(dueDate, status) {
  if (!dueDate || status === 'Done') return false;
  const today = getTodayDateString();
  return dueDate < today;
}
