import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { Loading } from '../components/Loading';
import { issueApi } from '../api/issues';
import { Issue, IssuePriority, IssueStatus, User } from '../types';
import { handleApiError } from '../api/client';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

export const IssueDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [issue, setIssue] = useState<Issue | null>(null);
  const [loading, setLoading] = useState(true);
  const { isAdmin } = useAuth();

  useEffect(() => {
    const fetchIssue = async () => {
      if (!id) return;
      try {
        const response = await issueApi.getById(id);
        setIssue(response.data);
      } catch (error) {
        toast.error(handleApiError(error));
        navigate('/dashboard');
      } finally {
        setLoading(false);
      }
    };
    fetchIssue();
  }, [id, navigate]);

  const handleDelete = async () => {
    if (!id || !window.confirm('Are you sure you want to delete this issue?')) return;

    try {
      await issueApi.delete(id);
      toast.success('Issue deleted successfully');
      navigate('/dashboard');
    } catch (error) {
      toast.error(handleApiError(error));
    }
  };

  const getPriorityColor = (priority: IssuePriority) => {
    switch (priority) {
      case IssuePriority.HIGH:
        return 'bg-red-100 text-red-800';
      case IssuePriority.MEDIUM:
        return 'bg-yellow-100 text-yellow-800';
      case IssuePriority.LOW:
        return 'bg-green-100 text-green-800';
    }
  };

  const getStatusColor = (status: IssueStatus) => {
    switch (status) {
      case IssueStatus.OPEN:
        return 'bg-blue-100 text-blue-800';
      case IssueStatus.IN_PROGRESS:
        return 'bg-purple-100 text-purple-800';
      case IssueStatus.CLOSED:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <Loading />
      </div>
    );
  }

  if (!issue) {
    return null;
  }

  const createdBy = issue.createdBy as User;
  const assignedTo = issue.assignedTo as User | undefined;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6 flex justify-between items-start">
          <div>
            <Link to="/dashboard" className="text-primary-600 hover:text-primary-700 mb-2 inline-block">
              ← Back to Dashboard
            </Link>
            <h1 className="text-3xl font-bold text-gray-900">{issue.title}</h1>
          </div>
          <div className="flex gap-2">
            <Link to={`/issues/${issue._id}/edit`} className="btn-secondary">
              Edit
            </Link>
            {isAdmin && (
              <button onClick={handleDelete} className="btn-danger">
                Delete
              </button>
            )}
          </div>
        </div>

        <div className="card space-y-6">
          <div className="flex gap-3">
            <span className={`px-4 py-2 rounded-full text-sm font-medium ${getPriorityColor(issue.priority)}`}>
              {issue.priority} Priority
            </span>
            <span className={`px-4 py-2 rounded-full text-sm font-medium ${getStatusColor(issue.status)}`}>
              {issue.status.replace('_', ' ')}
            </span>
          </div>

          <div>
            <h2 className="text-lg font-semibold text-gray-900 mb-2">Description</h2>
            <p className="text-gray-700 whitespace-pre-wrap">{issue.description}</p>
          </div>

          <div className="border-t pt-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Details</h2>
            <dl className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <dt className="text-sm font-medium text-gray-500">Created By</dt>
                <dd className="mt-1 text-sm text-gray-900">
                  {createdBy.name} ({createdBy.email})
                </dd>
              </div>

              <div>
                <dt className="text-sm font-medium text-gray-500">Assigned To</dt>
                <dd className="mt-1 text-sm text-gray-900">
                  {assignedTo ? `${assignedTo.name} (${assignedTo.email})` : 'Unassigned'}
                </dd>
              </div>

              <div>
                <dt className="text-sm font-medium text-gray-500">Created At</dt>
                <dd className="mt-1 text-sm text-gray-900">
                  {new Date(issue.createdAt).toLocaleString()}
                </dd>
              </div>

              <div>
                <dt className="text-sm font-medium text-gray-500">Last Updated</dt>
                <dd className="mt-1 text-sm text-gray-900">
                  {new Date(issue.updatedAt).toLocaleString()}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
};
