import React, { Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import useAuthStore from './store/useAuthStore';
import ErrorBoundary from './components/ErrorBoundary';

// Lazy load pages for performance
import Login from './pages/Auth/Login';
import Signup from './pages/Auth/Signup';
import AdminDashboard from './pages/Dashboard/AdminDashboard';
import ManagerDashboard from './pages/Dashboard/ManagerDashboard';
import EmployeeDashboard from './pages/Dashboard/EmployeeDashboard';
import UserManagement from './pages/Dashboard/UserManagement';
import ExpenseList from './pages/Expenses/ExpenseList';
import SubmitExpense from './pages/Expenses/SubmitExpense';
import PendingApprovals from './pages/Approvals/PendingApprovals';
import ManagerApprovals from './pages/Approvals/ManagerApprovals';
import FinanceApprovals from './pages/Approvals/FinanceApprovals';
import DirectorApprovals from './pages/Approvals/DirectorApprovals';
import Analytics from './pages/Analytics/Overview';
import PremiumSaaS from './pages/Landing/PremiumSaaS';

// Loading Fallback Component
const LoadingFallback = () => (
  <div className="min-h-screen flex items-center justify-center">
    <div className="text-center">
      <div className="w-16 h-16 mx-auto mb-4 rounded-full border-4 border-indigo-500 border-t-transparent animate-spin" />
      <p className="text-slate-700 font-semibold">Loading...</p>
    </div>
  </div>
);

// Protected Route Component
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { isAuthenticated, user } = useAuthStore();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

function App() {
  const { isAuthenticated, user } = useAuthStore();

  return (
    <ErrorBoundary>
      <Suspense fallback={<LoadingFallback />}>
        <BrowserRouter>
          <Routes>
            {/* Public Routes */}
            <Route
              path="/login"
              element={isAuthenticated ? <Navigate to="/dashboard" /> : <Login />}
            />
            <Route
              path="/signup"
              element={isAuthenticated ? <Navigate to="/dashboard" /> : <Signup />}
            />

            {/* Protected Routes */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  {user?.role === 'admin' ? (
                    <AdminDashboard />
                  ) : user?.role === 'manager' ? (
                    <ManagerDashboard />
                  ) : (
                    <EmployeeDashboard />
                  )}
                </ProtectedRoute>
              }
            />

            <Route
              path="/expenses"
              element={
                <ProtectedRoute>
                  <ExpenseList />
                </ProtectedRoute>
              }
            />
            <Route
              path="/expenses/new"
              element={
                <ProtectedRoute>
                  <SubmitExpense />
                </ProtectedRoute>
              }
            />

            <Route
              path="/approvals"
              element={
                <ProtectedRoute allowedRoles={['admin', 'manager', 'finance', 'director']}>
                  <PendingApprovals />
                </ProtectedRoute>
              }
            />
            <Route
              path="/approvals/manager"
              element={
                <ProtectedRoute allowedRoles={['admin', 'manager']}>
                  <ManagerApprovals />
                </ProtectedRoute>
              }
            />
            <Route
              path="/approvals/finance"
              element={
                <ProtectedRoute allowedRoles={['admin', 'finance']}>
                  <FinanceApprovals />
                </ProtectedRoute>
              }
            />
            <Route
              path="/approvals/director"
              element={
                <ProtectedRoute allowedRoles={['admin', 'director']}>
                  <DirectorApprovals />
                </ProtectedRoute>
              }
            />

            <Route
              path="/analytics"
              element={
                <ProtectedRoute allowedRoles={['admin', 'manager']}>
                  <Analytics />
                </ProtectedRoute>
              }
            />

            <Route
              path="/users"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <UserManagement />
                </ProtectedRoute>
              }
            />

            <Route path="/premium" element={<PremiumSaaS />} />

            {/* Default redirect */}
            <Route
              path="/"
              element={<Navigate to="/dashboard" replace />}
            />

            {/* Catch-all route for 404 */}
            <Route
              path="*"
              element={<Navigate to="/dashboard" replace />}
            />
          </Routes>
        </BrowserRouter>
      </Suspense>
    </ErrorBoundary>
  );
}

export default App;
