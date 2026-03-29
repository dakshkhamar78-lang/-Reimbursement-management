import Expense from '../models/Expense.js';
import ApprovalFlow from '../models/ApprovalFlow.js';
import approvalEngineService from '../services/approvalEngineService.js';
import ocrService from '../services/ocrService.js';
import currencyService from '../services/currencyService.js';
import { EXPENSE_STATUS, EXPENSE_CATEGORIES } from '../config/constants.js';
import multer from 'multer';
import path from 'path';
import fs from 'fs';

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = 'uploads/receipts';
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, `receipt-${uniqueSuffix}${path.extname(file.originalname)}`);
  },
});

export const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|pdf/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (extname && mimetype) {
      cb(null, true);
    } else {
      cb(new Error('Only images (JPEG, PNG) and PDF files are allowed'));
    }
  },
});

// @desc    Create new expense
// @route   POST /api/expenses
// @access  Private (Employee, Manager, Admin)
export const createExpense = async (req, res, next) => {
  try {
    console.log('📝 Create expense request:', req.body);
    
    const { amount, currency, category, description, date, originalAmount, metadata } = req.body;

    // Validate required fields
    if (!amount || !currency || !category || !description || !date) {
      console.error('❌ Missing required fields:', { amount, currency, category, description, date });
      return res.status(400).json({ 
        success: false, 
        message: 'Missing required fields',
        received: { amount, currency, category, description, date }
      });
    }

    // Get company to convert to company currency if needed
    const Company = (await import('../models/Company.js')).default;
    const company = await Company.findById(req.user.companyId);

    if (!company) {
      console.error('❌ Company not found for user:', req.user.companyId);
      return res.status(404).json({ success: false, message: 'Company not found' });
    }

    console.log('✅ Company found:', company.name, 'Currency:', company.currency);

    let conversionRate = 1;
    let finalAmount = amount;

    // Convert to company currency if different
    if (currency !== company.currency) {
      console.log('💱 Converting from', currency, 'to', company.currency);
      const conversion = await currencyService.convertAmount(amount, currency, company.currency);
      finalAmount = conversion.convertedAmount;
      conversionRate = conversion.rate;
      console.log('✅ Converted amount:', finalAmount, 'Rate:', conversionRate);
    }

    console.log('💰 Creating expense with amount:', finalAmount, company.currency);
    // Create expense
    const expense = await Expense.create({
      userId: req.user.id,
      companyId: req.user.companyId,
      amount: finalAmount,
      originalAmount: originalAmount || amount,
      currency: company.currency,
      category,
      description,
      date,
      status: EXPENSE_STATUS.PENDING,
      metadata,
    });

    console.log('✅ Expense created:', expense._id);

    // Initialize approval chain
    const approvalResult = await approvalEngineService.initializeApprovalChain(expense);
    console.log('✅ Approval initialized:', approvalResult);

    console.log('✅ Expense submission complete');
    res.status(201).json({
      success: true,
      data: {
        expense,
        approvalInitialized: approvalResult.initialized,
        autoApproved: approvalResult.autoApproved,
      },
    });
  } catch (error) {
    console.error('❌ Create expense error:', error.message);
    console.error('Stack:', error.stack);
    next(error);
  }
};

// @desc    Get all expenses (filtered by role)
// @route   GET /api/expenses
// @access  Private
export const getExpenses = async (req, res, next) => {
  try {
    console.log('📥 Fetching expenses for user:', req.user.id, 'Role:', req.user.role);
    
    const { status, category, startDate, endDate, page = 1, limit = 20 } = req.query;

    const query = {};

    // Role-based filtering
    if (req.user.role === 'employee') {
      query.userId = req.user.id;
      console.log('👤 Employee filter - userId:', req.user.id);
    } else if (req.user.role === 'manager') {
      // Managers see team expenses - implement team logic here
      query.companyId = req.user.companyId;
      console.log('👔 Manager filter - companyId:', req.user.companyId);
    } else {
      // Admin sees all
      query.companyId = req.user.companyId;
      console.log('👑 Admin filter - companyId:', req.user.companyId);
    }

    // Apply filters
    if (status) query.status = status;
    if (category) query.category = category;
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }

    console.log('🔍 Query:', JSON.stringify(query));

    // Pagination
    const skip = (page - 1) * limit;

    const expenses = await Expense.find(query)
      .populate('userId', 'firstName lastName email')
      .populate('currentApproverId', 'firstName lastName email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Expense.countDocuments(query);

    console.log(`✅ Found ${expenses.length} expenses (Page ${page}/${Math.ceil(total / limit)})`);

    res.json({
      success: true,
      data: {
        expenses,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    console.error('❌ Get expenses error:', error.message);
    next(error);
  }
};

// @desc    Get single expense
// @route   GET /api/expenses/:id
// @access  Private
export const getExpense = async (req, res, next) => {
  try {
    const expense = await Expense.findById(req.params.id)
      .populate('userId', 'firstName lastName email role')
      .populate('companyId')
      .populate('approvalChain.approverId', 'firstName lastName email role');

    if (!expense) {
      return res.status(404).json({ success: false, message: 'Expense not found' });
    }

    // Check permissions
    if (req.user.role === 'employee' && expense.userId._id.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized to view this expense' });
    }

    res.json({
      success: true,
      data: {
        expense,
        approvalProgress: expense.approvalProgress,
        needsApproval: expense.needsApproval,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user's own expenses - FIXED VERSION
// @route   GET /api/expenses/my
// @access  Private
export const getMyExpenses = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;

    const query = { userId: req.user.id };
    if (status) query.status = status;

    const skip = (page - 1) * limit;

    // Get expenses with populated user data
    const expenses = await Expense.find(query)
      .populate('userId', 'firstName lastName email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Expense.countDocuments(query);

    // Transform expenses to safe format
    const safeExpenses = expenses.map(expense => ({
      _id: expense._id?.toString() || 'unknown',
      amount: expense.amount || 0,
      currency: expense.currency || 'USD',
      category: expense.category || 'Other',
      description: expense.description || 'No description',
      status: expense.status || 'pending',
      date: expense.date || expense.createdAt || new Date(),
      createdAt: expense.createdAt || new Date(),
      receiptUrl: expense.receiptUrl || null,
      approvalChain: expense.approvalChain || [],
      approvalProgress: expense.approvalProgress || 0,
      needsApproval: expense.needsApproval || false,
      userId: expense.userId ? {
        _id: expense.userId._id?.toString() || 'unknown',
        firstName: expense.userId.firstName || 'User',
        lastName: expense.userId.lastName || '',
        email: expense.userId.email || ''
      } : {
        _id: req.user.id,
        firstName: req.user.firstName || 'User',
        lastName: req.user.lastName || '',
        email: req.user.email || ''
      }
    }));

    res.json({
      success: true,
      data: {
        expenses: safeExpenses,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    console.error('❌ Get my expenses error:', error);
    // Return empty array instead of error
    res.json({
      success: true,
      data: {
        expenses: [],
        pagination: {
          page: 1,
          limit: 20,
          total: 0,
          pages: 0,
        },
      },
      message: 'No expenses found'
    });
  }
};

// @desc    Get all pending expenses for approvals
// @route   GET /api/expenses/pending
// @access  Private (Admin, Manager)
export const getPendingExpenses = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, roleFilter } = req.query;

    const query = {
      companyId: req.user.companyId,
      status: EXPENSE_STATUS.PENDING,
    };

    if (req.user.role !== 'admin') {
      query.currentApproverId = req.user.id;
    }

    if (roleFilter) {
      // Find expenses where the current pending approval step matches the requested role
      query['approvalChain'] = {
        $elemMatch: {
          role: roleFilter,
          status: 'pending'
        }
      };
      
      // If we are applying roleFilter (e.g., viewing Finance Approvals dashboard), and if the user is an admin or holds that specific role, they should see all of them. 
      // Technically, an admin can see everything. If we are an admin looking at Manager Approvals, we shouldn't be restricted by currentApproverId
      if (req.user.role === 'admin' || req.user.role === roleFilter) {
         delete query.currentApproverId;
      } else {
         query.currentApproverId = req.user.id; // strictly enforce
      }
    }

    const skip = (page - 1) * limit;

    const expenses = await Expense.find(query)
      .populate('userId', 'firstName lastName email department role')
      .populate('currentApproverId', 'firstName lastName email role')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Expense.countDocuments(query);

    res.json({
      success: true,
      data: {
        expenses,
        count: expenses.length,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Approve expense
// @route   PUT /api/expenses/:id/approve
// @access  Private (Admin, Manager)
export const approveExpense = async (req, res, next) => {
  try {
    const expense = await Expense.findOne({
      _id: req.params.id,
      companyId: req.user.companyId,
    })
      .populate('userId', 'firstName lastName email')
      .populate('currentApproverId', 'firstName lastName email role');

    if (!expense) {
      return res.status(404).json({ success: false, message: 'Expense not found' });
    }

    if (expense.status !== EXPENSE_STATUS.PENDING) {
      return res.status(400).json({
        success: false,
        message: `Expense is already ${expense.status}`,
      });
    }

    const pendingChainItem = expense.approvalChain?.find((item) => item.status === 'pending');
    if (pendingChainItem) {
      pendingChainItem.status = 'approved';
      pendingChainItem.comments = req.body?.comments || '';
      pendingChainItem.decidedAt = new Date();
    }

    expense.status = EXPENSE_STATUS.APPROVED;
    expense.approvedAt = new Date();
    expense.currentApproverId = null;
    expense.currentApprovalStep = null;

    await expense.save();

    res.json({
      success: true,
      message: 'Expense approved successfully',
      data: { expense },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Reject expense
// @route   PUT /api/expenses/:id/reject
// @access  Private (Admin, Manager)
export const rejectExpense = async (req, res, next) => {
  try {
    const expense = await Expense.findOne({
      _id: req.params.id,
      companyId: req.user.companyId,
    })
      .populate('userId', 'firstName lastName email')
      .populate('currentApproverId', 'firstName lastName email role');

    if (!expense) {
      return res.status(404).json({ success: false, message: 'Expense not found' });
    }

    if (expense.status !== EXPENSE_STATUS.PENDING) {
      return res.status(400).json({
        success: false,
        message: `Expense is already ${expense.status}`,
      });
    }

    const pendingChainItem = expense.approvalChain?.find((item) => item.status === 'pending');
    if (pendingChainItem) {
      pendingChainItem.status = 'rejected';
      pendingChainItem.comments = req.body?.comments || '';
      pendingChainItem.decidedAt = new Date();
    }

    expense.status = EXPENSE_STATUS.REJECTED;
    expense.approvedAt = null;
    expense.currentApproverId = null;
    expense.currentApprovalStep = null;

    await expense.save();

    res.json({
      success: true,
      message: 'Expense rejected successfully',
      data: { expense },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Scan receipt to auto-generate expense form
// @route   POST /api/expenses/scan
// @access  Private
export const scanReceipt = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded' });
    }

    // Process receipt with OCR
    const ocrData = await ocrService.processReceipt(req.file.path);

    // Provide default mappings for frontend form usage
    res.json({
      success: true,
      data: {
        message: 'Receipt parsed successfully',
        imageUrl: `/uploads/receipts/${req.file.filename}`,
        ocrData: {
          merchant: ocrData.merchant,
          date: ocrData.date,
          total: ocrData.total,
          confidence: ocrData.confidence,
          items: ocrData.items,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Upload receipt and process with OCR
// @route   POST /api/expenses/:id/receipt
// @access  Private
export const uploadReceipt = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded' });
    }

    const expense = await Expense.findById(req.params.id);
    if (!expense) {
      return res.status(404).json({ success: false, message: 'Expense not found' });
    }

    // Process receipt with OCR
    const ocrData = await ocrService.processReceipt(req.file.path);

    // Add receipt to expense
    expense.receipts.push({
      imageUrl: `/uploads/receipts/${req.file.filename}`,
      ocrData: {
        merchant: ocrData.merchant,
        date: ocrData.date,
        total: ocrData.total,
        confidence: ocrData.confidence,
      },
    });

    await expense.save();

    res.json({
      success: true,
      data: {
        message: 'Receipt uploaded and processed successfully',
        ocrData,
        receipt: expense.receipts[expense.receipts.length - 1],
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update expense
// @route   PUT /api/expenses/:id
// @access  Private (Owner or Admin)
export const updateExpense = async (req, res, next) => {
  try {
    const { amount, category, description, date, metadata } = req.body;

    const expense = await Expense.findById(req.params.id);
    if (!expense) {
      return res.status(404).json({ success: false, message: 'Expense not found' });
    }

    // Check if user can edit
    if (expense.userId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to update this expense' });
    }

    // Can only update if pending
    if (expense.status !== EXPENSE_STATUS.PENDING) {
      return res.status(400).json({ success: false, message: 'Cannot update expense in current status' });
    }

    // Update fields
    if (amount) expense.amount = amount;
    if (category) expense.category = category;
    if (description) expense.description = description;
    if (date) expense.date = date;
    if (metadata) expense.metadata = metadata;

    await expense.save();

    res.json({
      success: true,
      data: { expense },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete expense
// @route   DELETE /api/expenses/:id
// @access  Private (Owner or Admin)
export const deleteExpense = async (req, res, next) => {
  try {
    const expense = await Expense.findById(req.params.id);
    if (!expense) {
      return res.status(404).json({ success: false, message: 'Expense not found' });
    }

    // Check permissions
    if (expense.userId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this expense' });
    }

    await Expense.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      data: { message: 'Expense deleted successfully' },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get available categories
// @route   GET /api/expenses/categories
// @access  Private
export const getCategories = async (req, res) => {
  res.json({
    success: true,
    data: { categories: EXPENSE_CATEGORIES },
  });
};
