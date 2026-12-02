import React, { useState, useEffect, useCallback } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import TaskModal, { DeleteModal, AddMemberModal, TaskDetailModal } from './components/TaskModal';
import Login from './pages/Login';
import TeamLeadDashboard from './pages/TeamLeadDashboard';
import TeamOverview from './pages/TeamOverview';
import MemberDetails from './pages/MemberDetails';
import TeamMemberDashboard from './pages/TeamMemberDashboard';
import MyTasks from './pages/MyTasks';
import Kanban from './pages/Kanban';
import taskService from './services/taskService';

const DEFAULT_FILTERS = {
  search: '',
  status: 'All',
  priority: 'All',
  overdue: '',
  assigned_to: 'All',
};

function parseRoute(pathname, role) {
  if (!role) return { view: 'login', memberId: null };

  if (role === 'TEAM_LEAD') {
    const memberMatch = pathname.match(/^\/team-lead\/members\/(\d+)\/?$/);
    if (memberMatch) return { view: 'member-details', memberId: Number(memberMatch[1]) };
    if (pathname === '/team-lead/team') return { view: 'team', memberId: null };
    if (pathname === '/team-lead/tasks') return { view: 'tasks', memberId: null };
    if (pathname === '/team-lead/kanban') return { view: 'kanban', memberId: null };
    return { view: 'dashboard', memberId: null };
  }

  if (pathname === '/member/tasks') return { view: 'tasks', memberId: null };
  if (pathname === '/member/kanban') return { view: 'kanban', memberId: null };
  return { view: 'dashboard', memberId: null };
}

function getPathForView(view, role, memberId = null) {
  if (!role) return '/login';
  if (role === 'TEAM_LEAD') {
    if (view === 'team') return '/team-lead/team';
    if (view === 'member-details' && memberId) return `/team-lead/members/${memberId}`;
    if (view === 'tasks') return '/team-lead/tasks';
    if (view === 'kanban') return '/team-lead/kanban';
    return '/team-lead/dashboard';
  }
  if (view === 'tasks') return '/member/tasks';
  if (view === 'kanban') return '/member/kanban';
  return '/member/dashboard';
}

function TaskFlowShell() {
  const { user, loading: authLoading, isAuthenticated, isTeamLead, logout } = useAuth();

  const [pathname, setPathname] = useState(() =>
    typeof window !== 'undefined' ? window.location.pathname : '/login'
  );
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  // Shared tasks & members state
  const [tasks, setTasks] = useState([]);
  const [tasksLoading, setTasksLoading] = useState(false);
  const [members, setMembers] = useState([]);
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [searchTerm, setSearchTerm] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);

  // Modals
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState(null);
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [taskToView, setTaskToView] = useState(null);
  const [isAddMemberOpen, setIsAddMemberOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isAddingMember, setIsAddingMember] = useState(false);

  // Toast
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(timer);
  }, [toast]);

  const navigateTo = useCallback((path) => {
    if (typeof window !== 'undefined' && window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }
    setPathname(path);
  }, []);

  // Listen to browser back/forward
  useEffect(() => {
    const onPopState = () => setPathname(window.location.pathname);
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Enforce role-based URL redirects
  useEffect(() => {
    if (authLoading) return;
    if (!isAuthenticated) {
      if (pathname !== '/login') navigateTo('/login');
      return;
    }

    const parsed = parseRoute(pathname, user.role);
    const canonicalPath = getPathForView(parsed.view, user.role, parsed.memberId);
    if (pathname !== canonicalPath) {
      navigateTo(canonicalPath);
    }
  }, [authLoading, isAuthenticated, user, pathname, navigateTo]);

  // Debounce search term into filters
  useEffect(() => {
    const timer = setTimeout(() => {
      setFilters((prev) => (prev.search === searchTerm ? prev : { ...prev, search: searchTerm }));
    }, 220);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  // Fetch team members for Team Lead
  const fetchMembers = useCallback(async () => {
    if (!isAuthenticated || !isTeamLead) {
      setMembers([]);
      return;
    }
    try {
      const data = await taskService.getTeamMembers();
      setMembers(data);
    } catch {
      // Handled when interacting
    }
  }, [isAuthenticated, isTeamLead]);

  useEffect(() => {
    fetchMembers();
  }, [fetchMembers, refreshKey]);

  // Fetch tasks scoped by role and filters
  const fetchTasks = useCallback(async () => {
    if (!isAuthenticated) {
      setTasks([]);
      return;
    }
    setTasksLoading(true);
    try {
      const data = await taskService.getTasks(filters);
      setTasks(data);
    } catch (err) {
      showToast(err.message || 'Failed to load tasks.', 'error');
    } finally {
      setTasksLoading(false);
    }
  }, [isAuthenticated, filters, showToast]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks, refreshKey]);

  const bumpRefresh = () => setRefreshKey((k) => k + 1);

  const handleNavigateView = (view, filterPatch = null, memberId = null) => {
    if (filterPatch) {
      setFilters({ ...DEFAULT_FILTERS, ...filterPatch });
      setSearchTerm(filterPatch.search || '');
    }
    navigateTo(getPathForView(view, user?.role, memberId));
  };

  const handleOpenAddTask = (defaults = {}) => {
    setTaskToEdit(defaults && Object.keys(defaults).length ? defaults : null);
    setIsTaskModalOpen(true);
  };

  const handleSaveTask = async (formData) => {
    setIsSubmitting(true);
    try {
      if (taskToEdit && taskToEdit.id) {
        await taskService.updateTask(taskToEdit.id, formData);
        showToast('Task updated successfully.');
      } else {
        await taskService.createTask(formData);
        showToast('Task assigned successfully.');
      }
      setIsTaskModalOpen(false);
      setTaskToEdit(null);
      bumpRefresh();
    } catch (err) {
      showToast(err.message || 'Failed to save task.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!taskToDelete) return;
    setIsDeleting(true);
    try {
      await taskService.deleteTask(taskToDelete.id);
      showToast('Task deleted successfully.');
      setTaskToDelete(null);
      bumpRefresh();
    } catch (err) {
      showToast(err.message || 'Failed to delete task.', 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleStatusChange = async (task, newStatus) => {
    if (task.status === newStatus) return;
    try {
      await taskService.updateTaskStatus(task.id, newStatus);
      showToast(`Status updated to "${newStatus}".`);
      bumpRefresh();
    } catch (err) {
      showToast(err.message || 'Failed to update status.', 'error');
    }
  };

  const handleAddMember = async (memberData) => {
    setIsAddingMember(true);
    try {
      const created = await taskService.addTeamMember(memberData);
      setIsAddMemberOpen(false);
      showToast(`Added team member ${created.name}.`);
      bumpRefresh();
    } catch (err) {
      showToast(err.message || 'Failed to add team member.', 'error');
    } finally {
      setIsAddingMember(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    setFilters(DEFAULT_FILTERS);
    setSearchTerm('');
    navigateTo('/login');
  };

  if (authLoading) {
    return <div className="loading-box" style={{ marginTop: '80px' }}>Restoring session...</div>;
  }

  if (!isAuthenticated) {
    return (
      <Login
        onLoginSuccess={(loggedUser) => {
          const target = getPathForView('dashboard', loggedUser.role);
          navigateTo(target);
        }}
      />
    );
  }

  const route = parseRoute(pathname, user.role);

  const pageTitles = isTeamLead
    ? {
        dashboard: 'Team Lead Dashboard',
        team: 'Team Overview',
        'member-details': 'Member Task Flow',
        tasks: 'All Team Tasks',
        kanban: 'Team Kanban Board',
      }
    : {
        dashboard: 'My Dashboard',
        tasks: 'My Tasks',
        kanban: 'My Kanban Board',
      };

  const activeSidebarView = route.view === 'member-details' ? 'team' : route.view;

  return (
    <div className="app-shell">
      <Sidebar
        user={user}
        activeView={activeSidebarView}
        onNavigate={(view) => handleNavigateView(view)}
        onOpenAddMember={() => setIsAddMemberOpen(true)}
        isMobileOpen={isMobileOpen}
        setIsMobileOpen={setIsMobileOpen}
      />

      <div className="app-main-wrap">
        <Header
          title={pageTitles[route.view] || 'TaskFlow'}
          user={user}
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          showSearch={route.view === 'tasks' || route.view === 'kanban'}
          onOpenAddTask={isTeamLead ? () => handleOpenAddTask({ status: 'To Do' }) : undefined}
          onLogout={handleLogout}
          onToggleMobileMenu={() => setIsMobileOpen(true)}
        />

        <main className="app-main">
          {isTeamLead && route.view === 'dashboard' && (
            <TeamLeadDashboard
              refreshKey={refreshKey}
              onNavigate={(view, filterPatch) => handleNavigateView(view, filterPatch)}
              onEditTask={(task) => handleOpenAddTask(task)}
            />
          )}

          {isTeamLead && route.view === 'team' && (
            <TeamOverview
              refreshKey={refreshKey}
              onViewMember={(memberId) => handleNavigateView('member-details', null, memberId)}
              onOpenAddMember={() => setIsAddMemberOpen(true)}
            />
          )}

          {isTeamLead && route.view === 'member-details' && (
            <MemberDetails
              memberId={route.memberId}
              refreshKey={refreshKey}
              onBack={() => handleNavigateView('team')}
              onEditTask={(task) => handleOpenAddTask(task)}
              onDeleteTask={(task) => setTaskToDelete(task)}
              onStatusChange={handleStatusChange}
              onAssignTaskToMember={(memberId) => handleOpenAddTask({ assigned_to: memberId, status: 'To Do' })}
            />
          )}

          {!isTeamLead && route.view === 'dashboard' && (
            <TeamMemberDashboard
              refreshKey={refreshKey}
              onNavigate={(view, filterPatch) => handleNavigateView(view, filterPatch)}
              onSelectTask={(task) => setTaskToView(task)}
            />
          )}

          {route.view === 'tasks' && (
            <MyTasks
              tasks={tasks}
              loading={tasksLoading}
              filters={filters}
              onUpdateFilters={(patch) => setFilters((prev) => ({ ...prev, ...patch }))}
              onResetFilters={() => {
                setFilters(DEFAULT_FILTERS);
                setSearchTerm('');
              }}
              members={members}
              isTeamLead={isTeamLead}
              onEditTask={(task) => handleOpenAddTask(task)}
              onDeleteTask={(task) => setTaskToDelete(task)}
              onStatusChange={handleStatusChange}
              onOpenAddTask={() => handleOpenAddTask({ status: 'To Do' })}
            />
          )}

          {route.view === 'kanban' && (
            <Kanban
              tasks={tasks}
              loading={tasksLoading}
              isTeamLead={isTeamLead}
              members={members}
              selectedMember={filters.assigned_to || 'All'}
              onMemberFilterChange={(val) =>
                setFilters((prev) => ({ ...prev, assigned_to: val }))
              }
              onEditTask={(task) => handleOpenAddTask(task)}
              onDeleteTask={(task) => setTaskToDelete(task)}
              onStatusChange={handleStatusChange}
              onOpenAddTaskWithStatus={(status) => handleOpenAddTask({ status })}
            />
          )}
        </main>
      </div>

      {isTeamLead && (
        <>
          <TaskModal
            isOpen={isTaskModalOpen}
            onClose={() => {
              setIsTaskModalOpen(false);
              setTaskToEdit(null);
            }}
            initialData={taskToEdit}
            members={members}
            onSubmit={handleSaveTask}
            isSubmitting={isSubmitting}
          />

          <DeleteModal
            isOpen={Boolean(taskToDelete)}
            taskTitle={taskToDelete?.title || ''}
            onConfirm={handleConfirmDelete}
            onCancel={() => setTaskToDelete(null)}
            isDeleting={isDeleting}
          />

          <AddMemberModal
            isOpen={isAddMemberOpen}
            onClose={() => setIsAddMemberOpen(false)}
            onSubmit={handleAddMember}
            isSubmitting={isAddingMember}
          />
        </>
      )}

      {!isTeamLead && (
        <TaskDetailModal task={taskToView} onClose={() => setTaskToView(null)} />
      )}

      {toast && (
        <div className={`toast ${toast.type === 'error' ? 'error' : ''}`} role="status">
          <span>{toast.message}</span>
          <button
            type="button"
            className="icon-btn"
            onClick={() => setToast(null)}
            aria-label="Close notification"
          >
            ✕
          </button>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <TaskFlowShell />
    </AuthProvider>
  );
}
