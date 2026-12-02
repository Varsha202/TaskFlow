import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import TaskTable from '../components/TaskTable';

describe('TaskTable Component', () => {
  const sampleTasks = [
    {
      id: 1,
      title: 'Fix critical security flaw',
      description: 'Audit dependencies',
      status: 'To Do',
      priority: 'High',
      due_date: '2026-01-10',
      assigned_to: 2,
      assigned_to_name: 'Alice Johnson',
      is_overdue: true,
      created_at: '2026-01-01T10:00:00Z',
    },
    {
      id: 2,
      title: 'Update documentation',
      description: 'Write local run guide',
      status: 'Done',
      priority: 'Medium',
      due_date: '2026-01-15',
      assigned_to: 3,
      assigned_to_name: 'Bob Smith',
      is_overdue: false,
      created_at: '2026-01-02T10:00:00Z',
    },
  ];

  it('renders task list with assignee and overdue indicator for Team Lead', () => {
    render(
      <TaskTable
        tasks={sampleTasks}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
        onStatusChange={vi.fn()}
        canManage
        showAssignee
      />
    );

    expect(screen.getByText('Fix critical security flaw')).toBeInTheDocument();
    expect(screen.getByText('Alice Johnson')).toBeInTheDocument();
    expect(screen.getByText(/Overdue/i)).toBeInTheDocument();
    expect(screen.getAllByLabelText(/edit task/i)).toHaveLength(2);
    expect(screen.getAllByLabelText(/delete task/i)).toHaveLength(2);
  });

  it('hides edit and delete buttons for Team Member role', () => {
    render(
      <TaskTable
        tasks={sampleTasks}
        onStatusChange={vi.fn()}
        onViewDetails={vi.fn()}
        canManage={false}
        showAssignee={false}
      />
    );

    expect(screen.queryByLabelText(/edit task/i)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/delete task/i)).not.toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /details/i })).toHaveLength(2);
  });

  it('calls onStatusChange when status dropdown changes', () => {
    const handleStatusChange = vi.fn();
    render(
      <TaskTable
        tasks={sampleTasks}
        onStatusChange={handleStatusChange}
        canManage={false}
      />
    );

    const statusSelect = screen.getByLabelText(/status for fix critical security flaw/i);
    fireEvent.change(statusSelect, { target: { value: 'In Progress' } });
    expect(handleStatusChange).toHaveBeenCalledWith(sampleTasks[0], 'In Progress');
  });
});
