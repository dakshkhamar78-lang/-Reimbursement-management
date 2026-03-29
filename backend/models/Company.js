import mongoose from 'mongoose';
import { COUNTRY_TO_CURRENCY } from '../config/constants.js';

const companySchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Company name is required'],
    trim: true,
  },
  currency: {
    type: String,
    required: [true, 'Company currency is required'],
    uppercase: true,
    default: 'USD',
  },
  country: {
    type: String,
    required: [true, 'Company country is required'],
    uppercase: true,
  },
  logo: {
    type: String,
    default: '',
  },
  settings: {
    defaultApprovalFlow: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ApprovalFlow',
    },
    autoApprovalLimit: {
      type: Number,
      default: 500,
    },
    requireReceipts: {
      type: Boolean,
      default: true,
    },
    fiscalYearStart: {
      type: String,
      default: '01-01', // MM-DD format
    },
    taxRate: {
      type: Number,
      default: 0,
    },
    spendingLimits: {
      employee: {
        type: Number,
        default: 1000,
      },
      manager: {
        type: Number,
        default: 5000,
      },
    },
    autoDetectCurrency: {
      type: Boolean,
      default: true,
    },
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  subscription: {
    plan: {
      type: String,
      enum: ['free', 'pro', 'enterprise'],
      default: 'free',
    },
    expiresAt: Date,
  },
}, {
  timestamps: true,
});

// Index for common queries
companySchema.index({ country: 1, currency: 1 });

// Static method to create company with auto-currency detection
companySchema.statics.createWithAutoCurrency = async function(name, countryCode) {
  const currencyService = (await import('../services/currencyService.js')).default;
  const currency = await currencyService.detectCurrency(countryCode);
  return await this.create({
    name,
    country: countryCode.toUpperCase(),
    currency,
  });
};

// Method to get company members
companySchema.methods.getMembers = async function() {
  const User = mongoose.model('User');
  return await User.find({ companyId: this._id, isActive: true })
    .select('-password')
    .populate('companyId');
};

const Company = mongoose.model('Company', companySchema);

export default Company;
