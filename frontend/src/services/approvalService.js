import api from './api.js';

const approvalService = {
  /**
   * Get pending approvals for current user
   */
  async getPendingApprovals(params = {}) {
    return await api.get('/expenses/pending', { params });
  },

  /**
   * Get approval history
   */
  async getApprovalHistory(params = {}) {
    return await api.get('/approvals/history', { params });
  },

  /**
   * Make approval decision (approve/reject)
   */
  async makeDecision(expenseId, decisionData) {
    const decision = (decisionData?.decision || '').toLowerCase();

    if (decision === 'approved') {
      return await api.put(`/expenses/${expenseId}/approve`, {
        comments: decisionData?.comments || '',
      });
    }

    if (decision === 'rejected') {
      return await api.put(`/expenses/${expenseId}/reject`, {
        comments: decisionData?.comments || '',
      });
    }

    throw new Error('Invalid decision. Use "approved" or "rejected".');
  },

  /**
   * Get approval statistics
   */
  async getApprovalStats() {
    return await api.get('/approvals/stats');
  },

  /**
   * Create approval flow
   */
  async createApprovalFlow(flowData) {
    return await api.post('/approvals/flows', flowData);
  },

  /**
   * Get all approval flows
   */
  async getApprovalFlows() {
    return await api.get('/approvals/flows');
  },

  /**
   * Update approval flow
   */
  async updateApprovalFlow(flowId, flowData) {
    return await api.put(`/approvals/flows/${flowId}`, flowData);
  },

  /**
   * Delete approval flow
   */
  async deleteApprovalFlow(flowId) {
    return await api.delete(`/approvals/flows/${flowId}`);
  },
};

export default approvalService;
