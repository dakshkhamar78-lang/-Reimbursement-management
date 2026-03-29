const express = require('express');

const prisma = require('../config/prisma');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect, authorize('ADMIN', 'MANAGER', 'FINANCE', 'DIRECTOR'));

router.get('/dashboard', async (req, res, next) => {
  try {
    const where = { companyId: req.user.companyId };

    const [total, pending, approved, rejected, grouped] = await Promise.all([
      prisma.expense.aggregate({
        where,
        _sum: { amountCompany: true },
        _count: { _all: true },
      }),
      prisma.expense.count({ where: { ...where, status: 'PENDING' } }),
      prisma.expense.count({ where: { ...where, status: 'APPROVED' } }),
      prisma.expense.count({ where: { ...where, status: 'REJECTED' } }),
      prisma.expense.groupBy({
        by: ['category'],
        where,
        _sum: { amountCompany: true },
        _count: { _all: true },
      }),
    ]);

    const totalCount = approved + rejected + pending;
    const approvalRate = totalCount > 0 ? Number(((approved / totalCount) * 100).toFixed(2)) : 0;

    res.json({
      success: true,
      data: {
        totalExpenses: Number(total._sum.amountCompany || 0),
        totalCount: total._count._all,
        pendingCount: pending,
        approvedCount: approved,
        rejectedCount: rejected,
        approvalRate,
        categoryBreakdown: grouped.map((item) => ({
          category: item.category,
          amount: Number(item._sum.amountCompany || 0),
          count: item._count._all,
        })),
      },
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;

