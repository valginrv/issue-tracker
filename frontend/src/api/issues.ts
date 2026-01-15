import { api } from './client';
import {
  IssuesResponse,
  IssueResponse,
  CreateIssueData,
  UpdateIssueData,
  IssueFilters,
} from '../types';

export const issueApi = {
  getAll: async (filters?: IssueFilters): Promise<IssuesResponse> => {
    const params = new URLSearchParams();
    if (filters?.status) params.append('status', filters.status);
    if (filters?.priority) params.append('priority', filters.priority);
    if (filters?.page) params.append('page', filters.page.toString());
    if (filters?.limit) params.append('limit', filters.limit.toString());

    const response = await api.get<IssuesResponse>(`/issues?${params.toString()}`);
    return response.data;
  },

  getById: async (id: string): Promise<IssueResponse> => {
    const response = await api.get<IssueResponse>(`/issues/${id}`);
    return response.data;
  },

  create: async (data: CreateIssueData): Promise<IssueResponse> => {
    const response = await api.post<IssueResponse>('/issues', data);
    return response.data;
  },

  update: async (id: string, data: UpdateIssueData): Promise<IssueResponse> => {
    const response = await api.patch<IssueResponse>(`/issues/${id}`, data);
    return response.data;
  },

  delete: async (id: string): Promise<{ success: boolean; message: string }> => {
    const response = await api.delete<{ success: boolean; message: string }>(`/issues/${id}`);
    return response.data;
  },
};
