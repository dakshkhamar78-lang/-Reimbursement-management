import { useEffect, useCallback } from 'react';
import useAuthStore from '../store/useAuthStore.js';

/**
 * Custom hook for authentication operations
 * Provides wrapper functions and computed values
 */
export const useAuth = () => {
  const {
    user,
    company,
    token,
    isAuthenticated,
    loading,
    error,
    login,
    signup,
    logout,
    fetchCurrentUser,
    updateProfile,
    clearError,
  } = useAuthStore();

  // Check if user has specific role
  const hasRole = useCallback((roles) => {
    if (!user) return false;
    return Array.isArray(roles) ? roles.includes(user.role) : user.role === roles;
  }, [user]);

  // Check if user is admin
  const isAdmin = hasRole('admin');

  // Check if user is manager
  const isManager = hasRole(['admin', 'manager']);

  // Auto-fetch current user on mount if authenticated
  useEffect(() => {
    if (token && !user) {
      fetchCurrentUser();
    }
  }, [token, user, fetchCurrentUser]);

  return {
    // State
    user,
    company,
    token,
    isAuthenticated,
    loading,
    error,

    // Actions
    login,
    signup,
    logout,
    fetchCurrentUser,
    updateProfile,
    clearError,

    // Computed
    hasRole,
    isAdmin,
    isManager,
  };
};

export default useAuth;
