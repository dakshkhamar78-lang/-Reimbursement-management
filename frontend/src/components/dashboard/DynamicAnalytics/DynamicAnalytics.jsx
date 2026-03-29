import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts';
import { dashboardService } from '../../../services/dashboardService';

const DynamicAnalytics = ({ timeRange = '30days', userRole = 'admin' }) => {
  const [categoryData, setCategoryData] = useState([]);
  const [trendData, setTrendData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ec4899', '#94a3b8', '#8b5cf6', '#f97316', '#06b6d4'];

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        setIsLoading(true);
        
        // Get date range based on selection
        const endDate = new Date();
        const startDate = new Date();
        
        switch (timeRange) {
          case '7days':
            startDate.setDate(endDate.getDate() - 7);
            break;
          case '30days':
            startDate.setDate(endDate.getDate() - 30);
            break;
          case '90days':
            startDate.setDate(endDate.getDate() - 90);
            break;
          default:
            startDate.setDate(endDate.getDate() - 30);
        }

        // Fetch category breakdown and trends
        const [categoryResponse, trendsResponse] = await Promise.all([
          dashboardService.getCategoryBreakdown({
            startDate: startDate.toISOString(),
            endDate: endDate.toISOString()
          }),
          dashboardService.getMonthlyTrends({
            startDate: startDate.toISOString(),
            endDate: endDate.toISOString()
          })
        ]);

        // Transform category data
        if (categoryResponse.data && categoryResponse.data.length > 0) {
          const transformedCategory = categoryResponse.data.map(item => ({
            name: item._id || item.category,
            amount: item.totalAmount || item.amount || 0,
            count: item.count || 1,
            percentage: item.percentage || 0
          }));
          setCategoryData(transformedCategory);
        } else {
          // Fallback mock data
          setCategoryData([
            { name: 'Travel', amount: 4500, count: 12, percentage: 35 },
            { name: 'Meals', amount: 2800, count: 45, percentage: 22 },
            { name: 'Equipment', amount: 2200, count: 8, percentage: 17 },
            { name: 'Software', amount: 1800, count: 15, percentage: 14 },
            { name: 'Other', amount: 1500, count: 20, percentage: 12 }
          ]);
        }

        // Transform trend data
        if (trendsResponse.data && trendsResponse.data.length > 0) {
          const transformedTrends = trendsResponse.data.map(item => ({
            month: item.month || new Date(item.date).toLocaleDateString('en-US', { month: 'short' }),
            expenses: item.totalExpenses || item.amount || 0,
            count: item.count || 1,
            approved: item.approved || 0,
            rejected: item.rejected || 0
          }));
          setTrendData(transformedTrends);
        } else {
          // Fallback mock trend data
          const mockTrends = [];
          for (let i = 6; i >= 0; i--) {
            const date = new Date();
            date.setMonth(date.getMonth() - i);
            mockTrends.push({
              month: date.toLocaleDateString('en-US', { month: 'short' }),
              expenses: Math.floor(Math.random() * 5000) + 2000,
              count: Math.floor(Math.random() * 20) + 5,
              approved: Math.floor(Math.random() * 15) + 3,
              rejected: Math.floor(Math.random() * 5) + 1
            });
          }
          setTrendData(mockTrends);
        }

      } catch (err) {
        console.error('Failed to fetch analytics:', err);
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchAnalytics();
  }, [timeRange, userRole]);

  const formatAmount = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount || 0);
  };

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 rounded-lg shadow-lg border border-slate-200">
          <p className="font-semibold text-slate-800">{label}</p>
          {payload.map((entry, index) => (
            <p key={index} className="text-sm" style={{ color: entry.color }}>
              {entry.name}: {entry.name.includes('Amount') ? formatAmount(entry.value) : entry.value}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  if (isLoading) {
    return (
      <div className="p-6 bg-white rounded-xl border border-slate-200">
        <div className="animate-pulse">
          <div className="h-4 bg-slate-200 rounded w-1/3 mb-4" />
          <div className="h-64 bg-slate-200 rounded" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 bg-white rounded-xl border border-slate-200">
        <div className="text-center py-8">
          <p className="text-red-600">Failed to load analytics data</p>
          <p className="text-sm text-slate-600">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Category Breakdown */}
      <div className="p-6 bg-white rounded-xl border border-slate-200">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-bold text-slate-800">Spending by Category</h3>
          <select 
            value={timeRange}
            onChange={(e) => window.location.reload()} // Simple reload for demo
            className="px-3 py-1 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500"
          >
            <option value="7days">Last 7 days</option>
            <option value="30days">Last 30 days</option>
            <option value="90days">Last 90 days</option>
          </select>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Bar Chart */}
          <div>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={categoryData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis 
                  dataKey="name" 
                  tick={{ fontSize: 12 }}
                  stroke="#64748b"
                />
                <YAxis 
                  tick={{ fontSize: 12 }}
                  stroke="#64748b"
                  tickFormatter={(value) => `$${(value / 1000).toFixed(1)}k`}
                />
                <Tooltip content={<CustomTooltip />} />
                <Bar 
                  dataKey="amount" 
                  fill="#6366f1"
                  radius={[8, 8, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Pie Chart */}
          <div>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percentage }) => `${name} ${percentage}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="amount"
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Details */}
        <div className="mt-6 space-y-2">
          {categoryData.map((category, index) => (
            <div key={category.name} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
              <div className="flex items-center gap-3">
                <div 
                  className="w-4 h-4 rounded"
                  style={{ backgroundColor: COLORS[index % COLORS.length] }}
                />
                <div>
                  <p className="font-medium text-slate-800">{category.name}</p>
                  <p className="text-xs text-slate-600">{category.count} transactions</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-semibold text-slate-800">{formatAmount(category.amount)}</p>
                <p className="text-xs text-slate-600">{category.percentage}% of total</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Monthly Trends */}
      <div className="p-6 bg-white rounded-xl border border-slate-200">
        <h3 className="text-lg font-bold text-slate-800 mb-6">Monthly Trends</h3>
        
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={trendData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis 
              dataKey="month" 
              tick={{ fontSize: 12 }}
              stroke="#64748b"
            />
            <YAxis 
              tick={{ fontSize: 12 }}
              stroke="#64748b"
              tickFormatter={(value) => `$${(value / 1000).toFixed(1)}k`}
            />
            <Tooltip content={<CustomTooltip />} />
            <Line 
              type="monotone" 
              dataKey="expenses" 
              stroke="#6366f1" 
              strokeWidth={2}
              dot={{ fill: '#6366f1', r: 4 }}
              name="Total Expenses"
            />
            <Line 
              type="monotone" 
              dataKey="approved" 
              stroke="#10b981" 
              strokeWidth={2}
              dot={{ fill: '#10b981', r: 4 }}
              name="Approved"
            />
            <Line 
              type="monotone" 
              dataKey="rejected" 
              stroke="#ef4444" 
              strokeWidth={2}
              dot={{ fill: '#ef4444', r: 4 }}
              name="Rejected"
            />
          </LineChart>
        </ResponsiveContainer>

        {/* Trend Summary */}
        <div className="grid grid-cols-3 gap-4 mt-6">
          <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
            <p className="text-sm text-blue-700 font-medium">Total Trend</p>
            <p className="text-xl font-bold text-blue-900">
              {trendData.length > 1 ? (
                ((trendData[trendData.length - 1].expenses - trendData[0].expenses) / trendData[0].expenses * 100).toFixed(1)
              ) : 0}%
            </p>
          </div>
          <div className="p-4 bg-emerald-50 rounded-lg border border-emerald-200">
            <p className="text-sm text-emerald-700 font-medium">Approval Rate</p>
            <p className="text-xl font-bold text-emerald-900">
              {trendData.length > 0 ? (
                (trendData.reduce((sum, item) => sum + item.approved, 0) / 
                 trendData.reduce((sum, item) => sum + item.approved + item.rejected, 0) * 100).toFixed(1)
              ) : 0}%
            </p>
          </div>
          <div className="p-4 bg-amber-50 rounded-lg border border-amber-200">
            <p className="text-sm text-amber-700 font-medium">Avg Monthly</p>
            <p className="text-xl font-bold text-amber-900">
              {formatAmount(trendData.reduce((sum, item) => sum + item.expenses, 0) / trendData.length)}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DynamicAnalytics;
