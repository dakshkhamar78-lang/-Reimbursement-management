import { create } from 'zustand';
import expenseService from '../services/expenseService.js';
import { formatParams } from './utils.js';

const useExpenseStore = create((set, get) => ({
  // State
  expenses: [],
  currentExpense: null,
  loading: false,
  error: null,
  pagination: {
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  },
  filters: {
    status: null,
    category: null,
    startDate: null,
    endDate: null,
    search: null,
  },

  // Actions
  setFilters: (newFilters) => set((state) => ({
    filters: { ...state.filters, ...newFilters },
    pagination: { ...state.pagination, page: 1 }, // Reset to first page
  })),

  resetFilters: () => set({
    filters: {
      status: null,
      category: null,
      startDate: null,
      endDate: null,
      search: null,
    },
    pagination: { page: 1, limit: 20, total: 0, totalPages: 0 },
  }),

  fetchExpenses: async (params = {}) => {
    set({ loading: true, error: null });
    try {
      const state = get();
      const queryParams = formatParams({
        ...state.filters,
        ...params,
        page: params.page || state.pagination.page,
        limit: params.limit || state.pagination.limit,
      });

      const response = await expenseService.getExpenses(queryParams);
      
      set({
        expenses: response.data.data.expenses,
        pagination: response.data.data.pagination,
        loading: false,
      });

      return response;
    } catch (error) {
      set({
        error: error.response?.data?.message || 'Failed to fetch expenses',
        loading: false,
      });
      throw error;
    }
  },

  fetchMyExpenses: async (params = {}) => {
    set({ loading: true, error: null });
    try {
      const response = await expenseService.getMyExpenses(params);
      set({
        expenses: response.data.data.expenses,
        loading: false,
      });
      return response;
    } catch (error) {
      set({
        error: error.response?.data?.message || 'Failed to fetch your expenses',
        loading: false,
      });
      throw error;
    }
  },

  fetchExpenseById: async (expenseId) => {
    set({ loading: true, error: null });
    try {
      const response = await expenseService.getExpense(expenseId);
      set({
        currentExpense: response.data.data.expense,
        loading: false,
      });
      return response;
    } catch (error) {
      set({
        error: error.response?.data?.message || 'Failed to fetch expense',
        loading: false,
      });
      throw error;
    }
  },

  createExpense: async (expenseData) => {
    set({ loading: true, error: null });
    try {
      const response = await expenseService.createExpense(expenseData);
      
      // Add to list optimistically
      set((state) => ({
        expenses: [response.data.data.expense, ...state.expenses],
        loading: false,
      }));

      return response;
    } catch (error) {
      set({
        error: error.response?.data?.message || 'Failed to create expense',
        loading: false,
      });
      throw error;
    }
  },

  updateExpense: async (expenseId, updateData) => {
    set({ loading: true, error: null });
    try {
      const response = await expenseService.updateExpense(expenseId, updateData);
      
      // Update in list optimistically
      set((state) => ({
        expenses: state.expenses.map(exp => 
          exp._id === expenseId ? response.data.data.expense : exp
        ),
        currentExpense: response.data.data.expense,
        loading: false,
      }));

      return response;
    } catch (error) {
      set({
        error: error.response?.data?.message || 'Failed to update expense',
        loading: false,
      });
      throw error;
    }
  },

  deleteExpense: async (expenseId) => {
    set({ loading: true, error: null });
    try {
      await expenseService.deleteExpense(expenseId);
      
      // Remove from list optimistically
      set((state) => ({
        expenses: state.expenses.filter(exp => exp._id !== expenseId),
        loading: false,
      }));
    } catch (error) {
      set({
        error: error.response?.data?.message || 'Failed to delete expense',
        loading: false,
      });
      throw error;
    }
  },

  uploadReceipt: async (expenseId, file) => {
    set({ loading: true, error: null });
    try {
      const response = await expenseService.uploadReceipt(expenseId, file);
      
      // Receipt uploaded - response contains { message, ocrData, receipt }
      // Just mark loading as done, expense will be refreshed separately if needed
      set({ loading: false });

      return response;
    } catch (error) {
      set({
        error: error.response?.data?.message || 'Failed to upload receipt',
        loading: false,
      });
      throw error;
    }
  },

  clearCurrentExpense: () => set({ currentExpense: null }),

  clearError: () => set({ error: null }),
}));

export default useExpenseStore;
