import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { assignmentsAPI } from '../../services/api';
import LoadingSpinner from '../common/LoadingSpinner';
import toast from 'react-hot-toast';
import { FiCalendar, FiFileText, FiUpload, FiCheckCircle } from 'react-icons/fi';

const AssignmentView = () => {
  const { id } = useParams();
  const [assignment, setAssignment] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAssignment();
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  const fetchAssignment = async () => {
    try {
      setLoading(true);
      const response = await assignmentsAPI.getById(id);
      setAssignment(response.data.assignment);
    } catch (error) {
      toast.error('Failed to fetch assignment');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const isOverdue = (dueDate) => {
    return new Date(dueDate) < new Date();
  };

  const getTimeRemaining = (dueDate) => {
    const now = new Date();
    const due = new Date(dueDate);
    const timeDiff = due.getTime() - now.getTime();
    
    if (timeDiff <= 0) return 'Overdue';
    
    const days = Math.floor(timeDiff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((timeDiff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    
    if (days > 0) {
      return `${days} day${days > 1 ? 's' : ''} ${hours} hour${hours > 1 ? 's' : ''} remaining`;
    } else if (hours > 0) {
      return `${hours} hour${hours > 1 ? 's' : ''} remaining`;
    } else {
      const minutes = Math.floor((timeDiff % (1000 * 60 * 60)) / (1000 * 60));
      return `${minutes} minute${minutes > 1 ? 's' : ''} remaining`;
    }
  };

  if (loading) {
    return <LoadingSpinner text="Loading assignment..." />;
  }

  if (!assignment) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900">Assignment not found</h2>
          <p className="mt-2 text-gray-600">The assignment you're looking for doesn't exist.</p>
          <Link to="/dashboard/assignments" className="mt-4 btn btn-primary">
            Back to Assignments
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{assignment.title}</h1>
            <p className="mt-2 text-lg text-gray-600">{assignment.subject}</p>
          </div>
          <div className="text-right">
            {assignment.userSubmission ? (
              <div className="flex items-center text-green-600">
                <FiCheckCircle className="h-5 w-5 mr-2" />
                <span className="font-medium">Submitted</span>
              </div>
            ) : (
              isOverdue(assignment.dueDate) && !assignment.allowLateSubmissions ? (
                <button
                  disabled
                  className="btn btn-secondary opacity-50 cursor-not-allowed"
                >
                  <FiUpload className="h-4 w-4 mr-2" />
                  Submission Closed
                </button>
              ) : (
                <Link
                  to={`/dashboard/assignments/${assignment._id}/submit`}
                  className={`btn ${isOverdue(assignment.dueDate) ? 'btn-secondary' : 'btn-primary'}`}
                >
                  <FiUpload className="h-4 w-4 mr-2" />
                  {isOverdue(assignment.dueDate) ? 'Submit Late' : 'Submit Assignment'}
                </Link>
              )
            )}
          </div>
        </div>
      </div>

      {/* Assignment Info Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <FiCalendar className="h-8 w-8 text-primary-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Due Date</p>
              <p className="text-lg font-semibold text-gray-900">
                {formatDate(assignment.dueDate)}
              </p>
              <p className={`text-sm ${isOverdue(assignment.dueDate) ? 'text-red-600' : 'text-green-600'}`}>
                {getTimeRemaining(assignment.dueDate)}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <FiFileText className="h-8 w-8 text-green-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Maximum Marks</p>
              <p className="text-lg font-semibold text-gray-900">{assignment.maxMarks}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <FiUpload className="h-8 w-8 text-purple-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">File Size Limit</p>
              <p className="text-lg font-semibold text-gray-900">{assignment.maxFileSize} MB</p>
            </div>
          </div>
        </div>
      </div>

      {/* Assignment Content */}
      <div className="space-y-8">
        {/* Description */}
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-medium text-gray-900">Description</h2>
          </div>
          <div className="p-6">
            <p className="text-gray-700 whitespace-pre-wrap">{assignment.description}</p>
          </div>
        </div>

        {/* Instructions */}
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-medium text-gray-900">Instructions</h2>
          </div>
          <div className="p-6">
            <div className="prose max-w-none">
              <p className="text-gray-700 whitespace-pre-wrap">{assignment.instructions}</p>
            </div>
          </div>
        </div>

        {/* File Requirements */}
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-medium text-gray-900">File Requirements</h2>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="text-sm font-medium text-gray-900 mb-2">Allowed File Types</h3>
                <div className="flex flex-wrap gap-2">
                  {assignment.allowedFileTypes && assignment.allowedFileTypes.length > 0 ? (
                    assignment.allowedFileTypes.map(type => (
                      <span key={type} className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        .{type.toUpperCase()}
                      </span>
                    ))
                  ) : (
                    <span className="text-sm text-gray-500">No file type restrictions</span>
                  )}
                </div>
              </div>
              <div>
                <h3 className="text-sm font-medium text-gray-900 mb-2">Maximum File Size</h3>
                <p className="text-sm text-gray-600">{assignment.maxFileSize} MB per file</p>
              </div>
            </div>
            
            {assignment.allowLateSubmissions && (
              <div className="mt-4 p-4 bg-yellow-50 rounded-lg">
                <h3 className="text-sm font-medium text-yellow-800 mb-1">Late Submission Policy</h3>
                <p className="text-sm text-yellow-700">
                  Late submissions are allowed with a {assignment.lateSubmissionPenalty}% penalty.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Submission Status */}
        {assignment.userSubmission && (
          <div className="bg-white rounded-lg shadow">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-lg font-medium text-gray-900">Your Submission</h2>
            </div>
            <div className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">
                    Submitted on: {formatDate(assignment.userSubmission.submittedAt)}
                  </p>
                  <div className="mt-2">
                    <span className={`status-badge status-${assignment.userSubmission.status}`}>
                      {assignment.userSubmission.status.replace('_', ' ').toUpperCase()}
                    </span>
                  </div>
                  {assignment.userSubmission.grade && (
                    <div className="mt-2">
                      <p className="text-sm text-gray-600">
                        Grade: <span className="font-medium text-green-600">
                          {assignment.userSubmission.grade.marks}/{assignment.maxMarks}
                        </span>
                      </p>
                    </div>
                  )}
                </div>
                <Link
                  to={`/dashboard/submissions/${assignment.userSubmission._id}`}
                  className="btn btn-secondary"
                >
                  View Details
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AssignmentView;
