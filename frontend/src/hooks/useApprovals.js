import { useCallback } from 'react';
import useApprovalStore from '../store/useApprovalStore.js';

/**
 * Custom hook for approval operations
 */
export const useApprovals = () => {
  const {
    pendingApprovals,
    approvalHistory,
    loading,
    error,
    stats,
    flows,
    fetchPendingApprovals,
    fetchApprovalHistory,
    makeDecision,
    fetchApprovalStats,
    fetchApprovalFlows,
    createApprovalFlow,
    updateApprovalFlow,
    deleteApprovalFlow,
    clearError,
  } = useApprovalStore();

  // Get pending count
  const getPendingCount = useCallback(() => {
    return pendingApprovals?.length || 0;
  }, [pendingApprovals]);

  return {
    // State
    pendingApprovals: pendingApprovals || [],
    approvalHistory: approvalHistory || [],
    loading,
    error,
    stats,
    flows: flows || [],

    // Actions
    fetchPendingApprovals,
    fetchApprovalHistory,
    makeDecision,
    fetchApprovalStats,
    fetchApprovalFlows,
    createApprovalFlow,
    updateApprovalFlow,
    deleteApprovalFlow,
    clearError,

    // Computed
    getPendingCount,
  };
};

export default useApprovals;
