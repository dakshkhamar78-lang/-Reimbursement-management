import { useCallback } from 'react';
import useAnalyticsStore from '../store/useAnalyticsStore.js';

/**
 * Custom hook for analytics operations
 */
export const useAnalytics = () => {
  const {
    dashboardMetrics,
    categoryBreakdown,
    monthlyTrends,
    employeePerformance,
    departmentBreakdown,
    loading,
    error,
    lastFetched,
    fetchDashboard,
    fetchFullReport,
    fetchCategoryBreakdown,
    fetchMonthlyTrends,
    fetchEmployeePerformance,
    fetchDepartmentBreakdown,
    clearAnalytics,
    clearError,
  } = useAnalyticsStore();

  // Get growth rate from trends
  const getGrowthRate = useCallback(() => {
    if (monthlyTrends.length < 2) return 0;
    const latest = monthlyTrends[monthlyTrends.length - 1];
    const previous = monthlyTrends[monthlyTrends.length - 2];
    return previous.total > 0 
      ? (((latest.total - previous.total) / previous.total) * 100).toFixed(2)
      : 0;
  }, [monthlyTrends]);

  // Get top performers
  const getTopPerformers = useCallback((limit = 5) => {
    return employeePerformance.slice(0, limit);
  }, [employeePerformance]);

  return {
    // State
    dashboardMetrics,
    categoryBreakdown,
    monthlyTrends,
    employeePerformance,
    departmentBreakdown,
    loading,
    error,
    lastFetched,

    // Actions
    fetchDashboard,
    fetchFullReport,
    fetchCategoryBreakdown,
    fetchMonthlyTrends,
    fetchEmployeePerformance,
    fetchDepartmentBreakdown,
    clearAnalytics,
    clearError,

    // Computed
    getGrowthRate,
    getTopPerformers,
  };
};

export default useAnalytics;
