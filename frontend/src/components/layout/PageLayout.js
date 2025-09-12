import React from 'react';
import { Link } from 'react-router-dom';
import { FiBook } from 'react-icons/fi';

const PageLayout = ({ children, showNavigation = true }) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-cyan-50">
      {/* Header */}
      {showNavigation && (
        <nav className="bg-white/90 backdrop-blur-md shadow-lg border-b border-indigo-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <Link to="/" className="flex items-center space-x-3">
                <div className="bg-gradient-to-r from-indigo-600 to-cyan-600 text-white p-2.5 rounded-xl shadow-lg">
                  <FiBook className="h-6 w-6" />
                </div>
                <span className="text-xl font-bold bg-gradient-to-r from-indigo-600 to-cyan-600 bg-clip-text text-transparent">
                  Assignment Hub
                </span>
              </Link>
              <div className="flex items-center space-x-6">
                <Link to="/about" className="text-gray-700 hover:text-indigo-600 font-medium transition-colors duration-200">
                  About Us
                </Link>
                <Link to="/login" className="text-gray-700 hover:text-indigo-600 font-medium transition-colors duration-200">
                  Login
                </Link>
                <Link to="/register" className="bg-gradient-to-r from-indigo-600 to-cyan-600 text-white px-6 py-2.5 rounded-lg hover:shadow-lg transform hover:scale-105 transition-all duration-200 font-medium">
                  Sign Up
                </Link>
              </div>
            </div>
          </div>
        </nav>
      )}

      {/* Main Content */}
      <main className="flex-1">
        {children}
      </main>

      {/* Footer */}
      {showNavigation && (
        <footer className="bg-gray-900 text-white py-12 mt-auto">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row justify-between items-center">
              <div className="flex items-center space-x-3 mb-4 md:mb-0">
                <div className="bg-gradient-to-r from-indigo-600 to-cyan-600 text-white p-2 rounded-lg">
                  <FiBook className="h-5 w-5" />
                </div>
                <span className="text-lg font-bold">Assignment Hub</span>
              </div>
              <div className="flex space-x-6 text-sm">
                <Link to="/" className="hover:text-indigo-400 transition-colors duration-200">Home</Link>
                <Link to="/about" className="hover:text-indigo-400 transition-colors duration-200">About</Link>
                <button className="hover:text-indigo-400 transition-colors duration-200">Contact</button>
              </div>
            </div>
            <div className="border-t border-gray-800 mt-6 pt-6 text-center text-gray-400 text-sm">
              <p>&copy; 2025 Assignment Hub. Built with ❤️ by OM PATEL, HET SONI & SHARNAM SHAH.</p>
            </div>
          </div>
        </footer>
      )}
    </div>
  );
};

export default PageLayout;