import express from 'express';
import * as dashboardController from '../controllers/dashboardController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// All routes require authentication
router.use(protect);

// Dashboard stats endpoint
router.get('/stats', dashboardController.getDashboardStats);

// Pending approvals for current user
router.get('/pending', dashboardController.getPendingApprovals);

// Recent activity feed
router.get('/activity', dashboardController.getRecentActivity);

// Approval rules for the organization
router.get('/approval-rules', dashboardController.getApprovalRules);

// Manager hierarchy view
router.get('/hierarchy', dashboardController.getManagerHierarchy);

// Multi-currency exchange rates
router.get('/exchange-rates', dashboardController.getExchangeRates);

export default router;
