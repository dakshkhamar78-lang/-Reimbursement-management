import mongoose from 'mongoose';
import { APPROVAL_FLOW_TYPES, CONDITION_TYPES } from '../config/constants.js';

const levelSchema = new mongoose.Schema({
  level: {
    type: Number,
    required: true,
    min: 1,
  },
  approverRoleId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Role',
    required: true,
  },
  specificApproverId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  percentageRequired: {
    type: Number,
    min: 0,
    max: 100,
  },
  condition: {
    type: {
      type: String,
      enum: Object.values(CONDITION_TYPES),
    },
    operator: {
      type: String,
      enum: ['gt', 'gte', 'lt', 'lte', 'eq', 'in', 'ne'],
    },
    value: mongoose.Schema.Types.Mixed,
    rules: [{
      field: String,
      operator: String,
      value: mongoose.Schema.Types.Mixed,
    }],
    logic: {
      type: String,
      enum: ['AND', 'OR'],
    },
  },
});

const approvalFlowSchema = new mongoose.Schema({
  companyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Company',
    required: true,
    index: true,
  },
  name: {
    type: String,
    required: [true, 'Approval flow name is required'],
    trim: true,
  },
  type: {
    type: String,
    enum: Object.values(APPROVAL_FLOW_TYPES),
    required: true,
  },
  levels: [levelSchema],
  description: {
    type: String,
    trim: true,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  isDefault: {
    type: Boolean,
    default: false,
  },
  triggers: {
    amountThreshold: Number,
    categories: [String],
    departments: [String],
  },
}, {
  timestamps: true,
});

// Ensure only one default flow per company
approvalFlowSchema.index({ companyId: 1, isDefault: 1 });

// Pre-save hook to ensure only one default flow
approvalFlowSchema.pre('save', async function(next) {
  if (this.isDefault) {
    await this.constructor.updateMany(
      { companyId: this.companyId, _id: { $ne: this._id } },
      { $set: { isDefault: false } }
    );
  }
  next();
});

// Method to validate if expense matches flow conditions
approvalFlowSchema.methods.matchesConditions = function(expense) {
  const triggers = this.triggers;
  
  if (!triggers) return true;
  
  // Check amount threshold
  if (triggers.amountThreshold && expense.amount < triggers.amountThreshold) {
    return false;
  }
  
  // Check categories
  if (triggers.categories?.length > 0 && 
      !triggers.categories.includes(expense.category)) {
    return false;
  }
  
  return true;
};

// Method to get approvers for a specific level
approvalFlowSchema.methods.getApproversForLevel = async function(level) {
  const Role = mongoose.model('Role');
  const User = mongoose.model('User');
  
  const levelConfig = this.levels.find(l => l.level === level);
  if (!levelConfig) return [];
  
  // If specific approver is set
  if (levelConfig.specificApproverId) {
    return [await User.findById(levelConfig.specificApproverId)];
  }
  
  // Get all users with the required role
  const users = await User.find({
    companyId: this.companyId,
    roleId: levelConfig.approverRoleId,
    isActive: true,
  });
  
  return users;
};

// Static method to find default flow for company
approvalFlowSchema.statics.findDefaultForCompany = function(companyId) {
  return this.findOne({ companyId, isDefault: true, isActive: true });
};

// Static method to find matching flow for expense
approvalFlowSchema.statics.findMatchingFlow = async function(companyId, expense) {
  const flows = await this.find({ companyId, isActive: true })
    .populate('levels.approverRoleId');
  
  // Try to find a flow that matches the expense conditions
  for (const flow of flows) {
    if (flow.matchesConditions(expense)) {
      return flow;
    }
  }
  
  // Return default flow if no matching flow found
  return await this.findDefaultForCompany(companyId);
};

const ApprovalFlow = mongoose.model('ApprovalFlow', approvalFlowSchema);

export default ApprovalFlow;
