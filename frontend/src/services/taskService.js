import api from './api';

export const taskService = {
  /**
   * Fetch all tasks with optional filters:
   * search, status, priority, overdue
   */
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
    if (params.overdue !== undefined && params.overdue !== null && params.overdue !== '') {
      cleanParams.overdue = params.overdue;
    }

    const response = await api.get('/tasks', { params: cleanParams });
    return response.data;
  },

  async getTaskById(taskId) {
    const response = await api.get(`/tasks/${taskId}`);
    return response.data;
  },

  async createTask(taskData) {
    const payload = {
      title: taskData.title?.trim(),
      description: taskData.description?.trim() || null,
      status: taskData.status || 'To Do',
      priority: taskData.priority || 'Medium',
      due_date: taskData.due_date || null,
    };
    const response = await api.post('/tasks', payload);
    return response.data;
  },

  async updateTask(taskId, taskData) {
    const payload = {};
    if (taskData.title !== undefined) payload.title = taskData.title.trim();
    if (taskData.description !== undefined) payload.description = taskData.description?.trim() || null;
    if (taskData.status !== undefined) payload.status = taskData.status;
    if (taskData.priority !== undefined) payload.priority = taskData.priority;
    if (taskData.due_date !== undefined) payload.due_date = taskData.due_date || null;

    const response = await api.put(`/tasks/${taskId}`, payload);
    return response.data;
  },

  async deleteTask(taskId) {
    const response = await api.delete(`/tasks/${taskId}`);
    return response.data;
  },

  async getDashboardStats() {
    const response = await api.get('/dashboard/stats');
    return response.data;
  },

  async checkHealth() {
    const response = await api.get('/health');
    return response.data;
  },
};

export default taskService;
