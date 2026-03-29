import axios from 'axios';

// Prefer configured API URL; otherwise use same-origin /api (Vite proxy in dev).
const API_URL = import.meta.env.VITE_API_URL || '/api';

console.log('🔗 API URL:', API_URL);

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000, // 30 second timeout
});

// Request interceptor to add auth token + logging
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    // Log request in development
    if (import.meta.env.DEV) {
      console.log('📡 API Request:', {
        method: config.method?.toUpperCase(),
        url: config.url,
        params: config.params,
        data: config.data ? JSON.stringify(config.data).slice(0, 200) : null,
      });
    }
    
    return config;
  },
  (error) => {
    console.error('❌ Request error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor for error handling with detailed logging
api.interceptors.response.use(
  (response) => {
    // Log successful response in development
    if (import.meta.env.DEV && response.config.method !== 'get') {
      console.log('✅ API Response:', {
        status: response.status,
        url: response.config.url,
        data: response.data ? JSON.stringify(response.data).slice(0, 200) : null,
      });
    }
    return response;
  },
  async (error) => {
    // Log detailed error information
    console.error('❌ API Error:', {
      url: error.config?.url,
      method: error.config?.method,
      status: error.response?.status,
      message: error.message,
      code: error.code,
      data: error.response?.data,
    });

    // Handle specific error codes
    if (error.response?.status === 401) {
      // Token expired or invalid
      console.warn('⚠️ Token expired - clearing auth data');
      localStorage.removeItem('token');
      localStorage.removeItem('refreshToken');
      window.location.href = '/login';
    } else if (error.response?.status === 403) {
      // Forbidden - insufficient permissions
      console.warn('⛔ Access denied - insufficient permissions');
      if (window.showForbiddenError) {
        window.showForbiddenError();
      }
    } else if (error.response?.status === 404) {
      // Not found
      console.warn('🔍 Resource not found');
    } else if (error.response?.status === 500) {
      // Server error
      console.error('💥 Server error - please try again later');
    } else if (error.code === 'ECONNREFUSED' || error.code === 'ERR_NETWORK') {
      // Backend server not reachable
      console.error('❌ Cannot connect to backend server at:', API_URL);
      console.error('Make sure the backend server is running on http://localhost:4000');
      
      // Show user-friendly error
      if (window.showBackendError) {
        window.showBackendError();
      }
    }
    
    return Promise.reject(error);
  }
);

// Test connection function
export const testConnection = async () => {
  try {
    const response = await api.get('/health');
    console.log('✅ Backend connection successful:', response.data);
    return { success: true };
  } catch (error) {
    console.error('❌ Backend connection failed:', error.message);
    return { 
      success: false, 
      error: error.code === 'ECONNREFUSED' 
        ? 'Cannot connect to server. Please ensure the backend is running on port 4000.'
        : error.message 
    };
  }
};

export default api;
