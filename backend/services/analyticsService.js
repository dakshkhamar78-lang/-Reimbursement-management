import mongoose from 'mongoose';
import Expense from '../models/Expense.js';
import User from '../models/User.js';
import { EXPENSE_STATUS } from '../config/constants.js';

class AnalyticsService {
  // Get dashboard metrics for company
  async getDashboardMetrics(companyId, startDate, endDate) {
    console.log('🔍 getDashboardMetrics called with companyId:', companyId);
    
    const matchStage = {
      companyId: this.toObjectID(companyId),
      createdAt: { $gte: new Date(startDate), $lte: new Date(endDate) },
    };

    console.log('🔍 Match stage:', JSON.stringify(matchStage, null, 2));

    const metrics = await Expense.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          totalAmount: { $sum: '$amount' },
        },
      },
    ]);

    console.log('📊 Raw metrics from DB:', JSON.stringify(metrics, null, 2));

    const totalExpenses = metrics.reduce((sum, m) => sum + m.totalAmount, 0);
    const totalCount = metrics.reduce((sum, m) => sum + m.count, 0);
    
    const approved = metrics.find(m => m._id === EXPENSE_STATUS.APPROVED) || { count: 0, totalAmount: 0 };
    const rejected = metrics.find(m => m._id === EXPENSE_STATUS.REJECTED) || { count: 0, totalAmount: 0 };
    const pending = metrics.find(m => m._id === EXPENSE_STATUS.PENDING) || { count: 0, totalAmount: 0 };

    const approvalRate = totalCount > 0 
      ? ((approved.count / totalCount) * 100).toFixed(2) 
      : 0;

    const result = {
      totalExpenses,
      totalCount,
      approvedCount: approved.count,
      approvedAmount: approved.totalAmount,
      rejectedCount: rejected.count,
      rejectedAmount: rejected.totalAmount,
      pendingCount: pending.count,
      pendingAmount: pending.totalAmount,
      approvalRate,
      period: { startDate, endDate },
    };

    console.log('✅ Calculated result:', JSON.stringify(result, null, 2));
    return result;
  }

  // Get category breakdown
  async getCategoryBreakdown(companyId, startDate, endDate) {
    const breakdown = await Expense.aggregate([
      {
        $match: {
          companyId: this.toObjectID(companyId),
          createdAt: { $gte: new Date(startDate), $lte: new Date(endDate) },
        },
      },
      {
        $group: {
          _id: '$category',
          total: { $sum: '$amount' },
          count: { $sum: 1 },
          average: { $avg: '$amount' },
        },
      },
      { $sort: { total: -1 } },
    ]);

    return breakdown.map(item => ({
      category: item._id,
      total: item.total,
      count: item.count,
      average: parseFloat(item.average.toFixed(2)),
      percentage: 0, // Will be calculated on frontend
    }));
  }

  // Get monthly trends
  async getMonthlyTrends(companyId, months = 6) {
    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - months);

    const trends = await Expense.aggregate([
      {
        $match: {
          companyId: this.toObjectID(companyId),
          createdAt: { $gte: startDate },
        },
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
          },
          total: { $sum: '$amount' },
          count: { $sum: 1 },
          average: { $avg: '$amount' },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);

    return trends.map(item => ({
      year: item._id.year,
      month: item._id.month,
      total: parseFloat(item.total.toFixed(2)),
      count: item.count,
      average: parseFloat(item.average.toFixed(2)),
    }));
  }

  // Get employee performance insights
  async getEmployeePerformance(companyId, limit = 10) {
    const performance = await Expense.aggregate([
      {
        $match: {
          companyId: this.toObjectID(companyId),
          status: EXPENSE_STATUS.APPROVED,
        },
      },
      {
        $lookup: {
          from: 'users',
          localField: 'userId',
          foreignField: '_id',
          as: 'user',
        },
      },
      { $unwind: '$user' },
      {
        $group: {
          _id: '$userId',
          firstName: { $first: '$user.firstName' },
          lastName: { $first: '$user.lastName' },
          email: { $first: '$user.email' },
          totalSpent: { $sum: '$amount' },
          expenseCount: { $sum: 1 },
          averageExpense: { $avg: '$amount' },
          maxExpense: { $max: '$amount' },
          lastExpenseDate: { $max: '$createdAt' },
        },
      },
      { $sort: { totalSpent: -1 } },
      { $limit: limit },
    ]);

    return performance.map(item => ({
      userId: item._id,
      name: `${item.firstName} ${item.lastName}`,
      email: item.email,
      totalSpent: parseFloat(item.totalSpent.toFixed(2)),
      expenseCount: item.expenseCount,
      averageExpense: parseFloat(item.averageExpense.toFixed(2)),
      maxExpense: parseFloat(item.maxExpense.toFixed(2)),
      lastExpenseDate: item.lastExpenseDate,
    }));
  }

  // Get approval rate trends
  async getApprovalRateTrends(companyId, months = 6) {
    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - months);

    const trends = await Expense.aggregate([
      {
        $match: {
          companyId: this.toObjectID(companyId),
          createdAt: { $gte: startDate },
        },
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
          },
          total: { $sum: 1 },
          approved: {
            $sum: { $cond: [{ $eq: ['$status', EXPENSE_STATUS.APPROVED] }, 1, 0] },
          },
          rejected: {
            $sum: { $cond: [{ $eq: ['$status', EXPENSE_STATUS.REJECTED] }, 1, 0] },
          },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);

    return trends.map(item => ({
      year: item._id.year,
      month: item._id.month,
      total: item.total,
      approved: item.approved,
      rejected: item.rejected,
      approvalRate: item.total > 0 ? ((item.approved / item.total) * 100).toFixed(2) : 0,
    }));
  }

  // Get recent expenses
  async getRecentExpenses(companyId, limit = 10) {
    const expenses = await Expense.find({ companyId: this.toObjectID(companyId) })
      .populate('userId', 'firstName lastName email')
      .sort({ createdAt: -1 })
      .limit(limit);

    return expenses.map(expense => ({
      id: expense._id,
      amount: expense.amount,
      currency: expense.currency,
      category: expense.category,
      description: expense.description,
      status: expense.status,
      submittedBy: expense.userId?.fullName || 'Unknown',
      submittedAt: expense.createdAt,
    }));
  }

  // Get average approval time
  async getAverageApprovalTime(companyId, days = 30) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const approvedExpenses = await Expense.find({
      companyId: this.toObjectID(companyId),
      status: EXPENSE_STATUS.APPROVED,
      approvedAt: { $gte: startDate },
    });

    if (approvedExpenses.length === 0) {
      return { averageHours: 0, count: 0 };
    }

    const approvalTimes = approvedExpenses
      .filter(expense => expense.approvedAt && expense.createdAt)
      .map(expense => {
        const diffMs = expense.approvedAt - expense.createdAt;
        return diffMs / (1000 * 60 * 60); // Convert to hours
      });

    const averageHours = approvalTimes.reduce((sum, t) => sum + t, 0) / approvalTimes.length;

    return {
      averageHours: parseFloat(averageHours.toFixed(2)),
      count: approvedExpenses.length,
    };
  }

  // Helper method to convert string to ObjectId
  toObjectID(id) {
    if (!id) {
      console.error('❌ toObjectID called with null/undefined id');
      return null;
    }
    try {
      return new mongoose.Types.ObjectId(id);
    } catch (error) {
      console.error('❌ toObjectID error:', error.message, 'id:', id);
      return id; // Return as-is if conversion fails
    }
  }

  // Clear analytics cache (if implementing caching)
  clearCache() {
    // Implement if using Redis or in-memory caching
  }
}

export default new AnalyticsService();
