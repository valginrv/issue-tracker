import { Response, NextFunction } from 'express';
import { Issue } from '../models/Issue';
import { User } from '../models/User';
import { NotFoundError, ValidationError, AuthorizationError } from '../utils/errors';
import { AuthRequest } from '../middleware/auth';
import { PaginationQuery } from '../types';

export const createIssue = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      throw new AuthorizationError('User not authenticated');
    }

    const { title, description, priority, status, assignedTo } = req.body;

    // Validate assignedTo user exists if provided
    if (assignedTo) {
      const assignedUser = await User.findById(assignedTo);
      if (!assignedUser) {
        throw new ValidationError('Assigned user not found');
      }
    }

    const issue = await Issue.create({
      title,
      description,
      priority,
      status,
      createdBy: req.user.userId,
      assignedTo: assignedTo || null,
    });

    const populatedIssue = await Issue.findById(issue._id)
      .populate('createdBy', 'name email')
      .populate('assignedTo', 'name email');

    res.status(201).json({
      success: true,
      message: 'Issue created successfully',
      data: populatedIssue,
    });
  } catch (error) {
    next(error);
  }
};

export const getIssues = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { page = '1', limit = '10', status, priority } = req.query as PaginationQuery;

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const filter: Record<string, any> = {};
    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    

    if (req.user && req.user.role === 'USER') {
      filter.assignedTo = req.user.userId;
    }

    // Get issues with pagination
    const [issues, total] = await Promise.all([
      Issue.find(filter)
        .populate('createdBy', 'name email')
        .populate('assignedTo', 'name email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum),
      Issue.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      data: issues,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum),
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getIssueById = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;

    const issue = await Issue.findById(id)
      .populate('createdBy', 'name email role')
      .populate('assignedTo', 'name email role');

    if (!issue) {
      throw new NotFoundError('Issue not found');
    }

    res.status(200).json({
      success: true,
      data: issue,
    });
  } catch (error) {
    next(error);
  }
};

export const updateIssue = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      throw new AuthorizationError('User not authenticated');
    }

    const { id } = req.params;
    const { title, description, priority, status, assignedTo } = req.body;

    const issue = await Issue.findById(id);
    if (!issue) {
      throw new NotFoundError('Issue not found');
    }

    // Validate assignedTo user exists if provided
    if (assignedTo !== undefined && assignedTo !== null) {
      const assignedUser = await User.findById(assignedTo);
      if (!assignedUser) {
        throw new ValidationError('Assigned user not found');
      }
    }

    // Update fields
    if (title !== undefined) issue.title = title;
    if (description !== undefined) issue.description = description;
    if (priority !== undefined) issue.priority = priority;
    if (status !== undefined) issue.status = status;
    if (assignedTo !== undefined) issue.assignedTo = assignedTo || undefined;

    await issue.save();

    const updatedIssue = await Issue.findById(id)
      .populate('createdBy', 'name email')
      .populate('assignedTo', 'name email');

    res.status(200).json({
      success: true,
      message: 'Issue updated successfully',
      data: updatedIssue,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteIssue = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;

    const issue = await Issue.findById(id);
    if (!issue) {
      throw new NotFoundError('Issue not found');
    }

    await Issue.findByIdAndDelete(id);

    res.status(200).json({
      success: true,
      message: 'Issue deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};
