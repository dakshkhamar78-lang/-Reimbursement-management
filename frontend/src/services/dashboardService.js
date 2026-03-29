import api from './api';

export const dashboardService = {
  // Get dashboard statistics
  getStats: async (params = {}) => {
    const queryParams = new URLSearchParams(params).toString();
    const response = await api.get(`/dashboard/stats${queryParams ? `?${queryParams}` : ''}`);
    return response.data;
  },

  // Get pending approvals
  getPendingApprovals: async () => {
    const response = await api.get('/dashboard/pending');
    return response.data;
  },

  // Get recent activity
  getRecentActivity: async (limit = 20) => {
    const response = await api.get(`/dashboard/activity?limit=${limit}`);
    return response.data;
  },

  // Get approval rules
  getApprovalRules: async () => {
    const response = await api.get('/dashboard/approval-rules');
    return response.data;
  },

  // Get manager hierarchy
  getHierarchy: async () => {
    const response = await api.get('/dashboard/hierarchy');
    return response.data;
  },

  // Get exchange rates
  getExchangeRates: async (baseCurrency = 'USD') => {
    const response = await api.get(`/dashboard/exchange-rates?base=${baseCurrency}`);
    return response.data;
  },

  // Quick approve expense
  quickApprove: async (expenseId) => {
    const response = await api.post(`/expenses/${expenseId}/approve`, {
      comment: 'Quick approved from dashboard'
    });
    return response.data;
  },

  // Quick reject expense
  quickReject: async (expenseId, comment = 'Rejected from dashboard') => {
    const response = await api.post(`/expenses/${expenseId}/reject`, {
      comment
    });
    return response.data;
  },

  // Get category breakdown
  getCategoryBreakdown: async (params = {}) => {
    const queryParams = new URLSearchParams(params).toString();
    const response = await api.get(`/analytics/expenses/categories${queryParams ? `?${queryParams}` : ''}`);
    return response.data;
  },

  // Get monthly trends
  getMonthlyTrends: async (params = {}) => {
    const queryParams = new URLSearchParams(params).toString();
    const response = await api.get(`/analytics/expenses/trends${queryParams ? `?${queryParams}` : ''}`);
    return response.data;
  },

  // Get employee performance
  getEmployeePerformance: async (params = {}) => {
    const queryParams = new URLSearchParams(params).toString();
    const response = await api.get(`/analytics/employees/performance${queryParams ? `?${queryParams}` : ''}`);
    return response.data;
  }
};
