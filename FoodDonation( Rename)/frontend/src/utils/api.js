import axios from 'axios';

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  withCredentials: true,
});

// Attach token
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('fb_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle auth errors
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('fb_token');
      localStorage.removeItem('fb_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth
export const authAPI = {
  register: (data) => API.post('/auth/register', data),
  login: (data) => API.post('/auth/login', data),
  getMe: () => API.get('/auth/me'),
  forgotPassword: (email) => API.post('/auth/forgot-password', { email }),
  resetPassword: (token, password) => API.put(`/auth/reset-password/${token}`, { password }),
  changePassword: (data) => API.put('/auth/change-password', data),
};

// Donations
export const donationAPI = {
  create: (data) => API.post('/donations', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  getAll: (params) => API.get('/donations', { params }),
  getOne: (id) => API.get(`/donations/${id}`),
  update: (id, data) => API.put(`/donations/${id}`, data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  delete: (id) => API.delete(`/donations/${id}`),
  accept: (id) => API.put(`/donations/${id}/accept`),
  updateStatus: (id, status) => API.put(`/donations/${id}/status`, { status }),
  getDonorAnalytics: () => API.get('/donations/analytics/donor'),
  getNGOAnalytics: () => API.get('/donations/analytics/ngo'),
};

// Users
export const userAPI = {
  getProfile: () => API.get('/users/profile'),
  updateProfile: (data) => API.put('/users/profile', data),
};

// NGOs
export const ngoAPI = {
  getAll: () => API.get('/ngos'),
  getMyProfile: () => API.get('/ngos/profile'),
  updateProfile: (data) => API.put('/ngos/profile', data),
};

// Admin
export const adminAPI = {
  getAnalytics: () => API.get('/admin/analytics'),
  getUsers: (params) => API.get('/admin/users', { params }),
  toggleBlock: (id) => API.put(`/admin/users/${id}/block`),
  deleteUser: (id) => API.delete(`/admin/users/${id}`),
  getNGOs: (params) => API.get('/admin/ngos', { params }),
  verifyNGO: (id, data) => API.put(`/admin/ngos/${id}/verify`, data),
  getDonations: (params) => API.get('/admin/donations', { params }),
  flagDonation: (id, reason) => API.put(`/admin/donations/${id}/flag`, { reason }),
};

export default API;
