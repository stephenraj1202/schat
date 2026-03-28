import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'https://schat.datapilot.co.in/api';

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' }
});

api.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const auth = {
  login: (data) => api.post('/login', data),
  register: (data) => api.post('/register', data)
};

export const users = {
  getAll: () => api.get('/users'),
  search: (email) => api.get(`/users/search?email=${email}`)
};

export const messages = {
  send: (data) => api.post('/messages', data),
  get: (params) => api.get('/messages', { params }),
  getConversations: () => api.get('/conversations')
};

export const groups = {
  create: (data) => api.post('/groups', data),
  getAll: () => api.get('/groups'),
  getMembers: (id) => api.get(`/groups/${id}/members`),
  addMember: (id, data) => api.post(`/groups/${id}/members`, data)
};

export const meetings = {
  create: (data) => api.post('/meetings', data),
  getAll: (groupId) => api.get('/meetings', { params: { group_id: groupId } })
};

export default api;
