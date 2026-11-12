import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import TaskForm from '../components/tasks/TaskForm';

describe('TaskForm Component', () => {
  it('renders default fields with empty inputs', () => {
    render(<TaskForm onSubmit={vi.fn()} onCancel={vi.fn()} />);
    expect(screen.getByLabelText(/task title/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/description/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/status/i)).toHaveValue('To Do');
    expect(screen.getByLabelText(/priority/i)).toHaveValue('Medium');
  });

  it('displays validation error when title is empty or only whitespace', () => {
    const handleSubmit = vi.fn();
    render(<TaskForm onSubmit={handleSubmit} onCancel={vi.fn()} />);

    const submitBtn = screen.getByRole('button', { name: /create task/i });
    fireEvent.click(submitBtn);

    expect(screen.getByText(/task title is required/i)).toBeInTheDocument();
    expect(handleSubmit).not.toHaveBeenCalled();

    // Type spaces
    const titleInput = screen.getByLabelText(/task title/i);
    fireEvent.change(titleInput, { target: { value: '    ' } });
    fireEvent.click(submitBtn);

    expect(screen.getByText(/task title is required/i)).toBeInTheDocument();
    expect(handleSubmit).not.toHaveBeenCalled();
  });

  it('submits valid task data with trimmed title', () => {
    const handleSubmit = vi.fn();
    render(<TaskForm onSubmit={handleSubmit} onCancel={vi.fn()} />);

    const titleInput = screen.getByLabelText(/task title/i);
    fireEvent.change(titleInput, { target: { value: '  Write Unit Tests  ' } });

    const prioritySelect = screen.getByLabelText(/priority/i);
    fireEvent.change(prioritySelect, { target: { value: 'High' } });

    const submitBtn = screen.getByRole('button', { name: /create task/i });
    fireEvent.click(submitBtn);

    expect(handleSubmit).toHaveBeenCalledWith({
      title: 'Write Unit Tests',
      description: null,
      status: 'To Do',
      priority: 'High',
      due_date: null,
    });
  });

  it('prepopulates fields for editing', () => {
    const existingTask = {
      id: 12,
      title: 'Existing Task',
      description: 'Detail message',
      status: 'In Progress',
      priority: 'High',
      due_date: '2026-12-25',
    };

    render(<TaskForm initialData={existingTask} onSubmit={vi.fn()} onCancel={vi.fn()} />);

    expect(screen.getByLabelText(/task title/i)).toHaveValue('Existing Task');
    expect(screen.getByLabelText(/description/i)).toHaveValue('Detail message');
    expect(screen.getByLabelText(/status/i)).toHaveValue('In Progress');
    expect(screen.getByLabelText(/priority/i)).toHaveValue('High');
    expect(screen.getByRole('button', { name: /save changes/i })).toBeInTheDocument();
  });
});
