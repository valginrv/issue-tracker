import { Router } from 'express';
import {
  createIssue,
  getIssues,
  getIssueById,
  updateIssue,
  deleteIssue,
} from '../controllers/issueController';
import {
  createIssueValidation,
  updateIssueValidation,
  objectIdValidation,
  paginationValidation,
} from '../utils/validation';
import { validateRequest } from '../middleware/errorHandler';
import { authenticate, authorize } from '../middleware/auth';
import { UserRole } from '../types';

const router = Router();

// All routes require authentication
router.use(authenticate);

router.post('/', createIssueValidation, validateRequest, createIssue);
router.get('/', paginationValidation, validateRequest, getIssues);
router.get('/:id', objectIdValidation, validateRequest, getIssueById);
router.patch('/:id', objectIdValidation, updateIssueValidation, validateRequest, updateIssue);
router.delete('/:id', authorize(UserRole.ADMIN), objectIdValidation, validateRequest, deleteIssue);

export default router;
