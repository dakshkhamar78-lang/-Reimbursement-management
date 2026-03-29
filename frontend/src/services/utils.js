// Utility functions for API calls

/**
 * Handle API response with standardized error handling
 * @param {Promise} promise - Axios promise
 * @returns {Promise} - Formatted response
 */
export const handleResponse = async (promise) => {
  try {
    const response = await promise;
    return {
      success: true,
      data: response.data.data,
      message: response.data.message || null,
    };
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.message || error.message || 'An error occurred',
      status: error.response?.status,
      details: error.response?.data,
    };
  }
};

/**
 * Format query parameters from object
 * @param {Object} params - Query parameters object
 * @returns {Object} - Formatted params
 */
export const formatParams = (params) => {
  const formatted = {};
  
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      formatted[key] = value;
    }
  });
  
  return formatted;
};

/**
 * Check if user has required role
 * @param {string[]} allowedRoles - Array of allowed roles
 * @param {Object} user - Current user object
 * @returns {boolean} - Access granted
 */
export const hasRole = (allowedRoles, user) => {
  if (!user) return false;
  return allowedRoles.includes(user.role);
};

/**
 * Check if user is admin
 * @param {Object} user - Current user object
 * @returns {boolean} - Is admin
 */
export const isAdmin = (user) => {
  return user?.role === 'admin';
};

/**
 * Check if user is manager
 * @param {Object} user - Current user object
 * @returns {boolean} - Is manager
 */
export const isManager = (user) => {
  return user?.role === 'manager';
};

/**
 * Debounce function for search inputs
 * @param {Function} func - Function to debounce
 * @param {number} wait - Wait time in ms
 * @returns {Function} - Debounced function
 */
export const debounce = (func, wait = 300) => {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};

/**
 * Format date for API requests
 * @param {Date|string} date - Date to format
 * @returns {string} - ISO date string
 */
export const formatDateForAPI = (date) => {
  if (!date) return '';
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toISOString().split('T')[0]; // YYYY-MM-DD
};

/**
 * Calculate pagination
 * @param {number} page - Current page (1-based)
 * @param {number} limit - Items per page
 * @param {number} total - Total items
 * @returns {Object} - Pagination info
 */
export const calculatePagination = (page, limit, total) => {
  const totalPages = Math.ceil(total / limit);
  const hasNext = page < totalPages;
  const hasPrev = page > 1;
  
  return {
    currentPage: page,
    totalPages,
    total,
    limit,
    hasNext,
    hasPrev,
    nextPage: hasNext ? page + 1 : null,
    prevPage: hasPrev ? page - 1 : null,
  };
};
