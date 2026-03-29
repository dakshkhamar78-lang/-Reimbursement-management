const bcrypt = require('bcryptjs');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash('Password@123', 10);

  const company = await prisma.company.upsert({
    where: { id: 'seed-company' },
    update: {},
    create: {
      id: 'seed-company',
      name: 'Acme Reimbursements',
      country: 'India',
      currency: 'INR',
    },
  });

  const admin = await prisma.user.upsert({
    where: { email: 'admin@acme.com' },
    update: {},
    create: {
      firstName: 'Aarav',
      lastName: 'Admin',
      email: 'admin@acme.com',
      passwordHash,
      role: 'ADMIN',
      companyId: company.id,
    },
  });

  const manager = await prisma.user.upsert({
    where: { email: 'manager@acme.com' },
    update: {},
    create: {
      firstName: 'Meera',
      lastName: 'Manager',
      email: 'manager@acme.com',
      passwordHash,
      role: 'MANAGER',
      companyId: company.id,
      createdById: admin.id,
    },
  });

  const finance = await prisma.user.upsert({
    where: { email: 'finance@acme.com' },
    update: {},
    create: {
      firstName: 'Farhan',
      lastName: 'Finance',
      email: 'finance@acme.com',
      passwordHash,
      role: 'FINANCE',
      companyId: company.id,
      createdById: admin.id,
    },
  });

  const employee = await prisma.user.upsert({
    where: { email: 'employee@acme.com' },
    update: {},
    create: {
      firstName: 'Esha',
      lastName: 'Employee',
      email: 'employee@acme.com',
      passwordHash,
      role: 'EMPLOYEE',
      companyId: company.id,
      managerId: manager.id,
      createdById: admin.id,
    },
  });

  await prisma.approvalStep.deleteMany({ where: { companyId: company.id } });
  await prisma.approvalStep.createMany({
    data: [
      { companyId: company.id, stepOrder: 1, name: 'Manager Review', roleRequired: 'MANAGER' },
      { companyId: company.id, stepOrder: 2, name: 'Finance Review', roleRequired: 'FINANCE' },
    ],
  });

  await prisma.approvalRule.deleteMany({ where: { companyId: company.id } });
  await prisma.approvalRule.createMany({
    data: [
      {
        companyId: company.id,
        name: 'Manager 60% threshold',
        type: 'PERCENTAGE',
        stepOrder: 1,
        thresholdPercent: 60,
      },
      {
        companyId: company.id,
        name: 'Finance specific approver',
        type: 'SPECIFIC',
        stepOrder: 2,
        specificApproverId: finance.id,
      },
    ],
  });

  await prisma.expense.create({
    data: {
      companyId: company.id,
      userId: employee.id,
      amountOriginal: 120,
      originalCurrency: 'USD',
      amountCompany: 9960,
      companyCurrency: 'INR',
      exchangeRate: 83,
      category: 'Travel',
      description: 'Client travel reimbursement',
      expenseDate: new Date(),
      status: 'PENDING',
      currentStepOrder: 1,
      currentApproverId: manager.id,
    },
  });

  console.log('Seed complete:');
  console.log('admin@acme.com / Password@123');
  console.log('manager@acme.com / Password@123');
  console.log('finance@acme.com / Password@123');
  console.log('employee@acme.com / Password@123');
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

