const express = require('express');

const prisma = require('../config/prisma');
const { protect, authorize } = require('../middleware/auth');
const { canMoveToNextStep, moveExpenseToNextStep } = require('../services/approvalEngine');

const router = express.Router();

router.use(protect, authorize('ADMIN', 'MANAGER', 'FINANCE', 'DIRECTOR'));

async function canUserApproveExpense(user, step) {
  if (user.role === 'ADMIN') return true;
  if (!step) return user.role === 'ADMIN';
  if (step.specificApproverId) return step.specificApproverId === user.id;
  return step.roleRequired === user.role;
}

router.get('/pending', async (req, res, next) => {
  try {
    const steps = await prisma.approvalStep.findMany({
      where: { companyId: req.user.companyId, isActive: true },
    });

    const expenses = await prisma.expense.findMany({
      where: { companyId: req.user.companyId, status: 'PENDING' },
      include: {
        user: { select: { id: true, firstName: true, lastName: true, email: true } },
        approvalLogs: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    const filtered = expenses.filter((expense) => {
      const step = steps.find((s) => s.stepOrder === expense.currentStepOrder);
      const alreadyActed = expense.approvalLogs.some(
        (log) => log.stepOrder === expense.currentStepOrder && log.approverId === req.user.id
      );
      if (alreadyActed) return false;
      if (req.user.role === 'ADMIN') return true;
      if (!step) return false;
      return step.specificApproverId ? step.specificApproverId === req.user.id : step.roleRequired === req.user.role;
    });

    res.json({ success: true, data: { expenses: filtered, count: filtered.length } });
  } catch (error) {
    next(error);
  }
});

router.put('/:id/approve', async (req, res, next) => {
  try {
    const { comments } = req.body;
    if (!comments || String(comments).trim().length < 2) {
      return res.status(400).json({ success: false, message: 'Approval comment is mandatory' });
    }

    const expense = await prisma.expense.findUnique({ where: { id: req.params.id } });
    if (!expense || expense.companyId !== req.user.companyId) {
      return res.status(404).json({ success: false, message: 'Expense not found' });
    }
    if (expense.status !== 'PENDING') {
      return res.status(400).json({ success: false, message: 'Expense is not pending' });
    }

    const step = await prisma.approvalStep.findFirst({
      where: { companyId: expense.companyId, stepOrder: expense.currentStepOrder },
    });

    const allowed = await canUserApproveExpense(req.user, step);
    if (!allowed) {
      return res.status(403).json({ success: false, message: 'Not allowed to approve this step' });
    }

    const exists = await prisma.approvalLog.findFirst({
      where: {
        expenseId: expense.id,
        stepOrder: expense.currentStepOrder || 1,
        approverId: req.user.id,
      },
    });

    if (exists) {
      return res.status(400).json({ success: false, message: 'Already decided at this step' });
    }

    await prisma.approvalLog.create({
      data: {
        expenseId: expense.id,
        approverId: req.user.id,
        stepOrder: expense.currentStepOrder || 1,
        action: 'APPROVED',
        comment: comments,
      },
    });

    const pass = await canMoveToNextStep(expense);
    if (!pass) {
      return res.json({
        success: true,
        data: { status: 'PENDING' },
        message: 'Approval recorded, waiting for more approvals based on rule',
      });
    }

    const movement = await moveExpenseToNextStep(expense.id);
    res.json({ success: true, data: movement, message: 'Expense approved for current step' });
  } catch (error) {
    next(error);
  }
});

router.put('/:id/reject', async (req, res, next) => {
  try {
    const { comments } = req.body;
    if (!comments || String(comments).trim().length < 2) {
      return res.status(400).json({ success: false, message: 'Rejection comment is mandatory' });
    }

    const expense = await prisma.expense.findUnique({ where: { id: req.params.id } });
    if (!expense || expense.companyId !== req.user.companyId) {
      return res.status(404).json({ success: false, message: 'Expense not found' });
    }
    if (expense.status !== 'PENDING') {
      return res.status(400).json({ success: false, message: 'Expense is not pending' });
    }

    await prisma.approvalLog.create({
      data: {
        expenseId: expense.id,
        approverId: req.user.id,
        stepOrder: expense.currentStepOrder || 1,
        action: 'REJECTED',
        comment: comments,
      },
    });

    const updated = await prisma.expense.update({
      where: { id: expense.id },
      data: {
        status: 'REJECTED',
        rejectedAt: new Date(),
        currentApproverId: null,
        currentStepOrder: null,
      },
    });

    res.json({ success: true, data: { expense: updated }, message: 'Expense rejected' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;

