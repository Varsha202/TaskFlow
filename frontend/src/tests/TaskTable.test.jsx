import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import TaskTable from '../components/tasks/TaskTable';

describe('TaskTable Component', () => {
  const sampleTasks = [
    {
      id: 1,
      title: 'Fix critical security flaw',
      description: 'Audit npm dependencies',
      status: 'To Do',
      priority: 'High',
      due_date: '2026-01-10',
      is_overdue: true,
      created_at: '2026-01-01T10:00:00Z',
    },
    {
      id: 2,
      title: 'Release version 1.0',
      description: 'Deploy to Render and Vercel',
      status: 'Done',
      priority: 'Medium',
      due_date: '2026-01-15',
      is_overdue: false,
      created_at: '2026-01-02T10:00:00Z',
    },
  ];

  it('renders task list with status and priority badges', () => {
    render(
      <TaskTable
        tasks={sampleTasks}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
        onStatusChange={vi.fn()}
      />
    );

    expect(screen.getByText('Fix critical security flaw')).toBeInTheDocument();
    expect(screen.getByText('Release version 1.0')).toBeInTheDocument();
    expect(screen.getByText('High')).toBeInTheDocument();
    expect(screen.getByText('Medium')).toBeInTheDocument();
  });

  it('calls onEdit when edit button is clicked', () => {
    const handleEdit = vi.fn();
    render(
      <TaskTable
        tasks={sampleTasks}
        onEdit={handleEdit}
        onDelete={vi.fn()}
        onStatusChange={vi.fn()}
      />
    );

    const editButtons = screen.getAllByLabelText(/edit task/i);
    fireEvent.click(editButtons[0]);
    expect(handleEdit).toHaveBeenCalledWith(sampleTasks[0]);
  });

  it('calls onDelete when delete button is clicked', () => {
    const handleDelete = vi.fn();
    render(
      <TaskTable
        tasks={sampleTasks}
        onEdit={vi.fn()}
        onDelete={handleDelete}
        onStatusChange={vi.fn()}
      />
    );

    const deleteButtons = screen.getAllByLabelText(/delete task/i);
    fireEvent.click(deleteButtons[0]);
    expect(handleDelete).toHaveBeenCalledWith(sampleTasks[0]);
  });
});
