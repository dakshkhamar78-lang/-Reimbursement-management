import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAnalytics } from '../../hooks';
import Card from '@/components/common/Card/Card';
import './Overview.css';

const Analytics = () => {
  const navigate = useNavigate();
  const [localError, setLocalError] = useState(null);
  
  const { 
    dashboardMetrics, 
    categoryBreakdown = [], 
    monthlyTrends = [], 
    employeePerformance = [],
    departmentBreakdown = [],
    fetchFullReport,
    fetchDashboard,
    loading,
    error 
  } = useAnalytics() || {};

  useEffect(() => {
    const loadData = async () => {
      try {
        setLocalError(null);
        await fetchFullReport?.({ months: 6 });
        await fetchDashboard?.({ 
          startDate: new Date(Date.now() - 30*24*60*60*1000), 
          endDate: new Date() 
        });
      } catch (err) {
        console.error('Analytics load error:', err);
        setLocalError(err.message || 'Failed to load analytics');
      }
    };
    loadData();
  }, []);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(amount || 0);
  };

  if (loading && !dashboardMetrics) {
    return (
      <div className="analytics-overview-page">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-4xl font-bold gradient-text mb-8">Analytics Dashboard</h1>
          <div className="loading-container">
            <div className="spinner-large"></div>
            <p className="text-slate-700 font-semibold mt-4">Loading analytics data...</p>
          </div>
        </div>
      </div>
    );
  }

  const displayError = error || localError;

  if (displayError) {
    return (
      <div className="analytics-overview-page">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-4xl font-bold gradient-text mb-8">Analytics Dashboard</h1>
          <Card className="error-card p-6">
            <div className="text-center">
              <span className="text-4xl mb-4 block">⚠️</span>
              <p className="text-red-400 mb-4">{displayError}</p>
              <button 
                onClick={() => {
                  setLocalError(null);
                  fetchFullReport?.({ months: 6 });
                }}
                className="px-4 py-2 bg-indigo-600 text-slate-800 rounded-lg hover:bg-indigo-700 transition"
              >
                Try Again
              </button>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  const metrics = dashboardMetrics || {};
  const totalExpenses = metrics.totalExpenses || metrics.totalAmount || 0;
  const approvedCount = metrics.approvedCount || metrics.approved || 0;
  const rejectedCount = metrics.rejectedCount || metrics.rejected || 0;
  const pendingCount = metrics.pendingCount || metrics.pending || 0;
  const totalCount = approvedCount + rejectedCount + pendingCount;
  const approvalRate = totalCount > 0 ? Math.round((approvedCount / totalCount) * 100) : 0;

  return (
    <div className="analytics-overview-page">
      <div className="max-w-7xl mx-auto">
        {/* Back Button */}
        <button
          onClick={() => navigate(-1)}
          className="back-button mb-6"
        >
          ← Back
        </button>

        <div className="page-header mb-8">
          <h1 className="text-4xl font-bold gradient-text">Analytics Dashboard</h1>
          <p className="text-slate-700 font-semibold mt-2">Real-time insights into your expense management</p>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="stat-card-3d">
            <div className="stat-card-inner">
              <div className="stat-icon-wrapper purple">
                <span className="stat-emoji">💰</span>
              </div>
              <div className="stat-content">
                <h3 className="stat-label">Total Expenses</h3>
                <p className="stat-value-large">{formatCurrency(totalExpenses)}</p>
              </div>
              <div className="stat-glow purple"></div>
            </div>
          </Card>
          
          <Card className="stat-card-3d">
            <div className="stat-card-inner">
              <div className="stat-icon-wrapper green">
                <span className="stat-emoji">✅</span>
              </div>
              <div className="stat-content">
                <h3 className="stat-label">Approved</h3>
                <p className="stat-value-large text-green-400">{approvedCount}</p>
              </div>
              <div className="stat-glow green"></div>
            </div>
          </Card>
          
          <Card className="stat-card-3d">
            <div className="stat-card-inner">
              <div className="stat-icon-wrapper red">
                <span className="stat-emoji">❌</span>
              </div>
              <div className="stat-content">
                <h3 className="stat-label">Rejected</h3>
                <p className="stat-value-large text-red-400">{rejectedCount}</p>
              </div>
              <div className="stat-glow red"></div>
            </div>
          </Card>
          
          <Card className="stat-card-3d">
            <div className="stat-card-inner">
              <div className="stat-icon-wrapper blue">
                <span className="stat-emoji">📊</span>
              </div>
              <div className="stat-content">
                <h3 className="stat-label">Approval Rate</h3>
                <p className="stat-value-large text-blue-400">{approvalRate}%</p>
              </div>
              <div className="stat-glow blue"></div>
            </div>
          </Card>
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Monthly Trends */}
          <Card className="chart-card-glass">
            <h2 className="chart-title">📈 Monthly Spending Trend</h2>
            {monthlyTrends && monthlyTrends.length > 0 ? (
              <div className="trend-chart">
                <div className="bars-container">
                  {monthlyTrends.slice(-6).map((month, idx) => {
                    const maxValue = Math.max(...monthlyTrends.map(m => m.total || m.amount || 0));
                    const value = month.total || month.amount || 0;
                    const height = maxValue > 0 ? (value / maxValue) * 100 : 0;
                    
                    return (
                      <div key={`${month.year || month._id?.year}-${month.month || month._id?.month}-${idx}`} className="trend-bar-wrapper">
                        <div className="trend-bar-container">
                          <div 
                            className="trend-bar-fill"
                            style={{ height: `${height}%` }}
                          >
                            <div className="bar-tooltip">{formatCurrency(value)}</div>
                          </div>
                        </div>
                        <div className="trend-label">
                          {month.month ? new Date(2000, (month.month || month._id?.month) - 1).toLocaleDateString('en-US', { month: 'short' }) : 'N/A'}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="empty-chart">
                <span className="empty-icon">📊</span>
                <p>No trend data available yet</p>
              </div>
            )}
          </Card>

          {/* Category Breakdown */}
          <Card className="chart-card-glass">
            <h2 className="chart-title">🏷️ Expense by Category</h2>
            {categoryBreakdown && categoryBreakdown.length > 0 ? (
              <div className="category-list">
                {categoryBreakdown.slice(0, 5).map((cat, idx) => {
                  const maxTotal = categoryBreakdown[0]?.total || categoryBreakdown[0]?.totalAmount || 1;
                  const catTotal = cat.total || cat.totalAmount || 0;
                  const percentage = (catTotal / maxTotal) * 100;
                  
                  return (
                    <div key={cat.category || cat._id || idx} className="category-row">
                      <div className="category-header">
                        <span className="category-rank">#{idx + 1}</span>
                        <span className="category-name">{cat.category || cat._id || 'Unknown'}</span>
                        <span className="category-amount">{formatCurrency(catTotal)}</span>
                      </div>
                      <div className="progress-bar">
                        <div 
                          className="progress-fill"
                          style={{ 
                            width: `${percentage}%`,
                            background: `linear-gradient(90deg, hsl(${240 - idx * 30}, 70%, 60%), hsl(${260 - idx * 30}, 70%, 50%))`
                          }}
                        />
                      </div>
                      <span className="category-count">{cat.count || 0} expenses</span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="empty-chart">
                <span className="empty-icon">🏷️</span>
                <p>No category data available yet</p>
              </div>
            )}
          </Card>
        </div>

        {/* Bottom Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Top Spenders */}
          <Card className="chart-card-glass">
            <h2 className="chart-title">🏆 Top Spenders</h2>
            {employeePerformance && employeePerformance.length > 0 ? (
              <div className="leaderboard">
                {employeePerformance.slice(0, 5).map((emp, idx) => (
                  <div key={emp.userId || emp._id || idx} className="leaderboard-row">
                    <div className={`rank-badge rank-${idx + 1}`}>{idx + 1}</div>
                    <div className="employee-avatar-small">
                      {(emp.name || emp.firstName)?.charAt(0) || '👤'}
                    </div>
                    <div className="employee-info">
                      <div className="employee-name">{emp.name || `${emp.firstName} ${emp.lastName || ''}`}</div>
                      <div className="employee-stats">
                        {emp.expenseCount || emp.count || 0} expenses
                      </div>
                    </div>
                    <div className="spend-amount">{formatCurrency(emp.totalSpent || emp.total || emp.totalAmount || 0)}</div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-chart">
                <span className="empty-icon">🏆</span>
                <p>No employee data available yet</p>
              </div>
            )}
          </Card>

          {/* Quick Stats */}
          <Card className="chart-card-glass">
            <h2 className="chart-title">⚡ Quick Stats</h2>
            <div className="quick-stats-grid">
              <div className="quick-stat">
                <div className="quick-stat-icon">⏳</div>
                <div className="quick-stat-content">
                  <span className="quick-stat-value">{pendingCount}</span>
                  <span className="quick-stat-label">Pending</span>
                </div>
              </div>
              <div className="quick-stat">
                <div className="quick-stat-icon">📝</div>
                <div className="quick-stat-content">
                  <span className="quick-stat-value">{totalCount}</span>
                  <span className="quick-stat-label">Total Submitted</span>
                </div>
              </div>
              <div className="quick-stat">
                <div className="quick-stat-icon">💵</div>
                <div className="quick-stat-content">
                  <span className="quick-stat-value">
                    {totalCount > 0 ? formatCurrency(totalExpenses / totalCount) : '$0'}
                  </span>
                  <span className="quick-stat-label">Avg. Expense</span>
                </div>
              </div>
              <div className="quick-stat">
                <div className="quick-stat-icon">👥</div>
                <div className="quick-stat-content">
                  <span className="quick-stat-value">{employeePerformance?.length || 0}</span>
                  <span className="quick-stat-label">Active Users</span>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
