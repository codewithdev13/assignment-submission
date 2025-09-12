import React, { useState } from 'react';
import { authAPI } from '../services/api';

const AuthDebug = () => {
  const [authStatus, setAuthStatus] = useState(null);
  const [loading, setLoading] = useState(false);

  const checkAuth = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const user = localStorage.getItem('user');
      
      console.log('Token exists:', !!token);
      console.log('User data:', user ? JSON.parse(user) : null);
      
      if (token) {
        const response = await authAPI.getMe();
        setAuthStatus({
          authenticated: true,
          user: response.data.user,
          token: token.substring(0, 20) + '...'
        });
      } else {
        setAuthStatus({
          authenticated: false,
          message: 'No token found'
        });
      }
    } catch (error) {
      setAuthStatus({
        authenticated: false,
        error: error.response?.data?.message || error.message
      });
    }
    setLoading(false);
  };

  const clearAuth = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setAuthStatus(null);
  };

  return (
    <div className="fixed top-4 right-4 bg-white p-4 border rounded shadow-lg z-50">
      <h3 className="font-bold mb-2">Auth Debug</h3>
      <div className="space-y-2">
        <button 
          onClick={checkAuth} 
          disabled={loading}
          className="bg-blue-500 text-white px-3 py-1 rounded text-sm"
        >
          {loading ? 'Checking...' : 'Check Auth'}
        </button>
        <button 
          onClick={clearAuth}
          className="bg-red-500 text-white px-3 py-1 rounded text-sm ml-2"
        >
          Clear Auth
        </button>
      </div>
      {authStatus && (
        <div className="mt-2 text-xs">
          <pre>{JSON.stringify(authStatus, null, 2)}</pre>
        </div>
      )}
    </div>
  );
};

export default AuthDebug;