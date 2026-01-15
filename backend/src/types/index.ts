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

export interface IUser {
  _id: string;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  createdAt: Date;
}

export interface IIssue {
  _id: string;
  title: string;
  description: string;
  priority: IssuePriority;
  status: IssueStatus;
  createdBy: string | IUser;
  assignedTo?: string | IUser;
  createdAt: Date;
  updatedAt: Date;
}

export interface JWTPayload {
  userId: string;
  email: string;
  role: UserRole;
}

export interface PaginationQuery {
  page?: string;
  limit?: string;
  status?: IssueStatus;
  priority?: IssuePriority;
}
