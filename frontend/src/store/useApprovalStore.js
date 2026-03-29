import { create } from 'zustand';
import approvalService from '../services/approvalService.js';
import useExpenseStore from './useExpenseStore.js';
import useAnalyticsStore from './useAnalyticsStore.js';

const useApprovalStore = create((set, get) => ({
  // State
  pendingApprovals: [],
  approvalHistory: [],
  loading: false,
  error: null,
  stats: null,
  flows: [],
  pagination: null,

  // Actions
  fetchPendingApprovals: async (params = {}) => {
    set({ loading: true, error: null });
    try {
      console.log('🔄 Store: Fetching pending approvals...');
      const response = await approvalService.getPendingApprovals(params);
      console.log('📡 Store: Raw API response:', response.data);
      
      const { expenses = [], count = 0, pagination = null } = response.data.data || {};
      
      console.log('✅ Store: Parsed approvals:', expenses);
      console.log('📊 Store: Count:', count);

      set({
        pendingApprovals: expenses,
        pagination,
        stats: { pending: count },
        loading: false,
      });
      return response;
    } catch (error) {
      console.error('❌ Store: Fetch error:', error);
      set({
        error: error.response?.data?.message || error.message || 'Failed to fetch pending approvals',
        loading: false,
      });
      throw error;
    }
  },

  fetchApprovalHistory: async (params = {}) => {
    set({ loading: true, error: null });
    try {
      const response = await approvalService.getApprovalHistory(params);
      set({
        approvalHistory: response.data.data.history || [],
        loading: false,
      });
      return response;
    } catch (error) {
      set({
        error: error.response?.data?.message || 'Failed to fetch approval history',
        loading: false,
      });
      throw error;
    }
  },

  makeDecision: async (expenseId, decisionData) => {
    set({ loading: true, error: null });
    try {
      console.log('🔄 Store: Making decision for expense:', expenseId, decisionData);
      const response = await approvalService.makeDecision(expenseId, decisionData);
      console.log('✅ Store: Decision response:', response.data);

      // Remove from pending list optimistically
      set((state) => ({
        pendingApprovals: state.pendingApprovals.filter(app => app._id !== expenseId),
        loading: false,
      }));

      // Refresh dependent stores so dashboard/expense list/analytics update immediately
      get().fetchPendingApprovals();
      useExpenseStore.getState().fetchExpenses({ limit: 100 });
      useAnalyticsStore.getState().fetchDashboard({
        startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
        endDate: new Date(),
      });

      return response;
    } catch (error) {
      console.error('❌ Store: Decision error:', error);
      set({
        error: error.response?.data?.message || 'Failed to make decision',
        loading: false,
      });
      throw error;
    }
  },

  fetchApprovalStats: async () => {
    set({ loading: true, error: null });
    try {
      const response = await approvalService.getApprovalStats();
      set({
        stats: response.data.data,
        loading: false,
      });
      return response;
    } catch (error) {
      set({
        error: error.response?.data?.message || 'Failed to fetch approval stats',
        loading: false,
      });
      throw error;
    }
  },

  fetchApprovalFlows: async () => {
    set({ loading: true, error: null });
    try {
      const response = await approvalService.getApprovalFlows();
      set({
        flows: response.data.data.flows || [],
        loading: false,
      });
      return response;
    } catch (error) {
      set({
        error: error.response?.data?.message || 'Failed to fetch approval flows',
        loading: false,
      });
      throw error;
    }
  },

  createApprovalFlow: async (flowData) => {
    set({ loading: true, error: null });
    try {
      const response = await approvalService.createApprovalFlow(flowData);

      // Add to flows list
      set((state) => ({
        flows: [...state.flows, response.data.flow],
        loading: false,
      }));

      return response;
    } catch (error) {
      set({
        error: error.response?.data?.message || 'Failed to create approval flow',
        loading: false,
      });
      throw error;
    }
  },

  updateApprovalFlow: async (flowId, flowData) => {
    set({ loading: true, error: null });
    try {
      const response = await approvalService.updateApprovalFlow(flowId, flowData);

      // Update in flows list
      set((state) => ({
        flows: state.flows.map(flow =>
          flow._id === flowId ? response.data.flow : flow
        ),
        loading: false,
      }));

      return response;
    } catch (error) {
      set({
        error: error.response?.data?.message || 'Failed to update approval flow',
        loading: false,
      });
      throw error;
    }
  },

  deleteApprovalFlow: async (flowId) => {
    set({ loading: true, error: null });
    try {
      await approvalService.deleteApprovalFlow(flowId);

      // Remove from flows list
      set((state) => ({
        flows: state.flows.filter(flow => flow._id !== flowId),
        loading: false,
      }));
    } catch (error) {
      set({
        error: error.response?.data?.message || 'Failed to delete approval flow',
        loading: false,
      });
      throw error;
    }
  },

  clearError: () => set({ error: null }),
}));

export default useApprovalStore;
