import { apiRequest, getStoredToken, setStoredToken } from './api';

export const authService = {
  async login(email, password) {
    const data = await apiRequest('/auth/login', {
      method: 'POST',
      body: { email, password },
      skipAuth: true,
    });
    setStoredToken(data.access_token);
    return data;
  },

  async logout() {
    try {
      if (getStoredToken()) {
        await apiRequest('/auth/logout', { method: 'POST' });
      }
    } catch {
      // Ignore logout network errors and clear local session
    } finally {
      setStoredToken(null);
    }
  },

  async getCurrentUser() {
    return apiRequest('/auth/me');
  },

  getToken() {
    return getStoredToken();
  },

  clearToken() {
    setStoredToken(null);
  },
};

export default authService;
