import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import TaskForm from '../components/TaskForm';

const sampleMembers = [
  { id: 2, name: 'Alice Johnson', email: 'alice@taskflow.local' },
  { id: 3, name: 'Bob Smith', email: 'bob@taskflow.local' },
];

describe('TaskForm Component', () => {
  it('renders default fields with member assignment dropdown', () => {
    render(<TaskForm members={sampleMembers} onSubmit={vi.fn()} onCancel={vi.fn()} />);
    expect(screen.getByLabelText(/task title/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/assign to member/i)).toHaveValue('2');
    expect(screen.getByLabelText(/status/i)).toHaveValue('To Do');
    expect(screen.getByLabelText(/priority/i)).toHaveValue('Medium');
  });

  it('displays validation error when title is empty or whitespace', () => {
    const handleSubmit = vi.fn();
    render(<TaskForm members={sampleMembers} onSubmit={handleSubmit} onCancel={vi.fn()} />);

    const submitBtn = screen.getByRole('button', { name: /create task/i });
    fireEvent.click(submitBtn);

    expect(screen.getByText(/task title is required/i)).toBeInTheDocument();
    expect(handleSubmit).not.toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText(/task title/i), { target: { value: '    ' } });
    fireEvent.click(submitBtn);

    expect(screen.getByText(/task title is required/i)).toBeInTheDocument();
    expect(handleSubmit).not.toHaveBeenCalled();
  });

  it('submits valid task data with assigned member and trimmed title', () => {
    const handleSubmit = vi.fn();
    render(<TaskForm members={sampleMembers} onSubmit={handleSubmit} onCancel={vi.fn()} />);

    fireEvent.change(screen.getByLabelText(/task title/i), {
      target: { value: '  Write Unit Tests  ' },
    });
    fireEvent.change(screen.getByLabelText(/assign to member/i), {
      target: { value: '3' },
    });
    fireEvent.change(screen.getByLabelText(/priority/i), {
      target: { value: 'High' },
    });

    fireEvent.click(screen.getByRole('button', { name: /create task/i }));

    expect(handleSubmit).toHaveBeenCalledWith({
      title: 'Write Unit Tests',
      description: null,
      status: 'To Do',
      priority: 'High',
      due_date: null,
      assigned_to: 3,
    });
  });

  it('prepopulates fields when editing an existing task', () => {
    const existingTask = {
      id: 12,
      title: 'Existing Task',
      description: 'Detail message',
      status: 'In Progress',
      priority: 'High',
      due_date: '2026-12-25',
      assigned_to: 3,
    };

    render(
      <TaskForm
        initialData={existingTask}
        members={sampleMembers}
        onSubmit={vi.fn()}
        onCancel={vi.fn()}
      />
    );

    expect(screen.getByLabelText(/task title/i)).toHaveValue('Existing Task');
    expect(screen.getByLabelText(/assign to member/i)).toHaveValue('3');
    expect(screen.getByLabelText(/status/i)).toHaveValue('In Progress');
    expect(screen.getByRole('button', { name: /save changes/i })).toBeInTheDocument();
  });
});
