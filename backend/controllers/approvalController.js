import approvalEngineService from '../services/approvalEngineService.js';
import Expense from '../models/Expense.js';
import ApprovalFlow from '../models/ApprovalFlow.js';
import { APPROVAL_STATUS } from '../config/constants.js';

// @desc    Get pending approvals for current user
// @route   GET /api/approvals/pending
// @access  Private (Manager, Admin)
export const getPendingApprovals = async (req, res, next) => {
  try {
    const { page = 1, limit = 20 } = req.query;

    const result = await approvalEngineService.getPendingApprovals(req.user.id, {
      page: parseInt(page),
      limit: parseInt(limit),
    });

    res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get approval statistics
// @route   GET /api/approvals/stats
// @access  Private (Manager, Admin)
export const getApprovalStats = async (req, res, next) => {
  try {
    const stats = await approvalEngineService.getApprovalStats(req.user.id, req.user.companyId);

    res.json({
      success: true,
      data: stats,
    });
  } catch (error) {
    next(error);
  }
};
// @route   POST /api/approvals/:expenseId/decide
// @access  Private (Approver)
export const decideOnApproval = async (req, res, next) => {
  try {
    const { expenseId } = req.params;
    const { decision, comments } = req.body;

    if (!decision || !['approved', 'rejected'].includes(decision)) {
      return res.status(400).json({ 
        success: false, 
        message: 'Decision must be "approved" or "rejected"' 
      });
    }

    const result = await approvalEngineService.processDecision(
      expenseId,
      req.user.id,
      decision,
      comments || ''
    );

    res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get approval history for an expense
// @route   GET /api/approvals/:expenseId/history
// @access  Private
export const getApprovalHistory = async (req, res, next) => {
  try {
    const history = await approvalEngineService.getApprovalHistory(req.params.expenseId);

    res.json({
      success: true,
      data: history,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create approval workflow
// @route   POST /api/approvals/flows
// @access  Private (Admin)
export const createApprovalFlow = async (req, res, next) => {
  try {
    const { name, type, levels, description, triggers, isDefault } = req.body;

    const flow = await ApprovalFlow.create({
      companyId: req.user.companyId,
      name,
      type,
      levels,
      description,
      triggers,
      isDefault: isDefault || false,
    });

    res.status(201).json({
      success: true,
      data: { flow },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all approval flows for company
// @route   GET /api/approvals/flows
// @access  Private (Admin, Manager)
export const getApprovalFlows = async (req, res, next) => {
  try {
    const flows = await ApprovalFlow.find({ companyId: req.user.companyId })
      .populate('levels.approverRoleId')
      .sort({ isDefault: -1, createdAt: -1 });

    res.json({
      success: true,
      data: { flows },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single approval flow
// @route   GET /api/approvals/flows/:id
// @access  Private
export const getApprovalFlow = async (req, res, next) => {
  try {
    const flow = await ApprovalFlow.findById(req.params.id)
      .populate('levels.approverRoleId');

    if (!flow) {
      return res.status(404).json({ success: false, message: 'Approval flow not found' });
    }

    res.json({
      success: true,
      data: { flow },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update approval flow
// @route   PUT /api/approvals/flows/:id
// @access  Private (Admin)
export const updateApprovalFlow = async (req, res, next) => {
  try {
    const { name, type, levels, description, triggers, isDefault } = req.body;

    const flow = await ApprovalFlow.findByIdAndUpdate(
      req.params.id,
      { name, type, levels, description, triggers, isDefault },
      { new: true, runValidators: true }
    ).populate('levels.approverRoleId');

    if (!flow) {
      return res.status(404).json({ success: false, message: 'Approval flow not found' });
    }

    res.json({
      success: true,
      data: { flow },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete approval flow
// @route   DELETE /api/approvals/flows/:id
// @access  Private (Admin)
export const deleteApprovalFlow = async (req, res, next) => {
  try {
    const flow = await ApprovalFlow.findById(req.params.id);

    if (!flow) {
      return res.status(404).json({ success: false, message: 'Approval flow not found' });
    }

    // Cannot delete default flow
    if (flow.isDefault) {
      return res.status(400).json({ success: false, message: 'Cannot delete default approval flow' });
    }

    await ApprovalFlow.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      data: { message: 'Approval flow deleted successfully' },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Set default approval flow
// @route   POST /api/approvals/flows/:id/set-default
// @access  Private (Admin)
export const setDefaultFlow = async (req, res, next) => {
  try {
    const flow = await ApprovalFlow.findByIdAndUpdate(
      req.params.id,
      { isDefault: true },
      { new: true }
    );

    if (!flow) {
      return res.status(404).json({ success: false, message: 'Approval flow not found' });
    }

    res.json({
      success: true,
      data: { 
        flow,
        message: 'Default flow updated successfully' 
      },
    });
  } catch (error) {
    next(error);
  }
};
