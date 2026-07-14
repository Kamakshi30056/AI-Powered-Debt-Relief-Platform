import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - attach token
api.interceptors.request.use(
  (config) => {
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

// Response interceptor - handle 401
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth
export const registerUser = (data) => api.post('/api/auth/register', data);
export const loginUser = (data) => api.post('/api/auth/login', data);
export const getProfile = () => api.get('/api/auth/profile');
export const updateProfile = (data) => api.put('/api/auth/profile', data);
export const changePassword = (data) => api.put('/api/auth/change-password', data);

// Loans
export const getLoans = (params) => api.get('/api/loans', { params });
export const getLoan = (id) => api.get(`/api/loans/${id}`);
export const createLoan = (data) => api.post('/api/loans', data);
export const updateLoan = (id, data) => api.put(`/api/loans/${id}`, data);
export const deleteLoan = (id) => api.delete(`/api/loans/${id}`);
export const getLoanSummary = () => api.get('/api/loans/summary');

// Analytics
export const getFinancialSummary = () => api.get('/api/analytics/financial-summary');
export const getDashboard = () => api.get('/api/analytics/dashboard');
export const saveSnapshot = () => api.post('/api/analytics/snapshot');
export const getAnalyticsHistory = () => api.get('/api/analytics/history');

// AI
export const getRecommendations = (data) => api.post('/api/ai/recommend', data);
export const generateLetter = (data) => api.post('/api/ai/generate-letter', data);
export const getAIHistory = (params) => api.get('/api/ai/history', { params });
export const getAIHistoryItem = (id) => api.get(`/api/ai/history/${id}`);
export const deleteAIHistoryItem = (id) => api.delete(`/api/ai/history/${id}`);

// Settings
export const getSettings = () => api.get('/api/settings');
export const updateTheme = (data) => api.put('/api/settings/theme', data);
export const updateApiKey = (data) => api.put('/api/settings/api-key', data);

export default api;
