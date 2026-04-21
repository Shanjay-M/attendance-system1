import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const dashboardAPI = {
  getStats: () => api.get('/dashboard/stats'),
  getRecentActivity: () => api.get('/dashboard/recent'),
};

export const studentAPI = {
  getAll: () => api.get('/students'),
  getById: (id) => api.get(`/students/${id}`),
};

export const facultyAPI = {
  getAll: () => api.get('/faculty'),
  getById: (id) => api.get(`/faculty/${id}`),
};

export const subjectAPI = {
  getAll: () => api.get('/subjects'),
};

export const attendanceAPI = {
  mark: (data) => api.post('/attendance', data),
  markBulk: (data) => api.post('/attendance/bulk', data),
  getReport: (subjectCode) => api.get(`/attendance/report/${subjectCode}`),
  getShortage: () => api.get('/attendance/shortage'),
};

export const leaveAPI = {
  getAll: () => api.get('/leave'),
  apply: (data) => api.post('/leave', data),
  updateStatus: (id, status) => api.put(`/leave/${id}`, { status }),
};

export default api;
