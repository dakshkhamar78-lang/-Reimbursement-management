import express from 'express';
import { body } from 'express-validator';
import * as expenseController from '../controllers/expenseController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// Validation rules
const createExpenseValidation = [
  body('amount').isFloat({ min: 0.01 }).withMessage('Amount must be greater than 0'),
  body('currency').isString().isLength({ min: 3, max: 3 }).withMessage('Valid currency required'),
  body('category').trim().notEmpty().withMessage('Category required'),
  body('description').trim().isLength({ min: 10 }).withMessage('Description must be at least 10 characters'),
  body('date').isISO8601().withMessage('Valid date required'),
];

// Routes
router.use(protect); // All routes require authentication

router.get('/', expenseController.getExpenses);
router.get('/my', expenseController.getMyExpenses);
router.get('/categories', expenseController.getCategories);
router.get('/pending', authorize('admin', 'manager'), expenseController.getPendingExpenses);
router.put('/:id/approve', authorize('admin', 'manager'), expenseController.approveExpense);
router.put('/:id/reject', authorize('admin', 'manager'), expenseController.rejectExpense);
router.get('/:id', expenseController.getExpense);
router.post('/', createExpenseValidation, expenseController.createExpense);
router.put('/:id', expenseController.updateExpense);
router.delete('/:id', expenseController.deleteExpense);
router.post('/scan', expenseController.upload.single('receipt'), expenseController.scanReceipt);
router.post('/:id/receipt', expenseController.upload.single('receipt'), expenseController.uploadReceipt);

export default router;
