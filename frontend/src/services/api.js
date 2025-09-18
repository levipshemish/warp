import axios from 'axios';

// Create axios instance with base configuration
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:3000',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    // Add auth token if available
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Handle unauthorized access
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// API endpoints
export const apiService = {
  // Health check
  health: () => api.get('/health'),

  // User endpoints
  users: {
    getAll: (params = {}) => api.get('/api/users', { params }),
    getById: (id, includeStats = false) => 
      api.get(`/api/users/${id}`, { params: { includeStats } }),
    getByEmail: (email) => api.get(`/api/users/email/${email}`),
    search: (query) => api.get('/api/users/search', { params: { q: query } }),
    getStats: () => api.get('/api/users/stats'),
    create: (userData) => api.post('/api/users', userData),
    update: (id, userData) => api.put(`/api/users/${id}`, userData),
    delete: (id) => api.delete(`/api/users/${id}`),
    activate: (id) => api.post(`/api/users/${id}/activate`),
    deactivate: (id) => api.post(`/api/users/${id}/deactivate`),
  },

  // Post endpoints
  posts: {
    getAll: (params = {}) => api.get('/api/posts', { params }),
    getById: (id) => api.get(`/api/posts/${id}`),
    getByAuthor: (authorId) => api.get(`/api/posts/author/${authorId}`),
    getStats: () => api.get('/api/posts/stats'),
    create: (postData) => api.post('/api/posts', postData),
    update: (id, postData) => api.put(`/api/posts/${id}`, postData),
    delete: (id) => api.delete(`/api/posts/${id}`),
  },
};

export default api;