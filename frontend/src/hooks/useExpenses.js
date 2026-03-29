import { useCallback } from 'react';
import useExpenseStore from '../store/useExpenseStore.js';

/**
 * Custom hook for expense operations
 */
export const useExpenses = () => {
  const {
    expenses,
    currentExpense,
    loading,
    error,
    pagination,
    filters,
    setFilters,
    resetFilters,
    fetchExpenses,
    fetchMyExpenses,
    fetchExpenseById,
    createExpense,
    updateExpense,
    deleteExpense,
    uploadReceipt,
    clearCurrentExpense,
    clearError,
  } = useExpenseStore();

  // Memoized filtered expenses
  const getFilteredExpenses = useCallback(() => {
    return expenses;
  }, [expenses]);

  // Get expense statistics
  const getExpenseStats = useCallback(() => {
    const total = expenses.reduce((sum, exp) => sum + exp.amount, 0);
    const pending = expenses.filter(exp => exp.status === 'pending').length;
    const approved = expenses.filter(exp => exp.status === 'approved').length;
    const rejected = expenses.filter(exp => exp.status === 'rejected').length;

    return { total, pending, approved, rejected };
  }, [expenses]);

  return {
    // State
    expenses,
    currentExpense,
    loading,
    error,
    pagination,
    filters,

    // Actions
    setFilters,
    resetFilters,
    fetchExpenses,
    fetchMyExpenses,
    fetchExpenseById,
    createExpense,
    updateExpense,
    deleteExpense,
    uploadReceipt,
    clearCurrentExpense,
    clearError,

    // Computed
    getFilteredExpenses,
    getExpenseStats,
  };
};

export default useExpenses;
