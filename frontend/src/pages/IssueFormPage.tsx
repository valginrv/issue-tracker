import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Navbar } from '../components/Navbar';
import { Loading } from '../components/Loading';
import { issueApi } from '../api/issues';
import { CreateIssueData, IssuePriority, IssueStatus, User } from '../types';
import { handleApiError, api } from '../api/client';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
// eslint-disable-next-line react-hooks/rules-of-hooks

export const IssueFormPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { isAdmin } = useAuth(); 
  const [isLoading, setIsLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(!!id);
  const [users, setUsers] = useState<User[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const isEditMode = !!id;

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<CreateIssueData>();

  // Fetch all users for assignment dropdown
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await api.get<{ success: boolean; data: User[] }>('/auth/users');
        setUsers(response.data.data);
      } catch (error) {
        toast.error('Failed to load users');
      } finally {
        setLoadingUsers(false);
      }
    };
    fetchUsers();
  }, []);

  useEffect(() => {
    if (id) {
      const fetchIssue = async () => {
        try {
          const response = await issueApi.getById(id);
          const assignedToId = typeof response.data.assignedTo === 'object' 
            ? response.data.assignedTo?.id 
            : response.data.assignedTo;
          
          reset({
            title: response.data.title,
            description: response.data.description,
            priority: response.data.priority,
            status: response.data.status,
            assignedTo: assignedToId || '',
          });
        } catch (error) {
          toast.error(handleApiError(error));
          navigate('/dashboard');
        } finally {
          setFetchLoading(false);
        }
      };
      fetchIssue();
    }
  }, [id, reset, navigate]);

  const onSubmit = async (data: CreateIssueData) => {
    setIsLoading(true);
    try {
      // Convert empty string to undefined for assignedTo
      const submitData = {
        ...data,
        assignedTo: data.assignedTo || undefined,
      };

      if (isEditMode && id) {
        await issueApi.update(id, submitData);
        toast.success('Issue updated successfully');
      } else {
        await issueApi.create(submitData);
        toast.success('Issue created successfully');
      }
      navigate('/dashboard');
    } catch (error) {
      toast.error(handleApiError(error));
    } finally {
      setIsLoading(false);
    }
  };

  if (fetchLoading || loadingUsers) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <Loading />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900">
            {isEditMode ? 'Edit Issue' : 'Create New Issue'}
          </h1>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="card space-y-6">
          <div>
            <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
              Title *
            </label>
            <input
              {...register('title', {
                required: 'Title is required',
                minLength: {
                  value: 3,
                  message: 'Title must be at least 3 characters',
                },
                maxLength: {
                  value: 200,
                  message: 'Title cannot exceed 200 characters',
                },
              })}
              type="text"
              className="input"
              placeholder="Enter issue title"
            />
            {errors.title && <p className="mt-1 text-sm text-red-600">{errors.title.message}</p>}
          </div>

          <div>
            <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
              Description *
            </label>
            <textarea
              {...register('description', {
                required: 'Description is required',
                minLength: {
                  value: 10,
                  message: 'Description must be at least 10 characters',
                },
                maxLength: {
                  value: 2000,
                  message: 'Description cannot exceed 2000 characters',
                },
              })}
              rows={6}
              className="input"
              placeholder="Describe the issue in detail"
            />
            {errors.description && (
              <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="priority" className="block text-sm font-medium text-gray-700 mb-1">
                Priority *
              </label>
              <select
                {...register('priority', { required: 'Priority is required' })}
                className="input"
              >
                <option value="">Select priority</option>
                {Object.values(IssuePriority).map((priority) => (
                  <option key={priority} value={priority}>
                    {priority}
                  </option>
                ))}
              </select>
              {errors.priority && (
                <p className="mt-1 text-sm text-red-600">{errors.priority.message}</p>
              )}
            </div>

            {isEditMode && (
              <div>
                <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-1">
                  Status
                </label>
                <select {...register('status')} className="input">
                  {Object.values(IssueStatus).map((status) => (
                    <option key={status} value={status}>
                      {status.replace('_', ' ')}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Only admins can assign tasks */}
{isAdmin && (
  <div>
    <label htmlFor="assignedTo" className="block text-sm font-medium text-gray-700 mb-1">
      Assign To
    </label>
    <select {...register('assignedTo')} className="input">
      <option value="">Unassigned</option>
      {users.map((user) => (
        <option key={user.id} value={user.id}>
          {user.name} ({user.email}) - {user.role}
        </option>
      ))}
    </select>
    <p className="mt-1 text-xs text-gray-500">
      Select a user to assign this issue
    </p>
  </div>
)}
          </div>

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={isLoading}
              className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? 'Saving...' : isEditMode ? 'Update Issue' : 'Create Issue'}
            </button>
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="btn-secondary"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};