import api from './api.js';

const analyticsService = {
  /**
   * Get dashboard metrics
   */
  async getDashboard(params = {}) {
    return await api.get('/analytics/dashboard', { params });
  },

  /**
   * Get full analytics report
   */
  async getFullReport(params = {}) {
    return await api.get('/analytics/full-report', { params });
  },

  /**
   * Get expense category breakdown
   */
  async getCategoryBreakdown(params = {}) {
    return await api.get('/analytics/expenses/categories', { params });
  },

  /**
   * Get monthly expense trends
   */
  async getExpenseTrends(params = {}) {
    return await api.get('/analytics/expenses/trends', { params });
  },

  /**
   * Get employee performance leaderboard
   */
  async getEmployeePerformance(params = {}) {
    return await api.get('/analytics/employees/performance', { params });
  },

  /**
   * Get approval rate trends
   */
  async getApprovalRateTrends(params = {}) {
    return await api.get('/analytics/approval-rates', { params });
  },

  /**
   * Get average approval time
   */
  async getAverageApprovalTime(params = {}) {
    return await api.get('/analytics/approval-time', { params });
  },

  /**
   * Get recent expenses
   */
  async getRecentExpenses(params = {}) {
    return await api.get('/analytics/recent-expenses', { params });
  },

  /**
   * Get department-wise breakdown
   */
  async getDepartmentBreakdown(params = {}) {
    return await api.get('/analytics/departments', { params });
  },
};

export default analyticsService;
