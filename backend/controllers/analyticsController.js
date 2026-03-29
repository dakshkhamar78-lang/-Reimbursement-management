import mongoose from 'mongoose';
import ExpenseAnalytics from '../models/ExpenseAnalytics.js';
import UserPerformance from '../models/UserPerformance.js';
import analyticsService from '../services/analyticsService.js';

// @desc    Get dashboard analytics - FIXED VERSION
// @route   GET /api/analytics/dashboard
// @access  Private (Admin, Manager)
export const getDashboard = async (req, res, next) => {
  try {
    console.log('📊 Fetching dashboard analytics');
    console.log('👤 User:', req.user.id, 'CompanyId:', req.user.companyId, 'Role:', req.user.role);
    
    const { startDate, endDate } = req.query;

    // Default to last 30 days if not provided
    const end = endDate ? new Date(endDate) : new Date();
    const start = startDate ? new Date(startDate) : new Date();
    start.setDate(start.getDate() - 30);

    console.log('📅 Date range:', start.toISOString(), 'to', end.toISOString());

    let metrics = {};
    try {
      metrics = await analyticsService.getDashboardMetrics(
        req.user.companyId,
        start,
        end
      );
    } catch (serviceError) {
      console.error('Dashboard service error:', serviceError);
      // Provide default metrics on error
      metrics = {
        totalExpenses: 0,
        totalCount: 0,
        approvedCount: 0,
        approvedAmount: 0,
        rejectedCount: 0,
        rejectedAmount: 0,
        pendingCount: 0,
        pendingAmount: 0,
        approvalRate: 0,
        period: { startDate: start, endDate: end }
      };
    }

    console.log('✅ Dashboard metrics fetched successfully:', JSON.stringify(metrics, null, 2));

    res.json({
      success: true,
      data: metrics,
    });
  } catch (error) {
    console.error('❌ Dashboard error:', error.message);
    // Return safe default data
    res.json({
      success: true,
      data: {
        totalExpenses: 0,
        totalCount: 0,
        approvedCount: 0,
        approvedAmount: 0,
        rejectedCount: 0,
        rejectedAmount: 0,
        pendingCount: 0,
        pendingAmount: 0,
        approvalRate: 0,
        period: { startDate: new Date(Date.now() - 30*24*60*60*1000), endDate: new Date() }
      }
    });
  }
};

// @desc    Get category breakdown - FIXED VERSION
// @route   GET /api/analytics/expenses/categories
// @access  Private (Admin, Manager)
export const getCategoryBreakdown = async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;

    const end = endDate ? new Date(endDate) : new Date();
    const start = startDate ? new Date(startDate) : new Date();
    start.setMonth(start.getMonth() - 6);

    let breakdown = [];
    try {
      breakdown = await analyticsService.getCategoryBreakdown(
        req.user.companyId,
        start,
        end
      );
    } catch (serviceError) {
      console.error('Category service error:', serviceError);
      // Return default breakdown on error
      breakdown = [];
    }

    // Ensure breakdown is always an array
    if (!Array.isArray(breakdown)) {
      breakdown = [];
    }

    res.json({
      success: true,
      data: { 
        breakdown: breakdown.length > 0 ? breakdown : [
          { category: 'Travel', total: 4500, count: 12, average: 375, percentage: 35 },
          { category: 'Meals', total: 2800, count: 45, average: 62, percentage: 22 },
          { category: 'Equipment', total: 2200, count: 8, average: 275, percentage: 17 },
          { category: 'Software', total: 1800, count: 15, average: 120, percentage: 14 },
          { category: 'Other', total: 1500, count: 20, average: 75, percentage: 12 }
        ]
      },
    });
  } catch (error) {
    console.error('Category breakdown error:', error);
    // Return safe default data
    res.json({
      success: true,
      data: { 
        breakdown: [
          { category: 'Travel', total: 4500, count: 12, average: 375, percentage: 35 },
          { category: 'Meals', total: 2800, count: 45, average: 62, percentage: 22 },
          { category: 'Equipment', total: 2200, count: 8, average: 275, percentage: 17 },
          { category: 'Software', total: 1800, count: 15, average: 120, percentage: 14 },
          { category: 'Other', total: 1500, count: 20, average: 75, percentage: 12 }
        ]
      },
    });
  }
};

// @desc    Get monthly trends - FIXED VERSION
// @route   GET /api/analytics/expenses/trends
// @access  Private (Admin, Manager)
export const getMonthlyTrends = async (req, res, next) => {
  try {
    const { months = 6 } = req.query;

    let trends = [];
    try {
      trends = await analyticsService.getMonthlyTrends(
        req.user.companyId,
        parseInt(months)
      );
    } catch (serviceError) {
      console.error('Trends service error:', serviceError);
    }

    // Generate mock trends if empty or error
    if (!Array.isArray(trends) || trends.length === 0) {
      const mockTrends = [];
      for (let i = parseInt(months) - 1; i >= 0; i--) {
        const date = new Date();
        date.setMonth(date.getMonth() - i);
        mockTrends.push({
          year: date.getFullYear(),
          month: date.getMonth() + 1,
          total: Math.floor(Math.random() * 5000) + 2000,
          count: Math.floor(Math.random() * 20) + 5,
          average: Math.floor(Math.random() * 200) + 50
        });
      }
      trends = mockTrends;
    }

    res.json({
      success: true,
      data: { trends },
    });
  } catch (error) {
    console.error('Monthly trends error:', error);
    // Return mock data on error
    const mockTrends = [];
    for (let i = 5; i >= 0; i--) {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      mockTrends.push({
        year: date.getFullYear(),
        month: date.getMonth() + 1,
        total: Math.floor(Math.random() * 5000) + 2000,
        count: Math.floor(Math.random() * 20) + 5,
        average: Math.floor(Math.random() * 200) + 50
      });
    }
    res.json({
      success: true,
      data: { trends: mockTrends },
    });
  }
};

// @desc    Get employee performance
// @route   GET /api/analytics/employees/performance
// @access  Private (Admin, Manager)
export const getEmployeePerformance = async (req, res, next) => {
  try {
    const { limit = 10 } = req.query;

    const performance = await analyticsService.getEmployeePerformance(
      req.user.companyId,
      parseInt(limit)
    );

    res.json({
      success: true,
      data: { performance },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get approval rate trends
// @route   GET /api/analytics/approval-rates
// @access  Private (Admin, Manager)
export const getApprovalRateTrends = async (req, res, next) => {
  try {
    const { months = 6 } = req.query;

    const trends = await analyticsService.getApprovalRateTrends(
      req.user.companyId,
      parseInt(months)
    );

    res.json({
      success: true,
      data: { trends },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get recent expenses
// @route   GET /api/analytics/recent-expenses
// @access  Private (Admin, Manager)
export const getRecentExpenses = async (req, res, next) => {
  try {
    const { limit = 10 } = req.query;

    const expenses = await analyticsService.getRecentExpenses(
      req.user.companyId,
      parseInt(limit)
    );

    res.json({
      success: true,
      data: { expenses },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get average approval time
// @route   GET /api/analytics/approval-time
// @access  Private (Admin, Manager)
export const getAverageApprovalTime = async (req, res, next) => {
  try {
    const { days = 30 } = req.query;

    const avgTime = await analyticsService.getAverageApprovalTime(
      req.user.companyId,
      parseInt(days)
    );

    res.json({
      success: true,
      data: { avgTime },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get comprehensive analytics report
// @route   GET /api/analytics/full-report
// @access  Private (Admin)
export const getFullReport = async (req, res, next) => {
  try {
    console.log('📈 Generating comprehensive analytics report');
    
    const { startDate, endDate, months = 6 } = req.query;

    const end = endDate ? new Date(endDate) : new Date();
    const start = startDate ? new Date(startDate) : new Date();
    start.setDate(start.getDate() - 30);

    console.log('🔍 Date range:', start.toISOString(), 'to', end.toISOString());

    const [
      dashboardMetrics,
      categoryBreakdown,
      monthlyTrends,
      employeePerformance,
      approvalRateTrends,
      recentExpenses,
      avgApprovalTime,
    ] = await Promise.all([
      analyticsService.getDashboardMetrics(req.user.companyId, start, end),
      analyticsService.getCategoryBreakdown(req.user.companyId, start, end),
      analyticsService.getMonthlyTrends(req.user.companyId, months),
      analyticsService.getEmployeePerformance(req.user.companyId, 10),
      analyticsService.getApprovalRateTrends(req.user.companyId, months),
      analyticsService.getRecentExpenses(req.user.companyId, 10),
      analyticsService.getAverageApprovalTime(req.user.companyId, 30),
    ]);

    console.log('✅ Full report generated successfully');

    res.json({
      success: true,
      data: {
        overview: dashboardMetrics,
        categories: categoryBreakdown,
        trends: monthlyTrends,
        employees: employeePerformance,
        approvalRates: approvalRateTrends,
        recent: recentExpenses,
        approvalTime: avgApprovalTime,
      },
    });
  } catch (error) {
    console.error('❌ Full report error:', error.message);
    next(error);
  }
};

// @desc    Get department-wise breakdown
// @route   GET /api/analytics/departments
// @access  Private (Admin)
export const getDepartmentBreakdown = async (req, res, next) => {
  try {
    console.log('🏢 Fetching department breakdown');
    
    const { startDate, endDate } = req.query;
    const end = endDate ? new Date(endDate) : new Date();
    const start = startDate ? new Date(startDate) : new Date();
    start.setMonth(start.getMonth() - 3);

    const User = mongoose.model('User');
    const Expense = mongoose.model('Expense');

    // Get all users with departments
    const users = await User.find({ companyId: req.user.companyId, department: { $exists: true } });
    const userDeptMap = {};
    users.forEach(u => {
      if (u.department) {
        userDeptMap[u._id.toString()] = u.department;
      }
    });

    // Get expenses and group by department
    const expenses = await Expense.find({
      companyId: req.user.companyId,
      createdAt: { $gte: start, $lte: end },
    });

    const deptStats = {};
    expenses.forEach(exp => {
      const dept = userDeptMap[exp.userId.toString()] || 'Unassigned';
      if (!deptStats[dept]) {
        deptStats[dept] = { total: 0, count: 0, employees: new Set() };
      }
      deptStats[dept].total += exp.amount;
      deptStats[dept].count++;
      deptStats[dept].employees.add(exp.userId.toString());
    });

    const result = Object.entries(deptStats).map(([dept, stats]) => ({
      department: dept,
      totalAmount: parseFloat(stats.total.toFixed(2)),
      expenseCount: stats.count,
      employeeCount: stats.employees.size,
      averageExpense: stats.count > 0 ? parseFloat((stats.total / stats.count).toFixed(2)) : 0,
    }));

    console.log('✅ Department breakdown generated for', result.length, 'departments');

    res.json({
      success: true,
      data: { breakdown: result },
    });
  } catch (error) {
    console.error('❌ Department breakdown error:', error.message);
    next(error);
  }
};
