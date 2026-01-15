import { body, param, query, ValidationChain } from 'express-validator';
import { IssuePriority, IssueStatus, UserRole } from '../types';
import mongoose from 'mongoose';

export const registerValidation: ValidationChain[] = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Name is required')
    .isLength({ min: 2, max: 50 })
    .withMessage('Name must be between 2 and 50 characters'),
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Please provide a valid email')
    .normalizeEmail(),
  body('password')
    .notEmpty()
    .withMessage('Password is required')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters'),
  body('role')
    .optional()
    .isIn(Object.values(UserRole))
    .withMessage('Invalid role'),
];

export const loginValidation: ValidationChain[] = [
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Please provide a valid email')
    .normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required'),
];

export const createIssueValidation: ValidationChain[] = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Title is required')
    .isLength({ min: 3, max: 200 })
    .withMessage('Title must be between 3 and 200 characters'),
  body('description')
    .trim()
    .notEmpty()
    .withMessage('Description is required')
    .isLength({ min: 10, max: 2000 })
    .withMessage('Description must be between 10 and 2000 characters'),
  body('priority')
    .notEmpty()
    .withMessage('Priority is required')
    .isIn(Object.values(IssuePriority))
    .withMessage('Invalid priority value'),
  body('status')
    .optional()
    .isIn(Object.values(IssueStatus))
    .withMessage('Invalid status value'),
  body('assignedTo')
    .optional()
    .custom((value) => {
      if (value && !mongoose.Types.ObjectId.isValid(value)) {
        throw new Error('Invalid user ID for assignedTo');
      }
      return true;
    }),
];

export const updateIssueValidation: ValidationChain[] = [
  body('title')
    .optional()
    .trim()
    .isLength({ min: 3, max: 200 })
    .withMessage('Title must be between 3 and 200 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ min: 10, max: 2000 })
    .withMessage('Description must be between 10 and 2000 characters'),
  body('priority')
    .optional()
    .isIn(Object.values(IssuePriority))
    .withMessage('Invalid priority value'),
  body('status')
    .optional()
    .isIn(Object.values(IssueStatus))
    .withMessage('Invalid status value'),
  body('assignedTo')
    .optional()
    .custom((value) => {
      if (value === null) return true;
      if (!mongoose.Types.ObjectId.isValid(value)) {
        throw new Error('Invalid user ID for assignedTo');
      }
      return true;
    }),
];

export const objectIdValidation: ValidationChain[] = [
  param('id').custom((value) => {
    if (!mongoose.Types.ObjectId.isValid(value)) {
      throw new Error('Invalid ID format');
    }
    return true;
  }),
];

export const paginationValidation: ValidationChain[] = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
  query('status')
    .optional()
    .isIn(Object.values(IssueStatus))
    .withMessage('Invalid status filter'),
  query('priority')
    .optional()
    .isIn(Object.values(IssuePriority))
    .withMessage('Invalid priority filter'),
];
