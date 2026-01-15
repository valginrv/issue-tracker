export enum UserRole {
  ADMIN = 'ADMIN',
  USER = 'USER',
}

export enum IssuePriority {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
}

export enum IssueStatus {
  OPEN = 'OPEN',
  IN_PROGRESS = 'IN_PROGRESS',
  CLOSED = 'CLOSED',
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt?: string;
}

export interface Issue {
  _id: string;
  title: string;
  description: string;
  priority: IssuePriority;
  status: IssueStatus;
  createdBy: User | string;
  assignedTo?: User | string;
  createdAt: string;
  updatedAt: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  data: {
    user: User;
    token: string;
  };
}

export interface IssuesResponse {
  success: boolean;
  data: Issue[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export interface IssueResponse {
  success: boolean;
  data: Issue;
  message?: string;
}

export interface ErrorResponse {
  success: false;
  message: string;
  errors?: string[];
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
}

export interface CreateIssueData {
  title: string;
  description: string;
  priority: IssuePriority;
  status?: IssueStatus;
  assignedTo?: string;
}

export interface UpdateIssueData {
  title?: string;
  description?: string;
  priority?: IssuePriority;
  status?: IssueStatus;
  assignedTo?: string | null;
}

export interface IssueFilters {
  status?: IssueStatus;
  priority?: IssuePriority;
  page?: number;
  limit?: number;
}
