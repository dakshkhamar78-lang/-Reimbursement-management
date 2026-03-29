import { create } from 'zustand';
import { authService } from '../services';

const extractErrorMessage = (error, fallback) => {
  const responseData = error?.response?.data;
  if (typeof responseData === 'string' && responseData.trim()) {
    return responseData;
  }
  if (responseData?.message) {
    return responseData.message;
  }
  if (Array.isArray(responseData?.errors) && responseData.errors.length > 0) {
    return responseData.errors[0]?.message || fallback;
  }
  return error?.message || fallback;
};

const useAuthStore = create((set, get) => ({
  user: null,
  company: null,
  token: localStorage.getItem('token'),
  isAuthenticated: !!localStorage.getItem('token'),
  loading: false,
  error: null,

  // Login action
  login: async (credentials) => {
    set({ loading: true, error: null });
    try {
      const response = await authService.login(credentials);
      set({
        user: response.data.user,
        token: response.data.token,
        isAuthenticated: true,
        loading: false,
      });
      return response;
    } catch (error) {
      set({
        error: extractErrorMessage(error, 'Login failed'),
        loading: false,
      });
      throw error;
    }
  },

  // Signup action
  signup: async (userData) => {
    set({ loading: true, error: null });
    try {
      const response = await authService.signup(userData);
      set({
        user: response.data.user,
        company: response.data.company,
        token: response.data.token,
        isAuthenticated: true,
        loading: false,
      });
      return response;
    } catch (error) {
      set({
        error: extractErrorMessage(error, 'Signup failed'),
        loading: false,
      });
      throw error;
    }
  },

  // Logout action
  logout: () => {
    authService.logout();
    set({
      user: null,
      company: null,
      token: null,
      isAuthenticated: false,
      error: null,
    });
  },

  // Fetch current user
  fetchCurrentUser: async () => {
    try {
      const response = await authService.getCurrentUser();
      set({
        user: response.data.user,
        company: response.data.company,
      });
    } catch (error) {
      console.error('Failed to fetch current user:', error);
    }
  },

  // Update profile
  updateProfile: async (profileData) => {
    try {
      const response = await authService.updateProfile(profileData);
      set({ user: response.data });
      return response;
    } catch (error) {
      throw error;
    }
  },

  // Clear error
  clearError: () => set({ error: null }),
}));

export default useAuthStore;
