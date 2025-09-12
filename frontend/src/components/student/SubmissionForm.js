import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { assignmentsAPI, submissionsAPI } from '../../services/api';
import LoadingSpinner from '../common/LoadingSpinner';
import FileUpload from '../common/FileUpload';
import toast from 'react-hot-toast';
import { FiSave, FiSend, FiArrowLeft } from 'react-icons/fi';

const SubmissionForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [assignment, setAssignment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    textContent: '',
    attachments: []
  });

  useEffect(() => {
    fetchAssignment();
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  const fetchAssignment = async () => {
    try {
      setLoading(true);
      const response = await assignmentsAPI.getById(id);
      setAssignment(response.data.assignment);
      
      // If user already has a submission, load it
      if (response.data.assignment.userSubmission) {
        const submission = response.data.assignment.userSubmission;
        setFormData({
          textContent: submission.textContent || '',
          attachments: submission.attachments || []
        });
      }
    } catch (error) {
      toast.error('Failed to fetch assignment');
      navigate('/dashboard/assignments');
    } finally {
      setLoading(false);
    }
  };

  const handleTextChange = (e) => {
    setFormData(prev => ({
      ...prev,
      textContent: e.target.value
    }));
  };

  const handleFilesChange = (files) => {
    setFormData(prev => ({
      ...prev,
      attachments: files
    }));
  };

  const handleSubmit = async (e, isDraft = false) => {
    e.preventDefault();

    if (!formData.textContent.trim() && formData.attachments.length === 0) {
      toast.error('Please provide either text content or file attachments');
      return;
    }

    try {
      setSubmitting(true);
      
      const submitFormData = new FormData();
      submitFormData.append('assignment', assignment._id);
      submitFormData.append('textContent', formData.textContent);
      submitFormData.append('status', isDraft ? 'draft' : 'submitted');
      
      // Append files
      formData.attachments.forEach(file => {
        if (file instanceof File) {
          submitFormData.append('attachments', file);
        }
      });

      if (assignment.userSubmission) {
        // Update existing submission
        await submissionsAPI.update(assignment.userSubmission._id, submitFormData);
      } else {
        // Create new submission
        await submissionsAPI.create(submitFormData);
      }

      toast.success(isDraft ? 'Draft saved successfully' : 'Assignment submitted successfully');
      navigate('/dashboard/submissions');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit assignment');
    } finally {
      setSubmitting(false);
    }
  };

  const isOverdue = () => {
    if (!assignment) return false;
    return new Date(assignment.dueDate) < new Date();
  };

  const canSubmit = () => {
    if (!assignment) return false;
    if (isOverdue() && !assignment.allowLateSubmissions) return false;
    return true;
  };

  if (loading) {
    return <LoadingSpinner text="Loading assignment..." />;
  }

  if (!assignment) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900">Assignment not found</h2>
          <button onClick={() => navigate('/dashboard/assignments')} className="mt-4 btn btn-primary">
            Back to Assignments
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <button
          onClick={() => navigate(`/dashboard/assignments/${assignment._id}`)}
          className="flex items-center text-primary-600 hover:text-primary-700 mb-4"
        >
          <FiArrowLeft className="h-4 w-4 mr-2" />
          Back to Assignment
        </button>
        <h1 className="text-3xl font-bold text-gray-900">
          {assignment.userSubmission ? 'Edit Submission' : 'Submit Assignment'}
        </h1>
        <p className="mt-2 text-gray-600">{assignment.title}</p>
        
        {isOverdue() && (
          <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <p className="text-yellow-800">
              <strong>Note:</strong> This assignment is overdue. 
              {assignment.allowLateSubmissions 
                ? ` Late submissions are allowed with a ${assignment.lateSubmissionPenalty}% penalty.`
                : ' Late submissions are not allowed.'
              }
            </p>
          </div>
        )}
      </div>

      <form onSubmit={(e) => handleSubmit(e, false)} className="space-y-8">
        {/* Text Content */}
        <div className="bg-white shadow rounded-lg">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-medium text-gray-900">Text Submission</h2>
            <p className="text-sm text-gray-500">Provide your written response here</p>
          </div>
          <div className="p-6">
            <textarea
              value={formData.textContent}
              onChange={handleTextChange}
              rows={12}
              className="form-input"
              placeholder="Enter your submission content here..."
            />
            <div className="mt-2 text-sm text-gray-500">
              {formData.textContent.length}/10000 characters
            </div>
          </div>
        </div>

        {/* File Upload */}
        <div className="bg-white shadow rounded-lg">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-medium text-gray-900">File Attachments</h2>
            <p className="text-sm text-gray-500">Upload supporting files for your submission</p>
          </div>
          <div className="p-6">
            <FileUpload
              onFilesChange={handleFilesChange}
              allowedTypes={assignment.allowedFileTypes}
              maxSize={assignment.maxFileSize}
              maxFiles={5}
              existingFiles={formData.attachments}
            />
          </div>
        </div>

        {/* Assignment Instructions Reference */}
        <div className="bg-gray-50 rounded-lg p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Assignment Instructions</h3>
          <div className="text-sm text-gray-700 whitespace-pre-wrap">
            {assignment.instructions}
          </div>
        </div>

        {/* Form Actions */}
        <div className="flex justify-between">
          <button
            type="button"
            onClick={() => navigate(`/dashboard/assignments/${assignment._id}`)}
            className="btn btn-secondary"
          >
            Cancel
          </button>
          
          <div className="flex space-x-4">
            <button
              type="button"
              onClick={(e) => handleSubmit(e, true)}
              disabled={submitting || !canSubmit()}
              className="btn btn-secondary"
            >
              {submitting ? (
                <LoadingSpinner size="sm" text="" />
              ) : (
                <>
                  <FiSave className="h-4 w-4 mr-2" />
                  Save Draft
                </>
              )}
            </button>
            
            <button
              type="submit"
              disabled={submitting || !canSubmit()}
              className="btn btn-primary"
            >
              {submitting ? (
                <LoadingSpinner size="sm" text="" />
              ) : (
                <>
                  <FiSend className="h-4 w-4 mr-2" />
                  Submit Assignment
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default SubmissionForm;