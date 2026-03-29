import express from 'express';
import * as companyController from '../controllers/companyController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// All routes require authentication
router.use(protect);

router.get('/:id', companyController.getCompany);
router.put('/:id', authorize('admin'), companyController.updateCompany);
router.get('/:id/members', companyController.getCompanyMembers);
router.post('/:id/invite', authorize('admin'), companyController.inviteMember);
router.post('/roles', authorize('admin'), companyController.createRole);
router.get('/roles', companyController.getRoles);

export default router;
