import React, { useState, useEffect } from 'react';
import Layout from './components/layout/Layout';
import Dashboard from './pages/Dashboard';
import AllTasks from './pages/AllTasks';
import MyTasks from './pages/MyTasks';
import Kanban from './pages/Kanban';
import TaskModal from './components/tasks/TaskModal';
import DeleteConfirmation from './components/tasks/DeleteConfirmation';
import Toast from './components/common/Toast';
import { useTasks } from './hooks/useTasks';

export default function App() {
  const getInitialPage = () => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const queryPage = params.get('page');
      if (['dashboard', 'all-tasks', 'my-tasks', 'kanban'].includes(queryPage)) {
        return queryPage;
      }
      const hash = window.location.hash.replace('#', '').trim();
      if (['dashboard', 'all-tasks', 'my-tasks', 'kanban'].includes(hash)) {
        return hash;
      }
    }
    return 'dashboard';
  };

  const [activePage, setActivePage] = useState(getInitialPage);
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  // Sync hash changes
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace('#', '').trim();
      if (['dashboard', 'all-tasks', 'my-tasks', 'kanban'].includes(hash)) {
        setActivePage(hash);
      }
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Modals state
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState(null);
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [defaultNewStatus, setDefaultNewStatus] = useState('To Do');

  // Async indicators
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Toast feedback
  const [toast, setToast] = useState(null);

  // Debounce search term as user types
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchTerm);
    }, 250);
    return () => clearTimeout(handler);
  }, [searchTerm]);

  const {
    tasks,
    loading,
    error,
    filters,
    updateFilters,
    resetFilters,
    refreshTasks,
    createTask,
    updateTask,
    deleteTask,
  } = useTasks();

  // Sync debounced search to filters
  useEffect(() => {
    updateFilters({ search: debouncedSearch });
  }, [debouncedSearch, updateFilters]);

  // Show error toast if query fails
  useEffect(() => {
    if (error) {
      setToast({ message: error, type: 'error' });
    }
  }, [error]);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
  };

  const handleOpenAddTask = (initialStatus = 'To Do') => {
    setDefaultNewStatus(initialStatus);
    setTaskToEdit(null);
    setIsTaskModalOpen(true);
  };

  const handleOpenEditTask = (task) => {
    setTaskToEdit(task);
    setIsTaskModalOpen(true);
  };

  const handleOpenDeleteTask = (task) => {
    setTaskToDelete(task);
  };

  const handleSaveTask = async (formData) => {
    setIsSubmitting(true);
    try {
      if (taskToEdit) {
        await updateTask(taskToEdit.id, formData);
        showToast('Task updated successfully');
      } else {
        await createTask({ ...formData, status: formData.status || defaultNewStatus });
        showToast('Task created successfully');
      }
      setIsTaskModalOpen(false);
      setTaskToEdit(null);
    } catch (err) {
      showToast(err.message || 'Failed to save task', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!taskToDelete) return;
    setIsDeleting(true);
    try {
      await deleteTask(taskToDelete.id);
      showToast('Task deleted successfully');
      setTaskToDelete(null);
    } catch (err) {
      showToast(err.message || 'Failed to delete task', 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleStatusChange = async (task, newStatus) => {
    if (task.status === newStatus) return;
    try {
      await updateTask(task.id, { status: newStatus });
      showToast(`Status updated to "${newStatus}"`);
    } catch (err) {
      showToast(err.message || 'Failed to update task status', 'error');
    }
  };

  const handleNavigateWithFilters = (page, filterOverrides = null) => {
    setActivePage(page);
    if (typeof window !== 'undefined') {
      window.location.hash = page;
    }
    if (filterOverrides) {
      updateFilters(filterOverrides);
    }
  };

  return (
    <Layout
      activePage={activePage}
      onNavigate={handleNavigateWithFilters}
      searchTerm={searchTerm}
      setSearchTerm={setSearchTerm}
      onOpenAddTask={() => handleOpenAddTask('To Do')}
    >
      {activePage === 'dashboard' && (
        <Dashboard
          onNavigate={handleNavigateWithFilters}
          onEditTask={handleOpenEditTask}
        />
      )}

      {activePage === 'all-tasks' && (
        <AllTasks
          tasks={tasks}
          loading={loading}
          filters={filters}
          onUpdateFilters={updateFilters}
          onResetFilters={resetFilters}
          onEditTask={handleOpenEditTask}
          onDeleteTask={handleOpenDeleteTask}
          onStatusChange={handleStatusChange}
          onOpenAddTask={() => handleOpenAddTask('To Do')}
        />
      )}

      {activePage === 'my-tasks' && (
        <MyTasks
          tasks={tasks}
          loading={loading}
          onEditTask={handleOpenEditTask}
          onDeleteTask={handleOpenDeleteTask}
          onStatusChange={handleStatusChange}
          onOpenAddTask={() => handleOpenAddTask('To Do')}
        />
      )}

      {activePage === 'kanban' && (
        <Kanban
          tasks={tasks}
          loading={loading}
          onEditTask={handleOpenEditTask}
          onDeleteTask={handleOpenDeleteTask}
          onStatusChange={handleStatusChange}
          onOpenAddTaskWithStatus={(status) => handleOpenAddTask(status)}
        />
      )}

      {/* Task Create / Edit Modal */}
      <TaskModal
        isOpen={isTaskModalOpen}
        onClose={() => {
          setIsTaskModalOpen(false);
          setTaskToEdit(null);
        }}
        initialData={taskToEdit || { status: defaultNewStatus }}
        onSubmit={handleSaveTask}
        isSubmitting={isSubmitting}
      />

      {/* Delete Confirmation Dialog */}
      <DeleteConfirmation
        isOpen={Boolean(taskToDelete)}
        taskTitle={taskToDelete?.title || ''}
        onConfirm={handleConfirmDelete}
        onCancel={() => setTaskToDelete(null)}
        isDeleting={isDeleting}
      />

      {/* Toast Notification */}
      <Toast toast={toast} onClose={() => setToast(null)} />
    </Layout>
  );
}

