import { useState, useEffect, useCallback } from 'react';
import taskService from '../services/taskService';

export function useTasks(initialFilters = {}) {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    search: '',
    status: 'All',
    priority: 'All',
    overdue: '',
    ...initialFilters,
  });

  const fetchTasks = useCallback(async (currentFilters = filters) => {
    setLoading(true);
    setError(null);
    try {
      const data = await taskService.getTasks(currentFilters);
      setTasks(data);
    } catch (err) {
      setError(err.message || 'Failed to fetch tasks');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchTasks(filters);
  }, [filters, fetchTasks]);

  const updateFilters = useCallback((newFilters) => {
    setFilters((prev) => ({ ...prev, ...newFilters }));
  }, []);

  const resetFilters = useCallback(() => {
    setFilters({
      search: '',
      status: 'All',
      priority: 'All',
      overdue: '',
    });
  }, []);

  const createTask = async (taskData) => {
    const newTask = await taskService.createTask(taskData);
    setTasks((prev) => [newTask, ...prev]);
    return newTask;
  };

  const updateTask = async (taskId, taskData) => {
    const updated = await taskService.updateTask(taskId, taskData);
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? updated : t))
    );
    return updated;
  };

  const deleteTask = async (taskId) => {
    await taskService.deleteTask(taskId);
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
  };

  return {
    tasks,
    loading,
    error,
    filters,
    updateFilters,
    resetFilters,
    refreshTasks: fetchTasks,
    createTask,
    updateTask,
    deleteTask,
  };
}
