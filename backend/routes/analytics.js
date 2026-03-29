import express from 'express';
import * as analyticsController from '../controllers/analyticsController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// All routes require authentication and admin/manager role
router.use(protect);
router.use(authorize('admin', 'manager'));

router.get('/dashboard', analyticsController.getDashboard);
router.get('/expenses/categories', analyticsController.getCategoryBreakdown);
router.get('/expenses/trends', analyticsController.getMonthlyTrends);
router.get('/employees/performance', analyticsController.getEmployeePerformance);
router.get('/approval-rates', analyticsController.getApprovalRateTrends);
router.get('/recent-expenses', analyticsController.getRecentExpenses);
router.get('/approval-time', analyticsController.getAverageApprovalTime);
router.get('/full-report', authorize('admin'), analyticsController.getFullReport);
router.get('/departments', authorize('admin'), analyticsController.getDepartmentBreakdown);

export default router;
