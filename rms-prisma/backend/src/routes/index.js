const express = require('express');

const authRoutes = require('./auth');
const userRoutes = require('./users');
const expenseRoutes = require('./expenses');
const approvalRoutes = require('./approvals');
const workflowRoutes = require('./workflows');
const analyticsRoutes = require('./analytics');

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/expenses', expenseRoutes);
router.use('/approvals', approvalRoutes);
router.use('/workflows', workflowRoutes);
router.use('/analytics', analyticsRoutes);

module.exports = router;

