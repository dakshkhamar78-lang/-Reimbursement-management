/**
 * Store utility functions
 */

/**
 * Format params by removing null/undefined values
 * @param {Object} params - Parameters object
 * @returns {Object} Cleaned parameters
 */
export const formatParams = (params) => {
  const cleaned = {};
  Object.entries(params).forEach(([key, value]) => {
    if (value !== null && value !== undefined && value !== '') {
      cleaned[key] = value;
    }
  });
  return cleaned;
};

/**
 * Handle API response
 * @param {Object} response - API response
 * @returns {Object} Data from response
 */
export const handleResponse = (response) => {
  if (response.data?.success) {
    return response.data;
  }
  throw new Error(response.data?.message || 'Request failed');
};
