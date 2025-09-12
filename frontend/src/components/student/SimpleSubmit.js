import React, { useState } from 'react';
import axios from 'axios';

const SimpleSubmit = ({ assignmentId, onSuccess }) => {
  const [textContent, setTextContent] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleFileChange = (e) => {
    setSelectedFile(e.target.files[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!textContent.trim() && !selectedFile) {
      alert('Please provide either text content or upload a file');
      return;
    }

    setIsSubmitting(true);

    try {
      const formData = new FormData();
      formData.append('assignment', assignmentId);
      formData.append('textContent', textContent);
      
      if (selectedFile) {
        formData.append('attachments', selectedFile);
      }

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
        setSelectedFile(null);
        if (onSuccess) onSuccess();
      }
    } catch (error) {
      console.error('Submission error:', error);
      alert(error.response?.data?.message || 'Failed to submit assignment');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h3 className="text-lg font-semibold mb-4">Submit Assignment</h3>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-2">Text Content</label>
          <textarea
            value={textContent}
            onChange={(e) => setTextContent(e.target.value)}
            rows={4}
            className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Enter your assignment content..."
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Upload File (PDF recommended)</label>
          <input
            type="file"
            onChange={handleFileChange}
            className="w-full px-3 py-2 border rounded-md"
            accept=".pdf,.doc,.docx,.txt"
          />
          {selectedFile && (
            <p className="text-sm text-gray-600 mt-1">Selected: {selectedFile.name}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className={`w-full py-2 px-4 rounded-md font-medium ${
            isSubmitting
              ? 'bg-gray-400 cursor-not-allowed'
              : 'bg-blue-600 hover:bg-blue-700'
          } text-white transition-colors`}
        >
          {isSubmitting ? 'Submitting...' : 'Submit Assignment'}
        </button>
      </form>
    </div>
  );
};

export default SimpleSubmit;