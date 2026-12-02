import { apiRequest } from './api';

export const TASK_STATUSES = ['To Do', 'In Progress', 'Done'];
export const TASK_PRIORITIES = ['Low', 'Medium', 'High'];

export function formatDate(dateString) {
  if (!dateString) return '—';
  const date = dateString.includes('T')
    ? new Date(dateString)
    : new Date(`${dateString}T00:00:00`);
  if (Number.isNaN(date.getTime())) return dateString;
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function getTodayDateString() {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function isOverdueClient(dueDate, status) {
  if (!dueDate || status === 'Done') return false;
  return dueDate < getTodayDateString();
}

export const taskService = {
  async getTasks(params = {}) {
    const cleanParams = {};
    if (params.search && params.search.trim()) {
      cleanParams.search = params.search.trim();
    }
    if (params.status && params.status !== 'All') {
      cleanParams.status = params.status;
    }
    if (params.priority && params.priority !== 'All') {
      cleanParams.priority = params.priority;
    }
    if (params.overdue === true || params.overdue === 'true') {
      cleanParams.overdue = 'true';
    }
    if (params.assigned_to && params.assigned_to !== 'All') {
      cleanParams.assigned_to = params.assigned_to;
    }
    if (params.due_date) {
      cleanParams.due_date = params.due_date;
    }
    return apiRequest('/tasks', { params: cleanParams });
  },

  async createTask(taskData) {
    return apiRequest('/tasks', {
      method: 'POST',
      body: {
        title: taskData.title?.trim(),
        description: taskData.description?.trim() || null,
        status: taskData.status || 'To Do',
        priority: taskData.priority || 'Medium',
        due_date: taskData.due_date || null,
        assigned_to: Number(taskData.assigned_to),
      },
    });
  },

  async updateTask(taskId, taskData) {
    const payload = {};
    if (taskData.title !== undefined) payload.title = taskData.title.trim();
    if (taskData.description !== undefined) payload.description = taskData.description?.trim() || null;
    if (taskData.status !== undefined) payload.status = taskData.status;
    if (taskData.priority !== undefined) payload.priority = taskData.priority;
    if (taskData.due_date !== undefined) payload.due_date = taskData.due_date || null;
    if (taskData.assigned_to !== undefined) payload.assigned_to = Number(taskData.assigned_to);

    return apiRequest(`/tasks/${taskId}`, {
      method: 'PUT',
      body: payload,
    });
  },

  async updateTaskStatus(taskId, status) {
    return apiRequest(`/tasks/${taskId}/status`, {
      method: 'PATCH',
      body: { status },
    });
  },

  async deleteTask(taskId) {
    return apiRequest(`/tasks/${taskId}`, {
      method: 'DELETE',
    });
  },

  async getLeadDashboard() {
    return apiRequest('/dashboard/lead');
  },

  async getMemberDashboard() {
    return apiRequest('/dashboard/member');
  },

  async getTeamMembers() {
    return apiRequest('/team/members');
  },

  async addTeamMember(memberData) {
    return apiRequest('/team/members', {
      method: 'POST',
      body: {
        name: memberData.name?.trim(),
        email: memberData.email?.trim().toLowerCase(),
        password: memberData.password,
      },
    });
  },

  async getTeamOverview() {
    return apiRequest('/team/overview');
  },

  async getMemberTasks(memberId, params = {}) {
    const cleanParams = {};
    if (params.status && params.status !== 'All') cleanParams.status = params.status;
    if (params.priority && params.priority !== 'All') cleanParams.priority = params.priority;
    if (params.due_date) cleanParams.due_date = params.due_date;
    if (params.overdue === true || params.overdue === 'true') cleanParams.overdue = 'true';
    if (params.search && params.search.trim()) cleanParams.search = params.search.trim();

    return apiRequest(`/team/members/${memberId}/tasks`, { params: cleanParams });
  },
};

export default taskService;
