import React, { useState } from 'react';
import { FiDownload, FiInfo } from 'react-icons/fi';

const CSVGuide = ({ type }) => {
  const [showGuide, setShowGuide] = useState(false);

  const downloadSample = () => {
    let csvContent, filename;
    
    if (type === 'student') {
      csvContent = 'name,email,password,studentId,department,branch\nJohn Doe,john@example.com,password123,ST001,Computer Science,AI\nJane Smith,jane@example.com,password456,ST002,Electronics,VLSI';
      filename = 'sample_students.csv';
    } else {
      csvContent = 'name,email,password,department\nDr. Smith,smith@example.com,password123,Computer Science\nProf. Johnson,johnson@example.com,password456,Mathematics';
      filename = 'sample_teachers.csv';
    }

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="mb-4">
      <button
        onClick={() => setShowGuide(!showGuide)}
        className="flex items-center gap-2 text-blue-600 hover:text-blue-800 text-sm"
      >
        <FiInfo className="h-4 w-4" />
        CSV Format Guide
      </button>
      
      {showGuide && (
        <div className="mt-2 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <h4 className="font-semibold mb-2">CSV Format for {type}s:</h4>
          <div className="text-sm text-gray-700 mb-3">
            {type === 'student' ? (
              <p>Required columns: name, email, password<br/>
              Optional columns: studentId, department, branch</p>
            ) : (
              <p>Required columns: name, email, password<br/>
              Optional columns: department</p>
            )}
          </div>
          <button
            onClick={downloadSample}
            className="flex items-center gap-2 bg-blue-600 text-white px-3 py-1 rounded text-sm"
          >
            <FiDownload className="h-3 w-3" />
            Download Sample CSV
          </button>
        </div>
      )}
    </div>
  );
};

export default CSVGuide;