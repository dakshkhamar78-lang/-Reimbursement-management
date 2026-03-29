const express = require('express');
const bcrypt = require('bcryptjs');

const prisma = require('../config/prisma');
const { signToken } = require('../utils/token');
const { resolveCurrencyByCountry } = require('../utils/countryCurrency');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.post('/signup', async (req, res, next) => {
  try {
    const { companyName, country, firstName, lastName, email, password } = req.body;

    if (!companyName || !country || !firstName || !lastName || !email || !password) {
      return res.status(400).json({ success: false, message: 'Missing required fields' });
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return res.status(409).json({ success: false, message: 'Email already exists' });
    }

    const currency = await resolveCurrencyByCountry(country);
    const passwordHash = await bcrypt.hash(password, 10);

    const result = await prisma.$transaction(async (tx) => {
      const company = await tx.company.create({
        data: {
          name: companyName,
          country,
          currency,
        },
      });

      const admin = await tx.user.create({
        data: {
          companyId: company.id,
          firstName,
          lastName,
          email,
          passwordHash,
          role: 'ADMIN',
        },
      });

      await tx.approvalStep.createMany({
        data: [
          { companyId: company.id, stepOrder: 1, name: 'Manager Review', roleRequired: 'MANAGER' },
          { companyId: company.id, stepOrder: 2, name: 'Finance Review', roleRequired: 'FINANCE' },
          { companyId: company.id, stepOrder: 3, name: 'Director Review', roleRequired: 'DIRECTOR' },
        ],
      });

      return { company, admin };
    });

    const token = signToken(result.admin);
    res.status(201).json({
      success: true,
      data: {
        token,
        user: result.admin,
        company: result.company,
      },
    });
  } catch (error) {
    next(error);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await prisma.user.findUnique({
      where: { email },
      include: { company: true },
    });

    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const matched = await bcrypt.compare(password, user.passwordHash);
    if (!matched) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const token = signToken(user);
    res.json({ success: true, data: { token, user } });
  } catch (error) {
    next(error);
  }
});

router.get('/me', protect, async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      include: {
        company: true,
        manager: { select: { id: true, firstName: true, lastName: true } },
      },
    });

    res.json({ success: true, data: { user } });
  } catch (error) {
    next(error);
  }
});

module.exports = router;

