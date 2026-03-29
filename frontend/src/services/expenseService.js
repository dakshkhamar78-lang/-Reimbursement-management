import api from './api';

const expenseService = {
  getExpenses: async (params) => {
    const response = await api.get('/expenses', { params });
    return response;
  },

  getMyExpenses: async (params) => {
    const response = await api.get('/expenses/my', { params });
    return response;
  },

  getExpense: async (id) => {
    const response = await api.get(`/expenses/${id}`);
    return response;
  },

  createExpense: async (expenseData) => {
    const response = await api.post('/expenses', expenseData);
    return response;
  },

  updateExpense: async (id, expenseData) => {
    const response = await api.put(`/expenses/${id}`, expenseData);
    return response;
  },

  deleteExpense: async (id) => {
    const response = await api.delete(`/expenses/${id}`);
    return response;
  },

  uploadReceipt: async (id, file) => {
    const formData = new FormData();
    formData.append('receipt', file);
    const response = await api.post(`/expenses/${id}/receipt`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response;
  },

  getCategories: async () => {
    const response = await api.get('/expenses/categories');
    return response;
  },
};

export default expenseService;
