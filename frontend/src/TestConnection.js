import React, { useState } from 'react';
import axios from 'axios';

const TestConnection = () => {
  const [result, setResult] = useState('');
  
  const testBackend = async () => {
    try {
      setResult('Testing...');
      const response = await axios.get('http://localhost:5000');
      setResult('✅ Backend Connected: ' + response.data.message);
    } catch (error) {
      setResult('❌ Backend Error: ' + error.message);
    }
  };

  return (
    <div style={{ padding: '20px', border: '1px solid #ccc', margin: '20px' }}>
      <h3>Connection Test</h3>
      <button onClick={testBackend}>Test Backend Connection</button>
      <p>{result}</p>
    </div>
  );
};

export default TestConnection;