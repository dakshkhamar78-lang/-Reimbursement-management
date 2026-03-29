export const ROLES = {
  ADMIN: 'admin',
  MANAGER: 'manager',
  FINANCE: 'finance',
  DIRECTOR: 'director',
  EMPLOYEE: 'employee',
};

export const EXPENSE_STATUS = {
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
  NEEDS_REVISION: 'needs_revision',
};

export const APPROVAL_STATUS = {
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
};

export const APPROVAL_FLOW_TYPES = {
  SEQUENTIAL: 'sequential',
  PARALLEL: 'parallel',
  CONDITIONAL: 'conditional',
};

export const CONDITION_TYPES = {
  AMOUNT: 'amount',
  CATEGORY: 'category',
  HYBRID: 'hybrid',
};

export const CURRENCIES = {
  USD: 'USD',
  EUR: 'EUR',
  GBP: 'GBP',
  JPY: 'JPY',
  CAD: 'CAD',
  AUD: 'AUD',
  INR: 'INR',
};

export const COUNTRY_TO_CURRENCY = {
  US: 'USD',
  GB: 'GBP',
  EU: 'EUR',
  DE: 'EUR',
  FR: 'EUR',
  IT: 'EUR',
  ES: 'EUR',
  JP: 'JPY',
  CA: 'CAD',
  AU: 'AUD',
  IN: 'INR',
};

export const EXPENSE_CATEGORIES = [
  'Travel',
  'Meals & Entertainment',
  'Office Supplies',
  'Equipment',
  'Software & Subscriptions',
  'Professional Services',
  'Marketing & Advertising',
  'Training & Education',
  'Healthcare',
  'Transportation',
  'Accommodation',
  'Utilities',
  'Rent',
  'Insurance',
  'Other',
];

export const PERMISSIONS = {
  // Admin permissions
  MANAGE_COMPANY: 'manage_company',
  MANAGE_USERS: 'manage_users',
  MANAGE_WORKFLOWS: 'manage_workflows',
  VIEW_ALL_EXPENSES: 'view_all_expenses',
  APPROVE_ALL_EXPENSES: 'approve_all_expenses',
  
  // Manager permissions
  APPROVE_EXPENSES: 'approve_expenses',
  VIEW_TEAM_EXPENSES: 'view_team_expenses',
  
  // Employee permissions
  SUBMIT_EXPENSES: 'submit_expenses',
  VIEW_OWN_EXPENSES: 'view_own_expenses',
};
