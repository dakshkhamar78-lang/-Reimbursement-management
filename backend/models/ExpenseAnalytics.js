import mongoose from 'mongoose';

const expenseAnalyticsSchema = new mongoose.Schema({
  companyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Company',
    required: true,
    index: true,
  },
  date: {
    type: Date,
    required: true,
    index: true,
  },
  totalAmount: {
    type: Number,
    required: true,
    default: 0,
  },
  totalExpenses: {
    type: Number,
    required: true,
    default: 0,
  },
  byCategory: {
    Travel: { type: Number, default: 0 },
    Meals: { type: Number, default: 0 },
    Equipment: { type: Number, default: 0 },
    Software: { type: Number, default: 0 },
    Office: { type: Number, default: 0 },
    Professional: { type: Number, default: 0 },
    Other: { type: Number, default: 0 },
  },
  byStatus: {
    pending: { type: Number, default: 0 },
    approved: { type: Number, default: 0 },
    rejected: { type: Number, default: 0 },
    needs_revision: { type: Number, default: 0 },
  },
  byDepartment: {
    Sales: { type: Number, default: 0 },
    Engineering: { type: Number, default: 0 },
    Marketing: { type: Number, default: 0 },
    HR: { type: Number, default: 0 },
    Finance: { type: Number, default: 0 },
    Operations: { type: Number, default: 0 },
    Other: { type: Number, default: 0 },
  },
  averageAmount: {
    type: Number,
    default: 0,
  },
  medianAmount: {
    type: Number,
    default: 0,
  },
}, {
  timestamps: true,
});

// Compound index for efficient queries
expenseAnalyticsSchema.index({ companyId: 1, date: -1 });

// Static method to aggregate daily analytics
expenseAnalyticsSchema.statics.aggregateDaily = async function(companyId, startDate, endDate) {
  const result = await this.aggregate([
    {
      $match: {
        companyId: new mongoose.Types.ObjectId(companyId),
        date: {
          $gte: new Date(startDate),
          $lte: new Date(endDate),
        },
      },
    },
    {
      $sort: { date: -1 },
    },
  ]);
  
  return result;
};

// Static method to get category breakdown
expenseAnalyticsSchema.statics.getCategoryBreakdown = async function(companyId, startDate, endDate) {
  const result = await this.aggregate([
    {
      $match: {
        companyId: new mongoose.Types.ObjectId(companyId),
        date: {
          $gte: new Date(startDate),
          $lte: new Date(endDate),
        },
      },
    },
    {
      $group: {
        _id: null,
        totalByCategory: {
          $mergeObjects: '$byCategory',
        },
      },
    },
  ]);
  
  return result[0]?.totalByCategory || {};
};

const ExpenseAnalytics = mongoose.model('ExpenseAnalytics', expenseAnalyticsSchema);

export default ExpenseAnalytics;
