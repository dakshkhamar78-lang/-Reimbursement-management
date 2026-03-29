import { useState, useEffect, useCallback } from 'react';
import { dashboardService } from '../services/dashboardService';

export const useDashboard = () => {
  const [stats, setStats] = useState(null);
  const [pendingApprovals, setPendingApprovals] = useState([]);
  const [recentActivity, setRecentActivity] = useState([]);
  const [approvalRules, setApprovalRules] = useState([]);
  const [hierarchy, setHierarchy] = useState([]);
  const [exchangeRates, setExchangeRates] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch dashboard stats
  const fetchStats = useCallback(async (params = {}) => {
    try {
      setIsLoading(true);
      const response = await dashboardService.getStats(params);
      setStats(response.data);
    } catch (err) {
      setError(err.message);
      console.error('Failed to fetch dashboard stats:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Fetch pending approvals
  const fetchPendingApprovals = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await dashboardService.getPendingApprovals();
      setPendingApprovals(response.data);
    } catch (err) {
      setError(err.message);
      console.error('Failed to fetch pending approvals:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Fetch recent activity
  const fetchRecentActivity = useCallback(async (limit = 20) => {
    try {
      setIsLoading(true);
      const response = await dashboardService.getRecentActivity(limit);
      setRecentActivity(response.data);
    } catch (err) {
      setError(err.message);
      console.error('Failed to fetch recent activity:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Fetch approval rules
  const fetchApprovalRules = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await dashboardService.getApprovalRules();
      setApprovalRules(response.data);
    } catch (err) {
      setError(err.message);
      console.error('Failed to fetch approval rules:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Fetch manager hierarchy
  const fetchHierarchy = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await dashboardService.getHierarchy();
      setHierarchy(response.data);
    } catch (err) {
      setError(err.message);
      console.error('Failed to fetch hierarchy:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Fetch exchange rates
  const fetchExchangeRates = useCallback(async (baseCurrency = 'USD') => {
    try {
      setIsLoading(true);
      const response = await dashboardService.getExchangeRates(baseCurrency);
      setExchangeRates(response.data);
    } catch (err) {
      setError(err.message);
      console.error('Failed to fetch exchange rates:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Quick approve action
  const quickApprove = useCallback(async (expenseId) => {
    try {
      await dashboardService.quickApprove(expenseId);
      // Refresh pending approvals
      await fetchPendingApprovals();
      await fetchRecentActivity();
    } catch (err) {
      setError(err.message);
      console.error('Failed to approve expense:', err);
    }
  }, [fetchPendingApprovals, fetchRecentActivity]);

  // Quick reject action
  const quickReject = useCallback(async (expenseId, comment) => {
    try {
      await dashboardService.quickReject(expenseId, comment);
      // Refresh pending approvals
      await fetchPendingApprovals();
      await fetchRecentActivity();
    } catch (err) {
      setError(err.message);
      console.error('Failed to reject expense:', err);
    }
  }, [fetchPendingApprovals, fetchRecentActivity]);

  // Load all dashboard data
  const loadDashboardData = useCallback(async (params = {}) => {
    try {
      setIsLoading(true);
      await Promise.all([
        fetchStats(params),
        fetchPendingApprovals(),
        fetchRecentActivity(),
        fetchApprovalRules()
      ]);
    } catch (err) {
      setError(err.message);
      console.error('Failed to load dashboard data:', err);
    } finally {
      setIsLoading(false);
    }
  }, [fetchStats, fetchPendingApprovals, fetchRecentActivity, fetchApprovalRules]);

  // Clear error
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    // Data
    stats,
    pendingApprovals,
    recentActivity,
    approvalRules,
    hierarchy,
    exchangeRates,
    
    // State
    isLoading,
    error,
    
    // Actions
    fetchStats,
    fetchPendingApprovals,
    fetchRecentActivity,
    fetchApprovalRules,
    fetchHierarchy,
    fetchExchangeRates,
    quickApprove,
    quickReject,
    loadDashboardData,
    clearError
  };
};
