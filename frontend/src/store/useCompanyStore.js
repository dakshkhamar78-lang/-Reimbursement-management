import { create } from 'zustand';
import companyService from '../services/companyService.js';

const useCompanyStore = create((set, get) => ({
  // State
  company: null,
  members: [],
  loading: false,
  error: null,

  // Actions
  fetchCompany: async (companyId) => {
    set({ loading: true, error: null });
    try {
      const response = await companyService.getCompany(companyId);
      set({
        company: response.data.company,
        loading: false,
      });
      return response;
    } catch (error) {
      set({
        error: error.response?.data?.message || 'Failed to fetch company',
        loading: false,
      });
      throw error;
    }
  },

  updateCompany: async (companyId, companyData) => {
    set({ loading: true, error: null });
    try {
      const response = await companyService.updateCompany(companyId, companyData);
      set({
        company: response.data.company,
        loading: false,
      });
      return response;
    } catch (error) {
      set({
        error: error.response?.data?.message || 'Failed to update company',
        loading: false,
      });
      throw error;
    }
  },

  fetchMembers: async (companyId) => {
    set({ loading: true, error: null });
    try {
      const response = await companyService.getCompanyMembers(companyId);
      set({
        members: response.data.members || [],
        loading: false,
      });
      return response;
    } catch (error) {
      set({
        error: error.response?.data?.message || 'Failed to fetch company members',
        loading: false,
      });
      throw error;
    }
  },

  inviteMember: async (companyId, inviteData) => {
    set({ loading: true, error: null });
    try {
      const response = await companyService.inviteMember(companyId, inviteData);
      return response;
    } catch (error) {
      set({
        error: error.response?.data?.message || 'Failed to invite member',
        loading: false,
      });
      throw error;
    }
  },

  clearCompany: () => set({ company: null, members: [] }),

  clearError: () => set({ error: null }),
}));

export default useCompanyStore;
