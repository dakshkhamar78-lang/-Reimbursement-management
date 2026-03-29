import mongoose from 'mongoose';

const userPerformanceSchema = new mongoose.Schema({
  companyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Company',
    required: true,
    index: true,
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  month: {
    type: Date,
    required: true,
    index: true,
  },
  totalSubmitted: {
    type: Number,
    required: true,
    default: 0,
  },
  totalApproved: {
    type: Number,
    required: true,
    default: 0,
  },
  totalRejected: {
    type: Number,
    required: true,
    default: 0,
  },
  totalPending: {
    type: Number,
    required: true,
    default: 0,
  },
  totalAmount: {
    type: Number,
    required: true,
    default: 0,
  },
  approvedAmount: {
    type: Number,
    required: true,
    default: 0,
  },
  averageApprovalTime: {
    type: Number, // in hours
    default: 0,
  },
  complianceScore: {
    type: Number, // 0-100
    default: 100,
  },
  submissionDates: [Date],
  categories: [{
    category: String,
    count: Number,
    amount: Number,
  }],
}, {
  timestamps: true,
});

// Compound index for efficient queries
userPerformanceSchema.index({ companyId: 1, month: -1 });
userPerformanceSchema.index({ userId: 1, month: -1 });

// Static method to get monthly performance
userPerformanceSchema.statics.getMonthlyPerformance = async function(companyId, userId, month) {
  const startOfMonth = new Date(month.getFullYear(), month.getMonth(), 1);
  const endOfMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0);
  
  const performance = await this.findOne({
    companyId: new mongoose.Types.ObjectId(companyId),
    userId: new mongoose.Types.ObjectId(userId),
    month: {
      $gte: startOfMonth,
      $lte: endOfMonth,
    },
  }).populate('userId', 'firstName lastName email department');
  
  return performance;
};

// Static method to aggregate user performance from expenses
userPerformanceSchema.statics.aggregateFromExpenses = async function(companyId, userId, month) {
  const Expense = mongoose.model('Expense');
  const startOfMonth = new Date(month.getFullYear(), month.getMonth(), 1);
  const endOfMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0);
  
  const expenses = await Expense.find({
    companyId: new mongoose.Types.ObjectId(companyId),
    userId: new mongoose.Types.ObjectId(userId),
    date: {
      $gte: startOfMonth,
      $lte: endOfMonth,
    },
  });
  
  const totalSubmitted = expenses.length;
  const totalApproved = expenses.filter(e => e.status === 'approved').length;
  const totalRejected = expenses.filter(e => e.status === 'rejected').length;
  const totalPending = expenses.filter(e => e.status === 'pending').length;
  
  const totalAmount = expenses.reduce((sum, e) => sum + e.amount, 0);
  const approvedAmount = expenses
    .filter(e => e.status === 'approved')
    .reduce((sum, e) => sum + e.amount, 0);
  
  // Calculate average approval time (in hours)
  const approvedExpenses = expenses.filter(e => e.approvedAt);
  const avgApprovalTime = approvedExpenses.length > 0
    ? approvedExpenses.reduce((sum, e) => {
        const timeDiff = e.approvedAt - e.createdAt;
        return sum + (timeDiff / (1000 * 60 * 60)); // Convert to hours
      }, 0) / approvedExpenses.length
    : 0;
  
  // Calculate compliance score (simple formula: 100 - rejection rate)
  const rejectionRate = totalSubmitted > 0 ? (totalRejected / totalSubmitted) * 100 : 0;
  const complianceScore = Math.max(0, 100 - rejectionRate);
  
  // Group by category
  const categoryMap = {};
  expenses.forEach(expense => {
    if (!categoryMap[expense.category]) {
      categoryMap[expense.category] = { count: 0, amount: 0 };
    }
    categoryMap[expense.category].count++;
    categoryMap[expense.category].amount += expense.amount;
  });
  
  const categories = Object.entries(categoryMap).map(([category, data]) => ({
    category,
    count: data.count,
    amount: data.amount,
  }));
  
  // Get submission dates
  const submissionDates = expenses.map(e => e.createdAt);
  
  return {
    companyId,
    userId,
    month: startOfMonth,
    totalSubmitted,
    totalApproved,
    totalRejected,
    totalPending,
    totalAmount,
    approvedAmount,
    averageApprovalTime: Math.round(avgApprovalTime * 100) / 100,
    complianceScore: Math.round(complianceScore * 100) / 100,
    submissionDates,
    categories,
  };
};

const UserPerformance = mongoose.model('UserPerformance', userPerformanceSchema);

export default UserPerformance;
