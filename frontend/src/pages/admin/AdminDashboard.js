import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiUsers, FiUserCheck, FiBook, FiFileText, FiSettings, FiBarChart2 } from 'react-icons/fi';
import { usersAPI, assignmentsAPI, submissionsAPI } from '../../services/api';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    students: 0,
    teachers: 0,
    assignments: 0,
    submissions: 0
  });

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const [studentsRes, teachersRes, assignmentsRes, submissionsRes] = await Promise.all([
        usersAPI.getAll({ role: 'student' }),
        usersAPI.getAll({ role: 'teacher' }),
        assignmentsAPI.getAll(),
        submissionsAPI.getAll()
      ]);
      
      setStats({
        students: studentsRes.data.total || studentsRes.data.users?.length || 0,
        teachers: teachersRes.data.total || teachersRes.data.users?.length || 0,
        assignments: assignmentsRes.data.total || assignmentsRes.data.assignments?.length || 0,
        submissions: submissionsRes.data.total || submissionsRes.data.submissions?.length || 0
      });
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-8">Admin Dashboard</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center">
            <FiUsers className="h-8 w-8 text-blue-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Students</p>
              <p className="text-2xl font-semibold text-gray-900">{stats.students}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center">
            <FiUserCheck className="h-8 w-8 text-green-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Teachers</p>
              <p className="text-2xl font-semibold text-gray-900">{stats.teachers}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center">
            <FiBook className="h-8 w-8 text-purple-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Assignments</p>
              <p className="text-2xl font-semibold text-gray-900">{stats.assignments}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center">
            <FiFileText className="h-8 w-8 text-orange-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Submissions</p>
              <p className="text-2xl font-semibold text-gray-900">{stats.submissions}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Link to="/admin/students" className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Manage Students</h3>
              <p className="text-gray-600">View, edit, delete & bulk import</p>
            </div>
            <FiUsers className="h-8 w-8 text-blue-600" />
          </div>
        </Link>
        
        <Link to="/admin/teachers" className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Manage Teachers</h3>
              <p className="text-gray-600">Add, edit, delete & bulk import</p>
            </div>
            <FiUserCheck className="h-8 w-8 text-green-600" />
          </div>
        </Link>

        <Link to="/admin/assignments" className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">View Assignments</h3>
              <p className="text-gray-600">Monitor all assignments</p>
            </div>
            <FiBook className="h-8 w-8 text-purple-600" />
          </div>
        </Link>

        <Link to="/admin/submissions" className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">View Submissions</h3>
              <p className="text-gray-600">Monitor all submissions</p>
            </div>
            <FiFileText className="h-8 w-8 text-orange-600" />
          </div>
        </Link>

        <Link to="/admin/users" className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">All Users</h3>
              <p className="text-gray-600">Complete user management</p>
            </div>
            <FiSettings className="h-8 w-8 text-gray-600" />
          </div>
        </Link>

        <Link to="/admin/dashboard" className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Analytics</h3>
              <p className="text-gray-600">Detailed statistics & reports</p>
            </div>
            <FiBarChart2 className="h-8 w-8 text-indigo-600" />
          </div>
        </Link>
      </div>
    </div>
  );
};

export default AdminDashboard;