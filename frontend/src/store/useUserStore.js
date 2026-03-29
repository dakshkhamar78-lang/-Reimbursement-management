import { create } from 'zustand';
import userService from '../services/userService.js';

const useUserStore = create((set, get) => ({
  // State
  users: [],
  currentUser: null,
  stats: null,
  loading: false,
  error: null,
  pagination: {
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  },
  filters: {
    role: null,
    department: null,
    isActive: null,
    search: null,
  },

  // Actions
  setFilters: (newFilters) => set((state) => ({
    filters: { ...state.filters, ...newFilters },
    pagination: { ...state.pagination, page: 1 },
  })),

  resetFilters: () => set({
    filters: {
      role: null,
      department: null,
      isActive: null,
      search: null,
    },
    pagination: { page: 1, limit: 20, total: 0, totalPages: 0 },
  }),

  fetchUsers: async (params = {}) => {
    set({ loading: true, error: null });
    try {
      const state = get();
      const queryParams = {
        ...state.filters,
        ...params,
        page: params.page || state.pagination.page,
        limit: params.limit || state.pagination.limit,
      };

      const response = await userService.getUsers(queryParams);
      
      set({
        users: response.data.data.users,
        pagination: response.data.data.pagination,
        loading: false,
      });

      return response;
    } catch (error) {
      set({
        error: error.response?.data?.message || 'Failed to fetch users',
        loading: false,
      });
      throw error;
    }
  },

  fetchUserById: async (userId) => {
    set({ loading: true, error: null });
    try {
      const response = await userService.getUser(userId);
      set({
        currentUser: response.data.user,
        loading: false,
      });
      return response;
    } catch (error) {
      set({
        error: error.response?.data?.message || 'Failed to fetch user',
        loading: false,
      });
      throw error;
    }
  },

  createUser: async (userData) => {
    set({ loading: true, error: null });
    try {
      const response = await userService.createUser(userData);
      
      // Add to list optimistically
      set((state) => ({
        users: [response.data.user, ...state.users],
        loading: false,
      }));

      return response;
    } catch (error) {
      set({
        error: error.response?.data?.message || 'Failed to create user',
        loading: false,
      });
      throw error;
    }
  },

  updateUser: async (userId, updateData) => {
    set({ loading: true, error: null });
    try {
      const response = await userService.updateUser(userId, updateData);
      
      // Update in list optimistically
      set((state) => ({
        users: state.users.map(user => 
          user._id === userId ? response.data.user : user
        ),
        currentUser: response.data.user,
        loading: false,
      }));

      return response;
    } catch (error) {
      set({
        error: error.response?.data?.message || 'Failed to update user',
        loading: false,
      });
      throw error;
    }
  },

  deleteUser: async (userId) => {
    set({ loading: true, error: null });
    try {
      await userService.deleteUser(userId);
      
      // Remove from list optimistically
      set((state) => ({
        users: state.users.filter(user => user._id !== userId),
        loading: false,
      }));
    } catch (error) {
      set({
        error: error.response?.data?.message || 'Failed to delete user',
        loading: false,
      });
      throw error;
    }
  },

  inviteUser: async (inviteData) => {
    set({ loading: true, error: null });
    try {
      const response = await userService.inviteUser(inviteData);
      return response;
    } catch (error) {
      set({
        error: error.response?.data?.message || 'Failed to invite user',
        loading: false,
      });
      throw error;
    }
  },

  fetchUserStats: async () => {
    set({ loading: true, error: null });
    try {
      const response = await userService.getUserStats();
      set({
        stats: response.data.data,
        loading: false,
      });
      return response;
    } catch (error) {
      set({
        error: error.response?.data?.message || 'Failed to fetch user stats',
        loading: false,
      });
      throw error;
    }
  },

  clearCurrentUser: () => set({ currentUser: null }),

  clearError: () => set({ error: null }),
}));

export default useUserStore;
