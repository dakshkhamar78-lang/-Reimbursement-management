import { create } from 'zustand';
import analyticsService from '../services/analyticsService.js';

const useAnalyticsStore = create((set, get) => ({
  // State
  dashboardMetrics: null,
  categoryBreakdown: [],
  monthlyTrends: [],
  employeePerformance: [],
  approvalRates: [],
  recentExpenses: [],
  departmentBreakdown: [],
  loading: false,
  error: null,
  lastFetched: null,

  // Actions
  fetchDashboard: async (params = {}) => {
    set({ loading: true, error: null });
    try {
      const response = await analyticsService.getDashboard(params);
      console.log('📊 Dashboard API response:', response.data);
      
      // Backend returns { success: true, data: { totalExpenses, pendingCount, ... } }
      const metricsData = response.data?.data || response.data;
      
      console.log('✅ Setting dashboardMetrics to:', metricsData);
      
      set({
        dashboardMetrics: metricsData,
        lastFetched: new Date(),
        loading: false,
      });
      return response;
    } catch (error) {
      console.error('❌ Dashboard fetch error:', error);
      set({
        error: error.response?.data?.message || 'Failed to fetch dashboard metrics',
        loading: false,
      });
      throw error;
    }
  },

  fetchFullReport: async (params = {}) => {
    set({ loading: true, error: null });
    try {
      const response = await analyticsService.getFullReport(params);
      console.log('📈 Full report API response:', response.data);
      
      // Backend returns { success: true, data: { overview, categories, ... } }
      const reportData = response.data.data || response.data;
      
      set({
        dashboardMetrics: reportData.overview,
        categoryBreakdown: reportData.categories || [],
        monthlyTrends: reportData.trends || [],
        employeePerformance: reportData.employees || [],
        approvalRates: reportData.approvalRates || [],
        recentExpenses: reportData.recent || [],
        lastFetched: new Date(),
        loading: false,
      });
      
      return response;
    } catch (error) {
      console.error('❌ Full report fetch error:', error);
      set({
        error: error.response?.data?.message || 'Failed to fetch full report',
        loading: false,
      });
      throw error;
    }
  },

  fetchCategoryBreakdown: async (params = {}) => {
    set({ loading: true, error: null });
    try {
      const response = await analyticsService.getCategoryBreakdown(params);
      set({
        categoryBreakdown: response.data.data.breakdown || [],
        loading: false,
      });
      return response;
    } catch (error) {
      set({
        error: error.response?.data?.message || 'Failed to fetch category breakdown',
        loading: false,
      });
      throw error;
    }
  },

  fetchMonthlyTrends: async (params = {}) => {
    set({ loading: true, error: null });
    try {
      const response = await analyticsService.getExpenseTrends(params);
      set({
        monthlyTrends: response.data.data.trends || [],
        loading: false,
      });
      return response;
    } catch (error) {
      set({
        error: error.response?.data?.message || 'Failed to fetch monthly trends',
        loading: false,
      });
      throw error;
    }
  },

  fetchEmployeePerformance: async (params = {}) => {
    set({ loading: true, error: null });
    try {
      const response = await analyticsService.getEmployeePerformance(params);
      set({
        employeePerformance: response.data.data.performance || [],
        loading: false,
      });
      return response;
    } catch (error) {
      set({
        error: error.response?.data?.message || 'Failed to fetch employee performance',
        loading: false,
      });
      throw error;
    }
  },

  fetchDepartmentBreakdown: async (params = {}) => {
    set({ loading: true, error: null });
    try {
      const response = await analyticsService.getDepartmentBreakdown(params);
      set({
        departmentBreakdown: response.data.breakdown || [],
        loading: false,
      });
      return response;
    } catch (error) {
      set({
        error: error.response?.data?.message || 'Failed to fetch department breakdown',
        loading: false,
      });
      throw error;
    }
  },

  clearAnalytics: () => set({
    dashboardMetrics: null,
    categoryBreakdown: [],
    monthlyTrends: [],
    employeePerformance: [],
    approvalRates: [],
    recentExpenses: [],
    departmentBreakdown: [],
    lastFetched: null,
  }),

  clearError: () => set({ error: null }),
}));

export default useAnalyticsStore;
