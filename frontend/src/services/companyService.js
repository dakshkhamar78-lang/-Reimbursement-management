import api from './api.js';

const companyService = {
  /**
   * Get company details
   */
  async getCompany(companyId) {
    return await api.get(`/companies/${companyId}`);
  },

  /**
   * Update company settings
   */
  async updateCompany(companyId, companyData) {
    return await api.put(`/companies/${companyId}`, companyData);
  },

  /**
   * Get company members
   */
  async getCompanyMembers(companyId) {
    return await api.get(`/companies/${companyId}/members`);
  },

  /**
   * Invite member to company
   */
  async inviteMember(companyId, inviteData) {
    return await api.post(`/companies/${companyId}/invite`, inviteData);
  },
};

export default companyService;
