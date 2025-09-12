import React, { useState } from 'react';
import { submissionsAPI } from '../../services/api';
import { FiX, FiDownload, FiSave } from 'react-icons/fi';
import toast from 'react-hot-toast';

const SubmissionModal = ({ submission, isOpen, onClose, onUpdate }) => {
  const [grading, setGrading] = useState({
    marks: submission?.grade?.marks || '',
    comments: submission?.grade?.comments || ''
  });
  const [loading, setLoading] = useState(false);

  if (!isOpen || !submission) return null;

  const handleGrade = async () => {
    try {
      setLoading(true);
      await submissionsAPI.grade(submission._id, grading);
      toast.success('Submission graded successfully');
      onUpdate();
      onClose();
    } catch (error) {
      toast.error('Failed to grade submission');
    } finally {
      setLoading(false);
    }
  };

  const downloadAttachment = async (attachment) => {
    try {
      const response = await fetch(`http://localhost:5000/api/submissions/${submission._id}/download/${attachment.filename}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      if (!response.ok) {
        throw new Error('File not found');
      }
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = attachment.originalName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      toast.error('Failed to download file');
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-semibold">Submission Details</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <FiX className="h-6 w-6" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Student Info */}
          <div>
            <h3 className="text-lg font-medium mb-2">Student Information</h3>
            <div className="bg-gray-50 p-4 rounded-lg">
              <p><strong>Name:</strong> {submission.student?.name}</p>
              <p><strong>Email:</strong> {submission.student?.email}</p>
              <p><strong>Student ID:</strong> {submission.student?.studentId}</p>
            </div>
          </div>

          {/* Assignment Info */}
          <div>
            <h3 className="text-lg font-medium mb-2">Assignment</h3>
            <div className="bg-gray-50 p-4 rounded-lg">
              <p><strong>Title:</strong> {submission.assignment?.title}</p>
              <p><strong>Subject:</strong> {submission.assignment?.subject}</p>
              <p><strong>Max Marks:</strong> {submission.assignment?.maxMarks}</p>
            </div>
          </div>

          {/* Submission Content */}
          <div>
            <h3 className="text-lg font-medium mb-2">Submission Content</h3>
            {submission.textContent && (
              <div className="bg-gray-50 p-4 rounded-lg mb-4">
                <h4 className="font-medium mb-2">Text Content:</h4>
                <p className="whitespace-pre-wrap">{submission.textContent}</p>
              </div>
            )}
            
            {submission.attachments?.length > 0 && (
              <div>
                <h4 className="font-medium mb-2">Attachments:</h4>
                <div className="space-y-2">
                  {submission.attachments.map((attachment, index) => (
                    <div key={index} className="flex items-center justify-between bg-gray-50 p-3 rounded">
                      <span>{attachment.originalName}</span>
                      <button
                        onClick={() => downloadAttachment(attachment)}
                        className="text-blue-600 hover:text-blue-800"
                      >
                        <FiDownload className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Grading Section */}
          <div>
            <h3 className="text-lg font-medium mb-2">Grading</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Marks (out of {submission.assignment?.maxMarks})
                </label>
                <input
                  type="number"
                  min="0"
                  max={submission.assignment?.maxMarks}
                  value={grading.marks}
                  onChange={(e) => setGrading({ ...grading, marks: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Comments
                </label>
                <textarea
                  rows="4"
                  value={grading.comments}
                  onChange={(e) => setGrading({ ...grading, comments: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                  placeholder="Add feedback comments..."
                />
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-end space-x-3 p-6 border-t">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300"
          >
            Cancel
          </button>
          <button
            onClick={handleGrade}
            disabled={loading}
            className="flex items-center space-x-2 px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 disabled:opacity-50"
          >
            <FiSave className="h-4 w-4" />
            <span>{loading ? 'Saving...' : 'Save Grade'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default SubmissionModal;