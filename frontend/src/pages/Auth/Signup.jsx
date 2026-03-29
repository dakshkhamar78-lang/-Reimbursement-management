import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api, { testConnection } from '../../services/api';

const Signup = () => {
  const navigate = useNavigate();
  const backendLabel = import.meta.env.VITE_API_URL || '/api';
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    companyName: '',
    countryCode: 'US',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [connectionStatus, setConnectionStatus] = useState('checking'); // 'checking' | 'connected' | 'disconnected'

  // Check backend connection on mount
  useEffect(() => {
    const checkConnection = async () => {
      console.log('🔍 Checking backend connection...');
      const result = await testConnection();
      
      if (result.success) {
        console.log('✅ Backend is reachable');
        setConnectionStatus('connected');
      } else {
        console.error('❌ Backend is not reachable:', result.error);
        setConnectionStatus('disconnected');
        setError(result.error);
      }
    };

    checkConnection();
  }, []);

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    // Validate required fields
    if (!formData.firstName || !formData.lastName || !formData.email || !formData.password || !formData.companyName) {
      setError('Please fill in all required fields');
      setLoading(false);
      return;
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      setError('Please enter a valid email address');
      setLoading(false);
      return;
    }

    // Validate password length
    if (formData.password.length < 8) {
      setError('Password must be at least 8 characters');
      setLoading(false);
      return;
    }

    try {
      // Prepare data for API - ensure field names match backend expectations
      const signupData = {
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        password: formData.password,
        companyName: formData.companyName,
        country: formData.countryCode, // Send as 'country' to match backend
      };

      console.log('📤 Sending signup request:', signupData);

      // Use shared API client so dev proxy/env config is applied consistently.
      const response = await api.post('/auth/signup', signupData);

      console.log('📥 Signup response:', response.data);

      if (response.data.success) {
        // Store tokens in localStorage
        localStorage.setItem('token', response.data.data.token);
        localStorage.setItem('refreshToken', response.data.data.refreshToken);
        localStorage.setItem('user', JSON.stringify(response.data.data.user));
        localStorage.setItem('company', JSON.stringify(response.data.data.company));

        console.log('✅ Signup successful! Redirecting to dashboard...');
        // Redirect to dashboard
        navigate('/dashboard');
      }
    } catch (err) {
      console.error('❌ Signup error:', err);
      
      // Extract meaningful error message
      let errorMessage = 'Failed to create account. Please try again.';
      
      if (err.response) {
        // Backend responded with error
        console.error('Backend error response:', err.response.data);
        errorMessage = err.response.data.message || errorMessage;
        
        // If validation errors, show first error
        if (err.response.data.errors && err.response.data.errors.length > 0) {
          errorMessage = err.response.data.errors[0].message;
        }
      } else if (err.request) {
        // Request was made but no response (server down)
        console.error('No response received. Is the backend running?');
        errorMessage = `Cannot connect to backend API (${backendLabel}). Please ensure backend server is running.`;
      }
      
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      {/* Connection Status Banner */}
      {connectionStatus === 'disconnected' && (
        <div className="fixed top-0 left-0 right-0 bg-red-500/90 backdrop-blur-sm text-slate-800 px-6 py-3 z-50 shadow-lg">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div>
              <strong className="font-bold">⚠️ Backend Not Connected</strong>
              <p className="text-sm mt-1">The frontend cannot reach the backend API at {backendLabel}</p>
            </div>
            <button
              onClick={() => window.location.reload()}
              className="bg-white/20 hover:bg-white/30 px-4 py-2 rounded-lg text-sm font-medium transition"
            >
              Retry Connection
            </button>
          </div>
        </div>
      )}

      {connectionStatus === 'connected' && (
        <div className="fixed top-0 left-0 right-0 bg-green-500/90 backdrop-blur-sm text-slate-800 px-6 py-2 z-50 shadow-lg">
          <div className="max-w-7xl mx-auto flex items-center justify-center">
            <span className="text-sm">✅ Backend Connected - API reachable at {backendLabel}</span>
          </div>
        </div>
      )}

      {/* Animated Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-float" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-secondary rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-float animation-delay-2000" />
      </div>

      <div className="glass-panel w-full max-w-lg p-8 relative z-10">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold gradient-text mb-2">
            Create Account
          </h1>
          <p className="text-slate-600">
            Start managing reimbursements today
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="bg-red-500/20 border border-red-500 text-red-200 px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-2">
                First Name *
              </label>
              <input
                type="text"
                name="firstName"
                value={formData.firstName}
                onChange={handleChange}
                className="glass-input"
                placeholder="John"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-2">
                Last Name *
              </label>
              <input
                type="text"
                name="lastName"
                value={formData.lastName}
                onChange={handleChange}
                className="glass-input"
                placeholder="Doe"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-600 mb-2">
              Email *
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className="glass-input"
              placeholder="you@example.com"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-600 mb-2">
              Password *
            </label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              className="glass-input"
              placeholder="••••••••"
              minLength={8}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-600 mb-2">
              Company Name *
            </label>
            <input
              type="text"
              name="companyName"
              value={formData.companyName}
              onChange={handleChange}
              className="glass-input"
              placeholder="Acme Inc."
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-600 mb-2">
              Country Code *
            </label>
            <select
              name="countryCode"
              value={formData.countryCode}
              onChange={handleChange}
              className="glass-input"
            >
              <option value="US">United States (US)</option>
              <option value="GB">United Kingdom (GB)</option>
              <option value="CA">Canada (CA)</option>
              <option value="DE">Germany (DE)</option>
              <option value="FR">France (FR)</option>
              <option value="IN">India (IN)</option>
              <option value="AU">Australia (AU)</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full glass-button py-3 mt-6 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <p className="mt-6 text-center text-slate-600">
          Already have an account?{' '}
          <Link to="/login" className="text-primary hover:text-primary-light font-medium">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Signup;
