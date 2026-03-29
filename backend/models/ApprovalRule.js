import mongoose from 'mongoose';

const approvalRuleSchema = new mongoose.Schema({
  companyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Company',
    required: true
  },
  name: {
    type: String,
    required: true
  },
  description: {
    type: String
  },
  condition: {
    type: String,
    required: true
  },
  approverType: {
    type: String,
    enum: ['manager', 'finance', 'cfo', 'admin'],
    required: true
  },
  required: {
    type: Boolean,
    default: true
  },
  priority: {
    type: Number,
    default: 1
  },
  minAmount: {
    type: Number,
    default: 0
  },
  maxAmount: {
    type: Number
  },
  categories: [{
    type: String
  }],
  active: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Index for efficient queries
approvalRuleSchema.index({ companyId: 1, priority: 1 });
approvalRuleSchema.index({ companyId: 1, active: 1 });

export default mongoose.model('ApprovalRule', approvalRuleSchema);
