import mongoose from 'mongoose';
import { EXPENSE_STATUS, APPROVAL_STATUS } from '../config/constants.js';

const receiptSchema = new mongoose.Schema({
  imageUrl: {
    type: String,
    required: true,
  },
  ocrData: {
    merchant: String,
    date: Date,
    total: Number,
    confidence: Number,
    rawText: String,
  },
  uploadedAt: {
    type: Date,
    default: Date.now,
  },
});

const approvalChainItemSchema = new mongoose.Schema({
  approverId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  level: {
    type: Number,
    required: true,
  },
  status: {
    type: String,
    enum: Object.values(APPROVAL_STATUS),
    default: APPROVAL_STATUS.PENDING,
  },
  comments: {
    type: String,
    default: '',
  },
  decidedAt: {
    type: Date,
  },
});

const expenseSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  companyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Company',
    required: true,
    index: true,
  },
  approvalFlowId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ApprovalFlow',
  },
  amount: {
    type: Number,
    required: [true, 'Amount is required'],
    min: 0,
  },
  originalAmount: {
    type: Number,
    min: 0,
  },
  currency: {
    type: String,
    required: [true, 'Currency is required'],
    uppercase: true,
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    trim: true,
    index: true,
  },
  subcategory: {
    type: String,
    trim: true,
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    trim: true,
  },
  date: {
    type: Date,
    required: [true, 'Expense date is required'],
  },
  receipts: [receiptSchema],
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending',
    index: true,
  },
  currentApproverId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  approvalChain: [approvalChainItemSchema],
  conversionRate: {
    type: Number,
    default: 1,
  },
  approvedAt: {
    type: Date,
  },
  metadata: {
    merchant: String,
    location: String,
    project: String,
    tags: [String],
    ip: String,
    userAgent: String,
  },
  paidAt: {
    type: Date,
  },
}, {
  timestamps: true,
});

// Compound indexes for efficient querying
expenseSchema.index({ companyId: 1, status: 1, createdAt: -1 });
expenseSchema.index({ userId: 1, status: 1, createdAt: -1 });
expenseSchema.index({ category: 1, status: 1 });
expenseSchema.index({ date: -1 });

// Virtual for checking if expense needs approval
expenseSchema.virtual('needsApproval').get(function() {
  return this.status === EXPENSE_STATUS.PENDING && 
         this.approvalChain.some(item => item.status === APPROVAL_STATUS.PENDING);
});

// Virtual for getting approval progress
expenseSchema.virtual('approvalProgress').get(function() {
  const total = this.approvalChain.length;
  const approved = this.approvalChain.filter(
    item => item.status === APPROVAL_STATUS.APPROVED
  ).length;
  return total > 0 ? Math.round((approved / total) * 100) : 0;
});

// Method to initialize approval chain
expenseSchema.methods.initializeApprovalChain = async function(approvers) {
  this.approvalChain = approvers.map((approver, index) => ({
    approverId: approver._id || approver,
    level: index + 1,
    status: index === 0 ? APPROVAL_STATUS.PENDING : 'waiting',
  }));
  
  this.currentApproverId = approvers[0]._id || approvers[0];
  await this.save();
};

// Method to process approval decision
expenseSchema.methods.processDecision = async function(approverId, decision, comments) {
  const approvalItem = this.approvalChain.find(
    item => item.approverId.toString() === approverId.toString() && 
            item.status === APPROVAL_STATUS.PENDING
  );
  
  if (!approvalItem) {
    throw new Error('No pending approval found for this approver');
  }
  
  approvalItem.status = decision;
  approvalItem.comments = comments;
  approvalItem.decidedAt = new Date();
  
  if (decision === APPROVAL_STATUS.REJECTED) {
    this.status = EXPENSE_STATUS.REJECTED;
    await this.save();
    return { completed: true, approved: false };
  }
  
  // Find next pending or waiting approver
  const currentIndex = this.approvalChain.indexOf(approvalItem);
  const nextItem = this.approvalChain[currentIndex + 1];
  
  if (nextItem && nextItem.status === 'waiting') {
    nextItem.status = APPROVAL_STATUS.PENDING;
    this.currentApproverId = nextItem.approverId;
  } else {
    // All approvals complete
    this.status = EXPENSE_STATUS.APPROVED;
    this.approvedAt = new Date();
    this.currentApproverId = null;
  }
  
  await this.save();
  return { completed: true, approved: this.status === EXPENSE_STATUS.APPROVED };
};

// Static method to get expenses by company and status
expenseSchema.statics.findByCompanyAndStatus = function(companyId, status) {
  return this.find({ companyId, status })
    .populate('userId', 'firstName lastName email')
    .sort({ createdAt: -1 });
};

const Expense = mongoose.model('Expense', expenseSchema);

export default Expense;
