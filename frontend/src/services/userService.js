import api from './api.js';

const userService = {
  /**
   * Get all users with pagination and filters
   */
  async getUsers(params = {}) {
    return await api.get('/users', { params });
  },

  /**
   * Get single user by ID
   */
  async getUser(userId) {
    return await api.get(`/users/${userId}`);
  },

  /**
   * Create new user
   */
  async createUser(userData) {
    return await api.post('/users', userData);
  },

  /**
   * Update user
   */
  async updateUser(userId, userData) {
    return await api.put(`/users/${userId}`, userData);
  },

  /**
   * Delete user (soft delete)
   */
  async deleteUser(userId) {
    return await api.delete(`/users/${userId}`);
  },

  /**
   * Get user statistics
   */
  async getUserStats() {
    return await api.get('/users/stats');
  },

  /**
   * Invite user by email
   */
  async inviteUser(inviteData) {
    return await api.post('/users/invite', inviteData);
  },
};

export default userService;
