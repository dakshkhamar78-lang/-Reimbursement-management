const express = require('express');
const fs = require('fs');
const path = require('path');
const multer = require('multer');

const prisma = require('../config/prisma');
const { protect } = require('../middleware/auth');
const { convertCurrency } = require('../utils/currency');
const { getActiveSteps, findStepApprover } = require('../services/approvalEngine');

const router = express.Router();

const uploadDir = path.join(process.cwd(), 'uploads', 'receipts');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
const upload = multer({ dest: uploadDir });

router.use(protect);

router.post('/', async (req, res, next) => {
  try {
    const { amount, currency, category, description, date } = req.body;

    if (!amount || !currency || !category || !description || !date) {
      return res.status(400).json({ success: false, message: 'Missing required fields' });
    }

    const company = await prisma.company.findUnique({ where: { id: req.user.companyId } });
    const conversion = await convertCurrency(Number(amount), currency, company.currency);

    const steps = await getActiveSteps(req.user.companyId);
    const firstStep = steps[0];
    const firstApproverId = firstStep ? await findStepApprover(req.user.companyId, firstStep) : null;

    const expense = await prisma.expense.create({
      data: {
        companyId: req.user.companyId,
        userId: req.user.id,
        amountOriginal: Number(amount),
        originalCurrency: currency,
        amountCompany: conversion.convertedAmount,
        companyCurrency: company.currency,
        exchangeRate: conversion.rate,
        category,
        description,
        expenseDate: new Date(date),
        status: 'PENDING',
        currentStepOrder: firstStep?.stepOrder || null,
        currentApproverId: firstApproverId,
      },
      include: {
        user: { select: { id: true, firstName: true, lastName: true, email: true } },
      },
    });

    res.status(201).json({ success: true, data: { expense } });
  } catch (error) {
    next(error);
  }
});

router.get('/', async (req, res, next) => {
  try {
    const { status } = req.query;
    const where = { companyId: req.user.companyId };

    if (req.user.role === 'EMPLOYEE') {
      where.userId = req.user.id;
    }

    if (req.user.role === 'MANAGER') {
      const team = await prisma.user.findMany({
        where: { managerId: req.user.id },
        select: { id: true },
      });
      where.userId = { in: [req.user.id, ...team.map((u) => u.id)] };
    }

    if (status) where.status = status;

    const expenses = await prisma.expense.findMany({
      where,
      include: {
        user: { select: { id: true, firstName: true, lastName: true, email: true } },
        receipts: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json({ success: true, data: { expenses } });
  } catch (error) {
    next(error);
  }
});

router.get('/my', async (req, res, next) => {
  try {
    const expenses = await prisma.expense.findMany({
      where: { userId: req.user.id },
      include: {
        receipts: true,
        approvalLogs: {
          include: {
            approver: { select: { firstName: true, lastName: true, email: true } },
          },
          orderBy: { createdAt: 'desc' },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json({ success: true, data: { expenses } });
  } catch (error) {
    next(error);
  }
});

router.post('/:id/receipt', upload.single('receipt'), async (req, res, next) => {
  try {
    const expense = await prisma.expense.findUnique({ where: { id: req.params.id } });
    if (!expense) {
      return res.status(404).json({ success: false, message: 'Expense not found' });
    }

    const ocrVendor = req.file?.originalname?.split('.')[0] || null;

    const receipt = await prisma.receipt.create({
      data: {
        expenseId: expense.id,
        fileUrl: `/uploads/receipts/${path.basename(req.file.path)}`,
        mimeType: req.file.mimetype,
        fileSize: req.file.size,
        ocrVendor,
      },
    });

    res.status(201).json({ success: true, data: { receipt } });
  } catch (error) {
    next(error);
  }
});

module.exports = router;

