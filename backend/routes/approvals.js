import express from 'express';
import { body } from 'express-validator';
import * as approvalController from '../controllers/approvalController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// Validation rules
const decideValidation = [
  body('decision').isIn(['approved', 'rejected']).withMessage('Decision must be approved or rejected'),
  body('comments').optional().isString(),
];

const createFlowValidation = [
  body('name').trim().notEmpty().withMessage('Flow name required'),
  body('type').isIn(['sequential', 'parallel', 'conditional']).withMessage('Invalid flow type'),
  body('levels').isArray({ min: 1 }).withMessage('At least one level required'),
];

// Routes
router.use(protect);

// Approval decisions (Manager+)
router.get('/pending', authorize('admin', 'manager'), approvalController.getPendingApprovals);
router.get('/stats', authorize('admin', 'manager'), approvalController.getApprovalStats);
router.post('/:expenseId/decide', decideValidation, approvalController.decideOnApproval);
router.get('/:expenseId/history', approvalController.getApprovalHistory);

// Approval flows (Admin only for write operations)
router.post('/flows', authorize('admin'), createFlowValidation, approvalController.createApprovalFlow);
router.get('/flows', authorize('admin', 'manager'), approvalController.getApprovalFlows);
router.get('/flows/:id', approvalController.getApprovalFlow);
router.put('/flows/:id', authorize('admin'), approvalController.updateApprovalFlow);
router.delete('/flows/:id', authorize('admin'), approvalController.deleteApprovalFlow);
router.post('/flows/:id/set-default', authorize('admin'), approvalController.setDefaultFlow);

export default router;
