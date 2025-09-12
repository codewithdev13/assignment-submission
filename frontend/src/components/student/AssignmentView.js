import React, { useState, useEffect, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import SubmitAssignment from './SubmitAssignment';

const AssignmentView = () => {
  const { id } = useParams();
  const [assignment, setAssignment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showSubmitForm, setShowSubmitForm] = useState(false);

  const fetchAssignment = useCallback(async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(
        `http://localhost:5000/api/assignments/${id}`,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      if (response.data.success) {
        setAssignment(response.data.assignment);
      }
    } catch (error) {
      console.error('Error fetching assignment:', error);
      alert('Failed to load assignment');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchAssignment();
  }, [fetchAssignment]);

  const handleSubmissionSuccess = (submission) => {
    setAssignment(prev => ({
      ...prev,
      hasSubmitted: true,
      submissionStatus: submission.status,
      userSubmission: submission
    }));
    setShowSubmitForm(false);
  };

  const downloadQuestionFile = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(
        `http://localhost:5000/api/assignments/${id}/download`,
        {
          headers: { Authorization: `Bearer ${token}` },
          responseType: 'blob'
        }
      );

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', assignment.questionFile?.originalName || 'question.pdf');
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      console.error('Download error:', error);
      alert('Failed to download question file');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (!assignment) {
    return (
      <div className="text-center py-8">
        <h2 className="text-2xl font-bold text-gray-800">Assignment not found</h2>
      </div>
    );
  }

  const isOverdue = new Date() > new Date(assignment.dueDate);
  const canSubmit = assignment.isActive && (!isOverdue || assignment.allowLateSubmissions);

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      {/* Assignment Details */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex justify-between items-start mb-4">
          <h1 className="text-3xl font-bold text-gray-800">{assignment.title}</h1>
          <div className="flex space-x-2">
            {assignment.hasSubmitted && (
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                assignment.submissionStatus === 'submitted' 
                  ? 'bg-green-100 text-green-800'
                  : assignment.submissionStatus === 'graded'
                  ? 'bg-blue-100 text-blue-800'
                  : 'bg-yellow-100 text-yellow-800'
              }`}>
                {assignment.submissionStatus === 'submitted' ? 'Submitted' : 
                 assignment.submissionStatus === 'graded' ? 'Graded' : 'Draft'}
              </span>
            )}
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${
              assignment.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
            }`}>
              {assignment.isActive ? 'Active' : 'Inactive'}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div>
            <p className="text-sm text-gray-600">Subject</p>
            <p className="font-medium">{assignment.subject}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Maximum Marks</p>
            <p className="font-medium">{assignment.maxMarks}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Due Date</p>
            <p className={`font-medium ${isOverdue ? 'text-red-600' : 'text-gray-800'}`}>
              {new Date(assignment.dueDate).toLocaleString()}
              {isOverdue && ' (Overdue)'}
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Created By</p>
            <p className="font-medium">{assignment.createdBy?.name}</p>
          </div>
        </div>

        <div className="mb-6">
          <h3 className="text-lg font-semibold mb-2">Description</h3>
          <p className="text-gray-700 whitespace-pre-wrap">{assignment.description}</p>
        </div>

        <div className="mb-6">
          <h3 className="text-lg font-semibold mb-2">Instructions</h3>
          <p className="text-gray-700 whitespace-pre-wrap">{assignment.instructions}</p>
        </div>

        {assignment.questionFile && (
          <div className="mb-6">
            <h3 className="text-lg font-semibold mb-2">Question File</h3>
            <button
              onClick={downloadQuestionFile}
              className="inline-flex items-center px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors"
            >
              📄 Download Question File
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600">
          <div>
            <p>Allowed File Types: {assignment.allowedFileTypes?.join(', ') || 'pdf, doc, docx, txt, jpg, jpeg, png'}</p>
          </div>
          <div>
            <p>Max File Size: {assignment.maxFileSize || 10}MB</p>
          </div>
        </div>
      </div>

      {/* Submission Status */}
      {assignment.hasSubmitted ? (
        <div className="bg-green-50 border border-green-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-green-800 mb-2">Assignment Submitted</h3>
          <p className="text-green-700">
            You have successfully submitted this assignment. 
            Status: <span className="font-medium">{assignment.submissionStatus}</span>
          </p>
          {assignment.userSubmission?.submittedAt && (
            <p className="text-green-700 mt-1">
              Submitted at: <span className="font-medium">{new Date(assignment.userSubmission.submittedAt).toLocaleString()}</span>
            </p>
          )}
          {assignment.userSubmission?.grade?.marks && (
            <p className="text-green-700 mt-2">
              Grade: {assignment.userSubmission.grade.marks}/{assignment.maxMarks} 
              ({assignment.userSubmission.grade.percentage?.toFixed(1)}%)
            </p>
          )}
        </div>
      ) : canSubmit ? (
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-semibold text-gray-800">Ready to Submit?</h3>
            <button
              onClick={() => setShowSubmitForm(!showSubmitForm)}
              className="px-6 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors"
            >
              {showSubmitForm ? 'Cancel' : 'Submit Assignment'}
            </button>
          </div>
          
          {showSubmitForm && (
            <SubmitAssignment 
              assignment={assignment} 
              onSubmissionSuccess={handleSubmissionSuccess}
            />
          )}
        </div>
      ) : (
        <div className="bg-red-50 border border-red-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-red-800 mb-2">Submission Not Available</h3>
          <p className="text-red-700">
            {!assignment.isActive 
              ? 'This assignment is no longer active.'
              : isOverdue && !assignment.allowLateSubmissions
              ? 'The submission deadline has passed and late submissions are not allowed.'
              : 'You cannot submit this assignment at this time.'
            }
          </p>
        </div>
      )}
    </div>
  );
};

export default AssignmentView;