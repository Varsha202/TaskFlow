import { describe, it, expect } from 'vitest';
import { isOverdueClient, formatDate } from '../utils/dateUtils';

describe('dateUtils logic', () => {
  it('identifies overdue tasks correctly', () => {
    // Past date
    expect(isOverdueClient('2020-01-01', 'To Do')).toBe(true);
    expect(isOverdueClient('2020-01-01', 'In Progress')).toBe(true);

    // Completed task is NEVER overdue even with past date
    expect(isOverdueClient('2020-01-01', 'Done')).toBe(false);

    // No due date is never overdue
    expect(isOverdueClient(null, 'To Do')).toBe(false);
    expect(isOverdueClient(undefined, 'To Do')).toBe(false);

    // Future date is not overdue
    expect(isOverdueClient('2099-01-01', 'To Do')).toBe(false);
  });

  it('formats dates consistently', () => {
    expect(formatDate(null)).toBe('—');
    expect(formatDate('2026-05-15')).toContain('2026');
  });
});
