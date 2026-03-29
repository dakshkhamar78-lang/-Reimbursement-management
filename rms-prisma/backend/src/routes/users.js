const express = require('express');
const bcrypt = require('bcryptjs');

const prisma = require('../config/prisma');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.post('/', authorize('ADMIN'), async (req, res, next) => {
  try {
    const { firstName, lastName, email, password, role, managerId } = req.body;

    if (!firstName || !lastName || !email || !password || !role) {
      return res.status(400).json({ success: false, message: 'Missing required fields' });
    }

    if (role === 'EMPLOYEE' && !managerId) {
      return res.status(400).json({ success: false, message: 'Employee must have managerId' });
    }

    const exists = await prisma.user.findUnique({ where: { email } });
    if (exists) {
      return res.status(409).json({ success: false, message: 'Email already exists' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: {
        firstName,
        lastName,
        email,
        passwordHash,
        role,
        managerId: managerId || null,
        companyId: req.user.companyId,
        createdById: req.user.id,
      },
    });

    res.status(201).json({ success: true, data: { user } });
  } catch (error) {
    next(error);
  }
});

router.get('/', authorize('ADMIN', 'MANAGER'), async (req, res, next) => {
  try {
    const where = { companyId: req.user.companyId };

    if (req.user.role === 'MANAGER') {
      where.OR = [{ id: req.user.id }, { managerId: req.user.id }];
    }

    const users = await prisma.user.findMany({
      where,
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        role: true,
        managerId: true,
        isActive: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json({ success: true, data: { users } });
  } catch (error) {
    next(error);
  }
});

router.put('/:id', authorize('ADMIN'), async (req, res, next) => {
  try {
    const { role, managerId, isActive } = req.body;

    if (role === 'EMPLOYEE' && !managerId) {
      return res.status(400).json({ success: false, message: 'Employee must have managerId' });
    }

    const user = await prisma.user.update({
      where: { id: req.params.id },
      data: {
        role: role || undefined,
        managerId: managerId !== undefined ? managerId : undefined,
        isActive: typeof isActive === 'boolean' ? isActive : undefined,
      },
    });

    res.json({ success: true, data: { user } });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', authorize('ADMIN'), async (req, res, next) => {
  try {
    await prisma.user.update({
      where: { id: req.params.id },
      data: { isActive: false },
    });
    res.json({ success: true, data: { message: 'User deactivated' } });
  } catch (error) {
    next(error);
  }
});

module.exports = router;

