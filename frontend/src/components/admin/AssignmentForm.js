import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { assignmentsAPI } from '../../services/api';
import LoadingSpinner from '../common/LoadingSpinner';
import toast from 'react-hot-toast';
import { FiSave, FiX } from 'react-icons/fi';

const AssignmentForm = ({ mode = 'create' }) => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    instructions: '',
    subject: '',
    maxMarks: '',
    dueDate: '',
    allowedFileTypes: ['pdf', 'doc', 'docx'],
    maxFileSize: 10,
    allowLateSubmissions: false,
    lateSubmissionPenalty: 0
  });
  const [questionFile, setQuestionFile] = useState(null);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (mode === 'edit' && id) {
      fetchAssignment();
    }
  }, [mode, id]); // eslint-disable-line react-hooks/exhaustive-deps

  const fetchAssignment = async () => {
    try {
      setLoading(true);
      const response = await assignmentsAPI.getById(id);
      const assignment = response.data.assignment;
      
      setFormData({
        ...assignment,
        dueDate: new Date(assignment.dueDate).toISOString().slice(0, 16)
      });
      
      // Set existing question file info if available
      if (assignment.questionFile) {
        setQuestionFile({ existing: true, ...assignment.questionFile });
      }
    } catch (error) {
      toast.error('Failed to fetch assignment');
      navigate('/admin/assignments');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleFileTypesChange = (e) => {
    const { value, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      allowedFileTypes: checked 
        ? [...prev.allowedFileTypes, value]
        : prev.allowedFileTypes.filter(type => type !== value)
    }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.type !== 'application/pdf') {
        setErrors(prev => ({ ...prev, questionFile: 'Only PDF files are allowed' }));
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        setErrors(prev => ({ ...prev, questionFile: 'File size must be less than 10MB' }));
        return;
      }
      setQuestionFile(file);
      setErrors(prev => ({ ...prev, questionFile: '' }));
    }
  };

  const removeFile = () => {
    setQuestionFile(null);
    setErrors(prev => ({ ...prev, questionFile: '' }));
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.title.trim()) newErrors.title = 'Title is required';
    if (!formData.description.trim()) newErrors.description = 'Description is required';
    if (!formData.instructions.trim()) newErrors.instructions = 'Instructions are required';
    if (!formData.subject.trim()) newErrors.subject = 'Subject is required';
    if (!formData.maxMarks || formData.maxMarks <= 0) newErrors.maxMarks = 'Maximum marks must be greater than 0';
    if (!formData.dueDate) newErrors.dueDate = 'Due date is required';
    else if (new Date(formData.dueDate) <= new Date()) newErrors.dueDate = 'Due date must be in the future';
    if (formData.allowedFileTypes.length === 0) newErrors.allowedFileTypes = 'At least one file type must be allowed';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    try {
      setLoading(true);
      
      const formDataToSend = new FormData();
      
      // Add form fields
      Object.keys(formData).forEach(key => {
        if (key === 'allowedFileTypes') {
          formDataToSend.append(key, JSON.stringify(formData[key]));
        } else {
          formDataToSend.append(key, formData[key]);
        }
      });
      
      formDataToSend.append('maxMarks', parseInt(formData.maxMarks));
      formDataToSend.append('maxFileSize', parseInt(formData.maxFileSize));
      formDataToSend.append('lateSubmissionPenalty', parseInt(formData.lateSubmissionPenalty));
      
      // Add question file if selected
      if (questionFile && !questionFile.existing) {
        formDataToSend.append('questionFile', questionFile);
      }

      if (mode === 'create') {
        await assignmentsAPI.createWithFile(formDataToSend);
        toast.success('Assignment created successfully');
      } else {
        await assignmentsAPI.updateWithFile(id, formDataToSend);
        toast.success('Assignment updated successfully');
      }
      
      navigate('/admin/assignments');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save assignment');
    } finally {
      setLoading(false);
    }
  };

  if (loading && mode === 'edit') {
    return <LoadingSpinner text="Loading assignment..." />;
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">
          {mode === 'create' ? 'Create New Assignment' : 'Edit Assignment'}
        </h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        <div className="bg-white shadow rounded-lg p-6 space-y-6">
          <div>
            <label className="form-label">Assignment Title</label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              className={`form-input ${errors.title ? 'form-input-error' : ''}`}
              placeholder="Enter assignment title"
            />
            {errors.title && <p className="form-error">{errors.title}</p>}
          </div>

          <div>
            <label className="form-label">Subject</label>
            <input
              type="text"
              name="subject"
              value={formData.subject}
              onChange={handleChange}
              className={`form-input ${errors.subject ? 'form-input-error' : ''}`}
              placeholder="e.g., Mathematics, Computer Science"
            />
            {errors.subject && <p className="form-error">{errors.subject}</p>}
          </div>

          <div>
            <label className="form-label">Description</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={3}
              className={`form-input ${errors.description ? 'form-input-error' : ''}`}
              placeholder="Brief description of the assignment"
            />
            {errors.description && <p className="form-error">{errors.description}</p>}
          </div>

          <div>
            <label className="form-label">Instructions</label>
            <textarea
              name="instructions"
              value={formData.instructions}
              onChange={handleChange}
              rows={6}
              className={`form-input ${errors.instructions ? 'form-input-error' : ''}`}
              placeholder="Detailed instructions for students..."
            />
            {errors.instructions && <p className="form-error">{errors.instructions}</p>}
          </div>

          <div>
            <label className="form-label">Question File (PDF)</label>
            <div className="mt-2">
              {questionFile ? (
                <div className="flex items-center justify-between p-3 bg-gray-50 border border-gray-300 rounded-md">
                  <div className="flex items-center">
                    <span className="text-sm text-gray-700">
                      {questionFile.existing ? questionFile.originalName : questionFile.name}
                    </span>
                    <span className="ml-2 text-xs text-gray-500">
                      ({questionFile.existing ? (questionFile.size / 1024 / 1024).toFixed(2) : (questionFile.size / 1024 / 1024).toFixed(2)} MB)
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={removeFile}
                    className="text-red-600 hover:text-red-800"
                  >
                    <FiX className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <input
                  type="file"
                  accept=".pdf"
                  onChange={handleFileChange}
                  className="form-input"
                />
              )}
              {errors.questionFile && <p className="form-error">{errors.questionFile}</p>}
              <p className="mt-1 text-sm text-gray-500">Upload a PDF file with assignment questions (optional, max 10MB)</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="form-label">Maximum Marks</label>
              <input
                type="number"
                name="maxMarks"
                value={formData.maxMarks}
                onChange={handleChange}
                min="1"
                max="1000"
                className={`form-input ${errors.maxMarks ? 'form-input-error' : ''}`}
                placeholder="100"
              />
              {errors.maxMarks && <p className="form-error">{errors.maxMarks}</p>}
            </div>

            <div>
              <label className="form-label">Due Date</label>
              <input
                type="datetime-local"
                name="dueDate"
                value={formData.dueDate}
                onChange={handleChange}
                className={`form-input ${errors.dueDate ? 'form-input-error' : ''}`}
              />
              {errors.dueDate && <p className="form-error">{errors.dueDate}</p>}
            </div>
          </div>

          <div>
            <label className="form-label">Allowed File Types</label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-2">
              {['pdf', 'doc', 'docx', 'txt', 'jpg', 'jpeg', 'png'].map(type => (
                <label key={type} className="flex items-center">
                  <input
                    type="checkbox"
                    value={type}
                    checked={formData.allowedFileTypes.includes(type)}
                    onChange={handleFileTypesChange}
                    className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                  />
                  <span className="ml-2 text-sm text-gray-700 uppercase">{type}</span>
                </label>
              ))}
            </div>
            {errors.allowedFileTypes && <p className="form-error">{errors.allowedFileTypes}</p>}
          </div>

          <div>
            <label className="form-label">Maximum File Size (MB)</label>
            <input
              type="number"
              name="maxFileSize"
              value={formData.maxFileSize}
              onChange={handleChange}
              min="1"
              max="100"
              className="form-input"
            />
          </div>

          <div className="flex items-center">
            <input
              type="checkbox"
              name="allowLateSubmissions"
              checked={formData.allowLateSubmissions}
              onChange={handleChange}
              className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
            />
            <label className="ml-2 text-sm text-gray-700">
              Allow late submissions
            </label>
          </div>

          {formData.allowLateSubmissions && (
            <div>
              <label className="form-label">Late Submission Penalty (%)</label>
              <input
                type="number"
                name="lateSubmissionPenalty"
                value={formData.lateSubmissionPenalty}
                onChange={handleChange}
                min="0"
                max="100"
                className="form-input"
                placeholder="10"
              />
            </div>
          )}
        </div>

        <div className="flex justify-end space-x-4">
          <button
            type="button"
            onClick={() => navigate('/admin/assignments')}
            className="btn btn-secondary"
          >
            <FiX className="h-4 w-4 mr-2" />
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary"
          >
            {loading ? (
              <LoadingSpinner size="sm" text="" />
            ) : (
              <>
                <FiSave className="h-4 w-4 mr-2" />
                {mode === 'create' ? 'Create Assignment' : 'Update Assignment'}
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AssignmentForm;