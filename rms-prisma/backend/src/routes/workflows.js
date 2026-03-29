const express = require('express');

const prisma = require('../config/prisma');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect, authorize('ADMIN'));

router.get('/steps', async (req, res, next) => {
  try {
    const steps = await prisma.approvalStep.findMany({
      where: { companyId: req.user.companyId },
      orderBy: { stepOrder: 'asc' },
    });

    res.json({ success: true, data: { steps } });
  } catch (error) {
    next(error);
  }
});

router.put('/steps', async (req, res, next) => {
  try {
    const { steps } = req.body;
    if (!Array.isArray(steps) || steps.length === 0) {
      return res.status(400).json({ success: false, message: 'steps array is required' });
    }

    await prisma.$transaction(async (tx) => {
      await tx.approvalStep.deleteMany({ where: { companyId: req.user.companyId } });
      await tx.approvalStep.createMany({
        data: steps.map((step) => ({
          companyId: req.user.companyId,
          stepOrder: Number(step.stepOrder),
          name: step.name,
          roleRequired: step.roleRequired,
          specificApproverId: step.specificApproverId || null,
          isActive: step.isActive !== false,
        })),
      });
    });

    const updated = await prisma.approvalStep.findMany({
      where: { companyId: req.user.companyId },
      orderBy: { stepOrder: 'asc' },
    });

    res.json({ success: true, data: { steps: updated } });
  } catch (error) {
    next(error);
  }
});

router.get('/rules', async (req, res, next) => {
  try {
    const rules = await prisma.approvalRule.findMany({
      where: { companyId: req.user.companyId },
      orderBy: { createdAt: 'desc' },
    });

    res.json({ success: true, data: { rules } });
  } catch (error) {
    next(error);
  }
});

router.post('/rules', async (req, res, next) => {
  try {
    const { name, type, stepOrder, thresholdPercent, specificApproverId, enabled = true } = req.body;

    const rule = await prisma.approvalRule.create({
      data: {
        companyId: req.user.companyId,
        name,
        type,
        stepOrder: stepOrder ?? null,
        thresholdPercent: thresholdPercent ?? null,
        specificApproverId: specificApproverId ?? null,
        enabled,
      },
    });

    res.status(201).json({ success: true, data: { rule } });
  } catch (error) {
    next(error);
  }
});

router.put('/rules/:id', async (req, res, next) => {
  try {
    const { name, type, stepOrder, thresholdPercent, specificApproverId, enabled } = req.body;

    const rule = await prisma.approvalRule.update({
      where: { id: req.params.id },
      data: {
        name: name ?? undefined,
        type: type ?? undefined,
        stepOrder: stepOrder !== undefined ? stepOrder : undefined,
        thresholdPercent: thresholdPercent !== undefined ? thresholdPercent : undefined,
        specificApproverId: specificApproverId !== undefined ? specificApproverId : undefined,
        enabled: enabled !== undefined ? enabled : undefined,
      },
    });

    res.json({ success: true, data: { rule } });
  } catch (error) {
    next(error);
  }
});

router.delete('/rules/:id', async (req, res, next) => {
  try {
    await prisma.approvalRule.delete({ where: { id: req.params.id } });
    res.json({ success: true, data: { message: 'Rule deleted' } });
  } catch (error) {
    next(error);
  }
});

module.exports = router;

