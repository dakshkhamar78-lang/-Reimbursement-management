import api from './api';

export const authService = {
  signup: async (userData) => {
    const response = await api.post('/auth/signup', userData);
    return response.data;
  },

  login: async (credentials) => {
    const response = await api.post('/auth/login', credentials);
    if (response.data.success) {
      localStorage.setItem('token', response.data.data.token);
      localStorage.setItem('refreshToken', response.data.data.refreshToken);
    }
    return response.data;
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('refreshToken');
  },

  getCurrentUser: async () => {
    const response = await api.get('/auth/me');
    return response.data;
  },

  updateProfile: async (profileData) => {
    const response = await api.put('/auth/me', profileData);
    return response.data;
  },

  changePassword: async (passwordData) => {
    const response = await api.put('/auth/change-password', passwordData);
    return response.data;
  },
};

export const expenseService = {
  getAll: async (params) => {
    const response = await api.get('/expenses', { params });
    return response.data;
  },

  getMyExpenses: async (params) => {
    const response = await api.get('/expenses/my', { params });
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/expenses/${id}`);
    return response.data;
  },

  create: async (expenseData) => {
    const response = await api.post('/expenses', expenseData);
    return response.data;
  },

  update: async (id, expenseData) => {
    const response = await api.put(`/expenses/${id}`, expenseData);
    return response.data;
  },

  delete: async (id) => {
    const response = await api.delete(`/expenses/${id}`);
    return response.data;
  },

  uploadReceipt: async (id, file) => {
    const formData = new FormData();
    formData.append('receipt', file);
    const response = await api.post(`/expenses/${id}/receipt`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  getCategories: async () => {
    const response = await api.get('/expenses/categories');
    return response.data;
  },
};

export const approvalService = {
  getPendingApprovals: async () => {
    const response = await api.get('/approvals/pending');
    return response.data;
  },

  decideOnApproval: async (expenseId, decision, comments) => {
    const response = await api.post(`/approvals/${expenseId}/decide`, {
      decision,
      comments,
    });
    return response.data;
  },

  getApprovalHistory: async (expenseId) => {
    const response = await api.get(`/approvals/${expenseId}/history`);
    return response.data;
  },

  createFlow: async (flowData) => {
    const response = await api.post('/approvals/flows', flowData);
    return response.data;
  },

  getFlows: async () => {
    const response = await api.get('/approvals/flows');
    return response.data;
  },

  updateFlow: async (id, flowData) => {
    const response = await api.put(`/approvals/flows/${id}`, flowData);
    return response.data;
  },

  deleteFlow: async (id) => {
    const response = await api.delete(`/approvals/flows/${id}`);
    return response.data;
  },
};

export const analyticsService = {
  getDashboard: async (params) => {
    const response = await api.get('/analytics/dashboard', { params });
    return response.data;
  },

  getCategoryBreakdown: async (params) => {
    const response = await api.get('/analytics/expenses/categories', { params });
    return response.data;
  },

  getMonthlyTrends: async (params) => {
    const response = await api.get('/analytics/expenses/trends', { params });
    return response.data;
  },

  getEmployeePerformance: async (params) => {
    const response = await api.get('/analytics/employees/performance', { params });
    return response.data;
  },

  getFullReport: async (params) => {
    const response = await api.get('/analytics/full-report', { params });
    return response.data;
  },
};

export const companyService = {
  getById: async (id) => {
    const response = await api.get(`/companies/${id}`);
    return response.data;
  },

  update: async (id, companyData) => {
    const response = await api.put(`/companies/${id}`, companyData);
    return response.data;
  },

  getMembers: async (id) => {
    const response = await api.get(`/companies/${id}/members`);
    return response.data;
  },

  inviteMember: async (id, inviteData) => {
    const response = await api.post(`/companies/${id}/invite`, inviteData);
    return response.data;
  },

  getRoles: async () => {
    const response = await api.get('/companies/roles');
    return response.data;
  },
};
