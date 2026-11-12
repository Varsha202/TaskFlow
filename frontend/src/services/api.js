import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    let message = 'An unexpected error occurred';
    if (error.response) {
      // Server returned error status code
      if (error.response.data && error.response.data.detail) {
        if (Array.isArray(error.response.data.detail)) {
          message = error.response.data.detail
            .map((d) => d.msg || `${d.loc ? d.loc.join('.') + ': ' : ''}${d.type}`)
            .join(', ');
        } else {
          message = error.response.data.detail;
        }
      } else {
        message = `Request failed with status ${error.response.status}`;
      }
    } else if (error.request) {
      // Server unreachable
      message = 'Unable to reach backend server. Please verify the backend is running.';
    } else {
      message = error.message;
    }

    const enhancedError = new Error(message);
    enhancedError.originalError = error;
    enhancedError.status = error.response?.status;
    return Promise.reject(enhancedError);
  }
);

export default api;
