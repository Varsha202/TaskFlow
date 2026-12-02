import { describe, it, expect } from 'vitest';
import { isOverdueClient, formatDate } from '../services/taskService';

describe('taskService date utilities', () => {
  it('identifies overdue tasks correctly and excludes Done tasks', () => {
    expect(isOverdueClient('2020-01-01', 'To Do')).toBe(true);
    expect(isOverdueClient('2020-01-01', 'In Progress')).toBe(true);
    expect(isOverdueClient('2020-01-01', 'Done')).toBe(false);
    expect(isOverdueClient(null, 'To Do')).toBe(false);
    expect(isOverdueClient('2099-01-01', 'To Do')).toBe(false);
  });

  it('formats dates consistently', () => {
    expect(formatDate(null)).toBe('—');
    expect(formatDate('2026-05-15')).toContain('2026');
  });
});
