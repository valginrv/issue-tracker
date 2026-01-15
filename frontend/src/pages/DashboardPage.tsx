import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { Loading } from '../components/Loading';
import { DeleteConfirmModal } from '../components/DeleteConfirmModal';
import { issueApi } from '../api/issues';
import { Issue, IssueFilters, IssueStatus, IssuePriority, User } from '../types';
import { handleApiError } from '../api/client';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

export const DashboardPage: React.FC = () => {
  const [issues, setIssues] = useState<Issue[]>([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState<IssueFilters & { assignedToMe?: boolean }>({
    page: 1,
    limit: 10,
  });
  const { isAdmin } = useAuth();

  const [deleteModal, setDeleteModal] = useState<{
    open: boolean;
    issueId: string | null;
    issueTitle: string;
    loading: boolean;
  }>({
    open: false,
    issueId: null,
    issueTitle: '',
    loading: false,
  });

  const fetchIssues = async () => {
    setLoading(true);
    try {
      const apiFilters = {
        ...filters,
        assignedToMe: filters.assignedToMe ? 'true' : undefined,
      };
      const response = await issueApi.getAll(apiFilters);
      setIssues(response.data);
      setPagination(response.pagination);
    } catch (error) {
      toast.error(handleApiError(error));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIssues();
  }, [filters]);

  // Client-side search filter
  const filteredIssues = issues.filter((issue) => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      issue.title.toLowerCase().includes(query) || issue.description.toLowerCase().includes(query)
    );
  });

  const openDeleteModal = (id: string, title: string) => {
    setDeleteModal({ open: true, issueId: id, issueTitle: title, loading: false });
  };

  const closeDeleteModal = () => {
    setDeleteModal({ open: false, issueId: null, issueTitle: '', loading: false });
  };

  const confirmDelete = async () => {
    if (!deleteModal.issueId) return;
    setDeleteModal((prev) => ({ ...prev, loading: true }));

    try {
      await issueApi.delete(deleteModal.issueId);
      toast.success('Issue deleted successfully');
      closeDeleteModal();
      fetchIssues();
    } catch (error) {
      toast.error(handleApiError(error));
      setDeleteModal((prev) => ({ ...prev, loading: false }));
    }
  };

  const getPriorityColor = (priority: IssuePriority) => {
    switch (priority) {
      case IssuePriority.HIGH:
        return 'bg-red-100 text-red-600 font-semibold';
      case IssuePriority.MEDIUM:
        return 'bg-orange-100 text-orange-600 font-semibold';
      case IssuePriority.LOW:
        return 'bg-green-100 text-green-600 font-semibold';
    }
  };

  const getStatusColor = (status: IssueStatus) => {
    switch (status) {
      case IssueStatus.OPEN:
        return 'text-blue-600';
      case IssueStatus.IN_PROGRESS:
        return 'text-gray-600';
      case IssueStatus.CLOSED:
        return 'text-gray-600';
    }
  };

  const getStatusIcon = (status: IssueStatus) => {
    switch (status) {
      case IssueStatus.OPEN:
        return (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        );
      case IssueStatus.IN_PROGRESS:
        return (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        );
      case IssueStatus.CLOSED:
        return (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        );
    }
  };

  const getAssignedTo = (issue: Issue): string => {
    if (!issue.assignedTo) return '';
    if (typeof issue.assignedTo === 'object') {
      return (issue.assignedTo as User).name;
    }
    return '';
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Search and Filters Bar */}
        <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
          <div className="flex flex-col lg:flex-row gap-4 items-center">
            {/* Search Box */}
            <div className="flex-1 w-full lg:max-w-md">
              <div className="relative">
                <svg
                  className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
                <input
                  type="text"
                  placeholder="Search issues..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
              </div>
            </div>

            {/* Status Filter */}
            <div className="w-full lg:w-48">
              <select
                className="w-full px-4 py-2.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                value={filters.status || ''}
                onChange={(e) =>
                  setFilters({ ...filters, status: e.target.value as IssueStatus, page: 1 })
                }
              >
                <option value="">All Status</option>
                {Object.values(IssueStatus).map((status) => (
                  <option key={status} value={status}>
                    {status.replace('_', ' ')}
                  </option>
                ))}
              </select>
            </div>

            {/* Priority Filter */}
            <div className="w-full lg:w-48">
              <select
                className="w-full px-4 py-2.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                value={filters.priority || ''}
                onChange={(e) =>
                  setFilters({ ...filters, priority: e.target.value as IssuePriority, page: 1 })
                }
              >
                <option value="">All Priority</option>
                {Object.values(IssuePriority).map((priority) => (
                  <option key={priority} value={priority}>
                    {priority}
                  </option>
                ))}
              </select>
            </div>

            {/* New Issue Button - Admin Only */}
            {isAdmin && (
              <Link
                to="/issues/create"
                className="w-full lg:w-auto bg-primary-600 hover:bg-primary-700 text-white px-6 py-2.5 rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 4v16m8-8H4"
                  />
                </svg>
                New Issue
              </Link>
            )}
          </div>
        </div>

        {/* Issues List */}
        {loading ? (
          <Loading />
        ) : filteredIssues.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm p-12 text-center">
            <svg
              className="w-16 h-16 text-gray-300 mx-auto mb-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
            <p className="text-gray-500 text-lg mb-4">
              {searchQuery ? 'No issues match your search' : 'No issues found'}
            </p>
            {isAdmin && !searchQuery && (
              <Link to="/issues/create" className="btn-primary inline-block">
                Create First Issue
              </Link>
            )}
          </div>
        ) : (
          <>
            <div className="space-y-4">
              {filteredIssues.map((issue) => (
                <div
                  key={issue._id}
                  className="bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow p-5"
                >
                  <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
                    {/* Left side - Issue info */}
                    <div className="flex-1 min-w-0">
                      {/* Title with Priority Badge */}
                      <div className="flex items-start gap-3 mb-2">
                        <Link
                          to={`/issues/${issue._id}`}
                          className="text-lg font-semibold text-gray-900 hover:text-primary-600 transition-colors"
                        >
                          {issue.title}
                        </Link>
                        <span
                          className={`px-2.5 py-0.5 rounded text-xs uppercase ${getPriorityColor(issue.priority)}`}
                        >
                          {issue.priority}
                        </span>
                      </div>

                      {/* Description */}
                      <p className="text-gray-600 text-sm mb-3 line-clamp-2">{issue.description}</p>

                      {/* Meta info */}
                      <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500">
                        <span className="flex items-center gap-1">
                          Created by{' '}
                          {typeof issue.createdBy === 'object'
                            ? (issue.createdBy as User).name
                            : 'Unknown'}
                        </span>
                        {getAssignedTo(issue) && (
                          <span className="flex items-center gap-1">
                            Assigned to {getAssignedTo(issue)}
                          </span>
                        )}
                        <span className="flex items-center gap-1">
                          {new Date(issue.createdAt).toLocaleDateString('en-US', {
                            month: 'numeric',
                            day: 'numeric',
                            year: 'numeric',
                          })}
                        </span>
                      </div>
                    </div>

                    {/* Right side - Status and Actions */}
                    <div className="flex items-center gap-3">
                      {/* Status Badge */}
                      <div className={`flex items-center gap-1.5 ${getStatusColor(issue.status)}`}>
                        {getStatusIcon(issue.status)}
                        <span className="text-sm font-medium uppercase">
                          {issue.status.replace('_', ' ')}
                        </span>
                      </div>

                      {/* Action Buttons */}
                      <Link
                        to={`/issues/${issue._id}/edit`}
                        className="p-2 text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                        title="Edit"
                      >
                        <svg
                          className="w-5 h-5"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                          />
                        </svg>
                      </Link>

                      {isAdmin && (
                        <button
                          onClick={() => openDeleteModal(issue._id, issue.title)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Delete"
                        >
                          <svg
                            className="w-5 h-5"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                            />
                          </svg>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination */}
            {pagination.pages > 1 && (
              <div className="mt-8 flex justify-center items-center gap-2">
                <button
                  onClick={() => setFilters({ ...filters, page: pagination.page - 1 })}
                  disabled={pagination.page === 1}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Previous
                </button>
                <span className="text-gray-700 font-medium px-4">
                  {pagination.page} / {pagination.pages}
                </span>
                <button
                  onClick={() => setFilters({ ...filters, page: pagination.page + 1 })}
                  disabled={pagination.page === pagination.pages}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>

      <DeleteConfirmModal
        open={deleteModal.open}
        title="Delete Issue"
        message={`Are you sure you want to delete "${deleteModal.issueTitle}"? This action cannot be undone.`}
        loading={deleteModal.loading}
        onConfirm={confirmDelete}
        onCancel={closeDeleteModal}
      />
    </div>
  );
};
