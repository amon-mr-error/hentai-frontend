import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  timeout: 15000,
});

// Attach JWT
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('hentai_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('hentai_token');
      localStorage.removeItem('hentai_user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// ── Auth ──────────────────────────────────────────────────
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  me: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/update-profile', data),
  changePassword: (data) => api.put('/auth/change-password', data),
  getUserProfile: (id) => api.get(`/auth/user/${id}`),
};

// ── Listings ──────────────────────────────────────────────
export const listingsAPI = {
  getAll: (params) => api.get('/listings', { params }),
  getOne: (id) => api.get(`/listings/${id}`),
  getMy: (params) => api.get('/listings/my', { params }),
  getStats: () => api.get('/listings/stats'),
  create: (data) => api.post('/listings', data),
  update: (id, data) => api.put(`/listings/${id}`, data),
  delete: (id) => api.delete(`/listings/${id}`),
  save: (id) => api.post(`/listings/${id}/save`),
};

// ── Escrow ────────────────────────────────────────────────
export const escrowAPI = {
  create: (data) => api.post('/escrow/create', data),
  getMy: (params) => api.get('/escrow/my', { params }),
  getOne: (id) => api.get(`/escrow/${id}`),
  getStats: () => api.get('/escrow/stats'),
  lock: (id, data) => api.post(`/escrow/${id}/lock`, data),
  ship: (id) => api.post(`/escrow/${id}/ship`),
  confirmDelivery: (id) => api.post(`/escrow/${id}/confirm-delivery`),
  dispute: (id, data) => api.post(`/escrow/${id}/dispute`, data),
  resolve: (id, data) => api.post(`/escrow/${id}/resolve`, data),
  cancel: (id) => api.post(`/escrow/${id}/cancel`),
  rate: (id, data) => api.post(`/escrow/${id}/rate`, data),
};

// ── Tasks ─────────────────────────────────────────────────
export const tasksAPI = {
  getAll: (params) => api.get('/tasks', { params }),
  getOne: (id) => api.get(`/tasks/${id}`),
  getMy: (params) => api.get('/tasks/my', { params }),
  create: (data) => api.post('/tasks', data),
  apply: (id) => api.post(`/tasks/${id}/apply`),
  accept: (id, runnerId) => api.post(`/tasks/${id}/accept/${runnerId}`),
  start: (id) => api.post(`/tasks/${id}/start`),
  complete: (id) => api.post(`/tasks/${id}/complete`),
  cancel: (id) => api.post(`/tasks/${id}/cancel`),
  rate: (id, data) => api.post(`/tasks/${id}/rate`, data),
};

// ── Rentals ───────────────────────────────────────────────
export const rentalsAPI = {
  getMy: (params) => api.get('/rentals/my', { params }),
  getOne: (id) => api.get(`/rentals/${id}`),
  request: (data) => api.post('/rentals/request', data),
  approve: (id) => api.post(`/rentals/${id}/approve`),
  return: (id, data) => api.post(`/rentals/${id}/return`, data),
};

// ── Notifications ─────────────────────────────────────────
export const notificationsAPI = {
  getAll: (params) => api.get('/notifications', { params }),
  markRead: (id) => api.put(`/notifications/${id}/read`),
  markAllRead: () => api.put('/notifications/read-all'),
  delete: (id) => api.delete(`/notifications/${id}`),
};

// ── Algorand ──────────────────────────────────────────────
export const algorandAPI = {
  health: () => api.get('/algorand/health'),
  params: () => api.get('/algorand/params'),
  account: (address) => api.get(`/algorand/account/${address}`),
  transaction: (txId) => api.get(`/algorand/tx/${txId}`),
  createWallet: () => api.post('/algorand/create-wallet'),
  verifyTx: (data) => api.post('/algorand/verify-tx', data),
};

// ── Admin ─────────────────────────────────────────────────
export const adminAPI = {
  dashboard: () => api.get('/admin/dashboard'),
  users: (params) => api.get('/admin/users', { params }),
  disputes: () => api.get('/admin/disputes'),
  analytics: () => api.get('/admin/analytics'),
  verifyUser: (id) => api.put(`/admin/users/${id}/verify`),
  toggleUser: (id) => api.put(`/admin/users/${id}/toggle-status`),
  processTimeouts: () => api.post('/admin/process-timeouts'),
};

export default api;
