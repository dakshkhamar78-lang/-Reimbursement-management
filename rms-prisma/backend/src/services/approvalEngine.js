const prisma = require('../config/prisma');

async function getActiveSteps(companyId) {
  return prisma.approvalStep.findMany({
    where: { companyId, isActive: true },
    orderBy: { stepOrder: 'asc' },
  });
}

async function getRuleSet(companyId, stepOrder) {
  return prisma.approvalRule.findMany({
    where: {
      companyId,
      enabled: true,
      OR: [{ stepOrder }, { stepOrder: null }],
    },
  });
}

async function findStepApprover(companyId, step) {
  if (!step) return null;
  if (step.specificApproverId) return step.specificApproverId;

  const user = await prisma.user.findFirst({
    where: { companyId, role: step.roleRequired, isActive: true },
    orderBy: { createdAt: 'asc' },
  });

  return user?.id || null;
}

async function canMoveToNextStep(expense) {
  const stepOrder = expense.currentStepOrder;
  const rules = await getRuleSet(expense.companyId, stepOrder);

  const approvals = await prisma.approvalLog.findMany({
    where: {
      expenseId: expense.id,
      stepOrder,
      action: 'APPROVED',
    },
  });

  const step = await prisma.approvalStep.findFirst({
    where: { companyId: expense.companyId, stepOrder },
  });

  const candidateApprovers = await prisma.user.findMany({
    where: step?.specificApproverId
      ? { id: step.specificApproverId, companyId: expense.companyId }
      : { companyId: expense.companyId, role: step?.roleRequired, isActive: true },
    select: { id: true },
  });

  const total = Math.max(candidateApprovers.length, 1);
  const approvedCount = approvals.length;
  const approvalPercent = (approvedCount / total) * 100;

  if (rules.length === 0) return approvedCount >= 1;

  let percentagePass = false;
  let specificPass = false;

  for (const rule of rules) {
    if (rule.type === 'PERCENTAGE') {
      const threshold = Number(rule.thresholdPercent || 100);
      if (approvalPercent >= threshold) percentagePass = true;
    }
    if (rule.type === 'SPECIFIC' && rule.specificApproverId) {
      if (approvals.some((log) => log.approverId === rule.specificApproverId)) {
        specificPass = true;
      }
    }
    if (rule.type === 'HYBRID') {
      const threshold = Number(rule.thresholdPercent || 100);
      const pct = approvalPercent >= threshold;
      const sp = rule.specificApproverId
        ? approvals.some((log) => log.approverId === rule.specificApproverId)
        : false;
      if (pct || sp) return true;
    }
  }

  const hasPercentageRule = rules.some((r) => r.type === 'PERCENTAGE');
  const hasSpecificRule = rules.some((r) => r.type === 'SPECIFIC');

  if (hasPercentageRule && hasSpecificRule) return percentagePass && specificPass;
  if (hasPercentageRule) return percentagePass;
  if (hasSpecificRule) return specificPass;
  return approvedCount >= 1;
}

async function moveExpenseToNextStep(expenseId) {
  const expense = await prisma.expense.findUnique({ where: { id: expenseId } });
  if (!expense) throw new Error('Expense not found');

  const steps = await getActiveSteps(expense.companyId);
  if (steps.length === 0) {
    await prisma.expense.update({
      where: { id: expense.id },
      data: {
        status: 'APPROVED',
        approvedAt: new Date(),
        currentApproverId: null,
        currentStepOrder: null,
      },
    });
    return { done: true, status: 'APPROVED' };
  }

  const currentIndex = steps.findIndex((s) => s.stepOrder === expense.currentStepOrder);
  const next = steps[currentIndex + 1];

  if (!next) {
    await prisma.expense.update({
      where: { id: expense.id },
      data: {
        status: 'APPROVED',
        approvedAt: new Date(),
        currentApproverId: null,
        currentStepOrder: null,
      },
    });
    return { done: true, status: 'APPROVED' };
  }

  const nextApproverId = await findStepApprover(expense.companyId, next);

  await prisma.expense.update({
    where: { id: expense.id },
    data: {
      status: 'PENDING',
      currentStepOrder: next.stepOrder,
      currentApproverId: nextApproverId,
    },
  });

  return { done: false, status: 'PENDING', nextStep: next.stepOrder, nextApproverId };
}

module.exports = {
  getActiveSteps,
  findStepApprover,
  canMoveToNextStep,
  moveExpenseToNextStep,
};

