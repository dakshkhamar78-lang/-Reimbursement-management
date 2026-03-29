import express from 'express';
import authRoutes from './auth.js';
import expenseRoutes from './expenses.js';
import approvalRoutes from './approvals.js';
import analyticsRoutes from './analytics.js';
import companyRoutes from './companies.js';
import userRoutes from './users.js';
import dashboardRoutes from './dashboard.js';

const router = express.Router();

// API routes
router.use('/auth', authRoutes);
router.use('/expenses', expenseRoutes);
router.use('/approvals', approvalRoutes);
router.use('/analytics', analyticsRoutes);
router.use('/companies', companyRoutes);
router.use('/users', userRoutes);
router.use('/dashboard', dashboardRoutes);

// Health check
router.get('/health', (req, res) => {
  res.json({ 
    success: true, 
    message: 'API is running', 
    timestamp: new Date().toISOString() 
  });
});

export default router;
