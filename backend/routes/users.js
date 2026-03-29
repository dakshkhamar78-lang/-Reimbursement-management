import express from 'express';
import { body } from 'express-validator';
import * as userController from '../controllers/userController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// Validation rules
const createUserValidation = [
  body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
  body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
  body('firstName').trim().notEmpty().withMessage('First name required'),
  body('lastName').trim().notEmpty().withMessage('Last name required'),
  body('role').optional().isIn(['admin', 'manager', 'employee']).withMessage('Invalid role'),
  body('department').optional().trim(),
  body('approvalLimit').optional().isFloat({ min: 0 }).withMessage('Approval limit must be positive'),
];

const updateUserValidation = [
  body('firstName').optional().trim(),
  body('lastName').optional().trim(),
  body('department').optional().trim(),
  body('approvalLimit').optional().isFloat({ min: 0 }),
  body('role').optional().isIn(['admin', 'manager', 'employee']),
  body('isActive').optional().isBoolean(),
];

// All routes require authentication
router.use(protect);

// Routes
router.get('/', authorize('admin'), userController.getUsers);
router.get('/stats', authorize('admin'), userController.getUserStats);
router.post('/invite', authorize('admin'), userController.inviteUser);
router.post('/', authorize('admin'), createUserValidation, userController.createUser);
router.get('/:id', userController.getUser);
router.put('/:id', authorize('admin'), updateUserValidation, userController.updateUser);
router.delete('/:id', authorize('admin'), userController.deleteUser);

export default router;
