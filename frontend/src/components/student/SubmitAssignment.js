import React, { useState } from 'react';
import axios from 'axios';

const SubmitAssignment = ({ assignment, onSubmissionSuccess }) => {
  const [textContent, setTextContent] = useState('');
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    const allowedTypes = assignment.allowedFileTypes || ['pdf', 'doc', 'docx', 'txt', 'jpg', 'jpeg', 'png'];
    
    const validFiles = files.filter(file => {
      const extension = file.name.split('.').pop().toLowerCase();
      return allowedTypes.includes(extension);
    });

    if (validFiles.length !== files.length) {
      alert(`Only ${allowedTypes.join(', ')} files are allowed`);
    }

    setSelectedFiles(validFiles);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!textContent.trim() && selectedFiles.length === 0) {
      alert('Please provide either text content or upload files');
      return;
    }

    setIsSubmitting(true);

    try {
      const formData = new FormData();
      formData.append('assignment', assignment._id);
      formData.append('textContent', textContent);
      
      selectedFiles.forEach(file => {
        formData.append('attachments', file);
      });

      const token = localStorage.getItem('token');
      const response = await axios.post(
        'http://localhost:5000/api/submissions',
        formData,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'multipart/form-data'
          }
        }
      );

      if (response.data.success) {
        alert('Assignment submitted successfully!');
        setTextContent('');
        setSelectedFiles([]);
        if (onSubmissionSuccess) {
          onSubmissionSuccess(response.data.submission);
        }
      }
    } catch (error) {
      console.error('Submission error:', error);
      alert(error.response?.data?.message || 'Failed to submit assignment');
    } finally {
      setIsSubmitting(false);
    }
  };

  const removeFile = (index) => {
    setSelectedFiles(files => files.filter((_, i) => i !== index));
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h3 className="text-xl font-semibold mb-4 text-gray-800">Submit Assignment</h3>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Text Content (Optional)
          </label>
          <textarea
            value={textContent}
            onChange={(e) => setTextContent(e.target.value)}
            rows={6}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
            placeholder="Enter your assignment content here..."
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Upload Files
          </label>
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-4">
            <input
              type="file"
              multiple
              onChange={handleFileChange}
              className="w-full"
              accept={assignment.allowedFileTypes?.map(type => `.${type}`).join(',')}
            />
            <p className="text-sm text-gray-500 mt-2">
              Allowed file types: {assignment.allowedFileTypes?.join(', ') || 'pdf, doc, docx, txt, jpg, jpeg, png'}
            </p>
            <p className="text-sm text-gray-500">
              Maximum file size: {assignment.maxFileSize || 10}MB per file
            </p>
          </div>
        </div>

        {selectedFiles.length > 0 && (
          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-2">Selected Files:</h4>
            <div className="space-y-2">
              {selectedFiles.map((file, index) => (
                <div key={index} className="flex items-center justify-between bg-gray-50 p-2 rounded">
                  <span className="text-sm text-gray-700">{file.name}</span>
                  <button
                    type="button"
                    onClick={() => removeFile(index)}
                    className="text-red-500 hover:text-red-700 text-sm"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex justify-end space-x-3">
          <button
            type="submit"
            disabled={isSubmitting}
            className={`px-6 py-2 rounded-md font-medium ${
              isSubmitting
                ? 'bg-gray-400 cursor-not-allowed'
                : 'bg-indigo-600 hover:bg-indigo-700'
            } text-white transition-colors`}
          >
            {isSubmitting ? 'Submitting...' : 'Submit Assignment'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default SubmitAssignment;