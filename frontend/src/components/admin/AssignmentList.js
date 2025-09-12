import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { assignmentsAPI } from '../../services/api';
import LoadingSpinner from '../common/LoadingSpinner';
import toast from 'react-hot-toast';
import { FiPlus, FiEdit, FiTrash2, FiEye, FiUsers } from 'react-icons/fi';

const AssignmentList = () => {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteLoading, setDeleteLoading] = useState(null);

  useEffect(() => {
    fetchAssignments();
  }, []);

  const fetchAssignments = async () => {
    try {
      setLoading(true);
      const response = await assignmentsAPI.getAll();
      setAssignments(response.data.assignments || []);
    } catch (error) {
      toast.error('Failed to fetch assignments');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this assignment?')) {
      return;
    }

    try {
      setDeleteLoading(id);
      await assignmentsAPI.delete(id);
      toast.success('Assignment deleted successfully');
      fetchAssignments();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete assignment');
    } finally {
      setDeleteLoading(null);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusColor = (assignment) => {
    const now = new Date();
    const dueDate = new Date(assignment.dueDate);
    
    if (!assignment.isActive) return 'bg-gray-100 text-gray-800';
    if (dueDate < now) return 'bg-red-100 text-red-800';
    return 'bg-green-100 text-green-800';
  };

  const getStatusText = (assignment) => {
    const now = new Date();
    const dueDate = new Date(assignment.dueDate);
    
    if (!assignment.isActive) return 'Inactive';
    if (dueDate < now) return 'Overdue';
    return 'Active';
  };

  if (loading) {
    return <LoadingSpinner text="Loading assignments..." />;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="sm:flex sm:items-center sm:justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Assignments</h1>
          <p className="mt-2 text-gray-600">Manage and track all assignments</p>
        </div>
        <div className="mt-4 sm:mt-0">
          <Link
            to="/admin/assignments/new"
            className="btn btn-primary"
          >
            <FiPlus className="h-4 w-4 mr-2" />
            New Assignment
          </Link>
        </div>
      </div>

      {assignments.length === 0 ? (
        <div className="text-center py-12">
          <FiUsers className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">No assignments</h3>
          <p className="mt-1 text-sm text-gray-500">Get started by creating a new assignment.</p>
          <div className="mt-6">
            <Link to="/admin/assignments/new" className="btn btn-primary">
              <FiPlus className="h-4 w-4 mr-2" />
              New Assignment
            </Link>
          </div>
        </div>
      ) : (
        <div className="bg-white shadow overflow-hidden sm:rounded-md">
          <ul className="divide-y divide-gray-200">
            {assignments.map((assignment) => (
              <li key={assignment._id}>
                <div className="px-4 py-4 sm:px-6">
                  <div className="flex items-center justify-between">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <p className="text-lg font-medium text-primary-600 truncate">
                          {assignment.title}
                        </p>
                        <div className="ml-2 flex-shrink-0 flex">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(assignment)}`}>
                            {getStatusText(assignment)}
                          </span>
                        </div>
                      </div>
                      <div className="mt-2 flex items-center text-sm text-gray-500">
                        <p className="flex-1">
                          <span className="font-medium">Subject:</span> {assignment.subject} • 
                          <span className="font-medium"> Max Marks:</span> {assignment.maxMarks} • 
                          <span className="font-medium"> Due:</span> {formatDate(assignment.dueDate)}
                        </p>
                      </div>
                      <div className="mt-2">
                        <p className="text-sm text-gray-600 line-clamp-2">
                          {assignment.description}
                        </p>
                      </div>
                      {assignment.submissionCount !== undefined && (
                        <div className="mt-2 text-sm text-gray-500">
                          <span className="font-medium">Submissions:</span> {assignment.submissionCount}
                        </div>
                      )}
                    </div>
                    <div className="ml-4 flex-shrink-0 flex space-x-2">
                      <Link
                        to={`/admin/assignments/${assignment._id}`}
                        className="text-gray-400 hover:text-gray-600"
                        title="View Details"
                      >
                        <FiEye className="h-5 w-5" />
                      </Link>
                      <Link
                        to={`/admin/assignments/${assignment._id}/edit`}
                        className="text-primary-400 hover:text-primary-600"
                        title="Edit Assignment"
                      >
                        <FiEdit className="h-5 w-5" />
                      </Link>
                      <button
                        onClick={() => handleDelete(assignment._id)}
                        disabled={deleteLoading === assignment._id}
                        className="text-red-400 hover:text-red-600 disabled:opacity-50"
                        title="Delete Assignment"
                      >
                        {deleteLoading === assignment._id ? (
                          <LoadingSpinner size="sm" />
                        ) : (
                          <FiTrash2 className="h-5 w-5" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default AssignmentList;