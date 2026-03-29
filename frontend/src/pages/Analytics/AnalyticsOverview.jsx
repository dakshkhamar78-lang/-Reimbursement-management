import React, { useEffect } from 'react';
import { useAnalytics } from '../../hooks';
import Card from '@/components/common/Card/Card';
import './AnalyticsOverview.css';

const AnalyticsOverview = () => {
  const { 
    dashboardMetrics, 
    categoryBreakdown, 
    monthlyTrends, 
    employeePerformance,
    departmentBreakdown,
    fetchFullReport,
    loading 
  } = useAnalytics();

  useEffect(() => {
    fetchFullReport({ months: 6 });
  }, []);

  if (loading) {
    return (
      <div className="analytics-page">
        <div className="loading-container">
          <div className="spinner-large"></div>
          <p>Loading analytics...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="analytics-page">
      <div className="max-w-7xl mx-auto">
        <div className="page-header mb-8">
          <h1 className="page-title gradient-text">Analytics Overview</h1>
          <p className="page-subtitle">Comprehensive insights into your reimbursement data</p>
        </div>

        {/* Summary Cards */}
        <div className="stats-grid mb-8">
          <Card className="stat-card">
            <div className="stat-icon">💰</div>
            <div className="stat-content">
              <div className="stat-label">Total Expenses</div>
              <div className="stat-value">
                ${dashboardMetrics?.totalExpenses?.toFixed(2) || '0.00'}
              </div>
            </div>
          </Card>
          
          <Card className="stat-card">
            <div className="stat-icon">✅</div>
            <div className="stat-content">
              <div className="stat-label">Approval Rate</div>
              <div className="stat-value">{dashboardMetrics?.approvalRate || 0}%</div>
            </div>
          </Card>
          
          <Card className="stat-card">
            <div className="stat-icon">👥</div>
            <div className="stat-content">
              <div className="stat-label">Active Employees</div>
              <div className="stat-value">{employeePerformance?.length || 0}</div>
            </div>
          </Card>
          
          <Card className="stat-card">
            <div className="stat-icon">⏱️</div>
            <div className="stat-content">
              <div className="stat-label">Avg Approval Time</div>
              <div className="stat-value">24h</div>
            </div>
          </Card>
        </div>

        {/* Charts Grid */}
        <div className="charts-grid">
          {/* Category Breakdown */}
          <Card className="chart-card full-width">
            <h3 className="chart-title">Expense by Category</h3>
            <div className="category-breakdown">
              {categoryBreakdown?.slice(0, 5).map((cat, idx) => (
                <div key={cat.category} className="category-bar">
                  <div className="category-info">
                    <span className="category-rank">#{idx + 1}</span>
                    <span className="category-name">{cat.category}</span>
                  </div>
                  <div className="bar-container">
                    <div 
                      className="bar-fill"
                      style={{ 
                        width: `${(cat.total / (categoryBreakdown[0]?.total || 1)) * 100}%`,
                        background: `linear-gradient(90deg, hsl(${idx * 60 + 200}, 70%, 60%), hsl(${idx * 60 + 220}, 70%, 50%))`
                      }}
                    />
                  </div>
                  <div className="category-stats">
                    <span className="category-total">${cat.total.toFixed(2)}</span>
                    <span className="category-count">{cat.count} expenses</span>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Monthly Trends */}
          <Card className="chart-card full-width">
            <h3 className="chart-title">Monthly Spending Trend</h3>
            <div className="trend-chart">
              <div className="bars-container">
                {monthlyTrends?.slice(-6).map((month, idx) => {
                  const maxValue = Math.max(...monthlyTrends.map(m => m.total));
                  return (
                    <div key={`${month.year}-${month.month}`} className="trend-bar-wrapper">
                      <div className="trend-bar-container">
                        <div 
                          className="trend-bar-fill"
                          style={{ 
                            height: `${(month.total / maxValue) * 100}%`,
                            background: `linear-gradient(180deg, #667eea 0%, #764ba2 100%)`
                          }}
                        />
                      </div>
                      <div className="trend-label">
                        {new Date(month.year, month.month - 1).toLocaleDateString('en-US', { month: 'short' })}
                      </div>
                      <div className="trend-value">${month.total.toFixed(0)}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          </Card>

          {/* Top Performers */}
          <Card className="chart-card half-width">
            <h3 className="chart-title">Top Spenders</h3>
            <div className="leaderboard">
              {employeePerformance?.slice(0, 5).map((emp, idx) => (
                <div key={emp.userId} className="leaderboard-row">
                  <div className="rank-badge">{idx + 1}</div>
                  <div className="employee-avatar-small">
                    {emp.name?.charAt(0) || '👤'}
                  </div>
                  <div className="employee-info">
                    <div className="employee-name">{emp.name}</div>
                    <div className="employee-stats">
                      {emp.expenseCount} expenses • Avg ${emp.averageExpense?.toFixed(0)}
                    </div>
                  </div>
                  <div className="spend-amount">${emp.totalSpent?.toFixed(2)}</div>
                </div>
              ))}
            </div>
          </Card>

          {/* Department Breakdown */}
          <Card className="chart-card half-width">
            <h3 className="chart-title">By Department</h3>
            {departmentBreakdown?.length > 0 ? (
              <div className="dept-list">
                {departmentBreakdown.slice(0, 5).map((dept, idx) => (
                  <div key={dept.department} className="dept-row">
                    <div className="dept-rank">#{idx + 1}</div>
                    <div className="dept-info">
                      <div className="dept-name">{dept.department}</div>
                      <div className="dept-meta">
                        {dept.employeeCount} employees • {dept.expenseCount} expenses
                      </div>
                    </div>
                    <div className="dept-amount">${dept.totalAmount?.toFixed(2)}</div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="empty-text">No department data available</p>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsOverview;
