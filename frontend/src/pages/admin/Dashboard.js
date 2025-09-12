import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { usersAPI, assignmentsAPI, submissionsAPI } from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import AssignmentList from '../../components/admin/AssignmentList';
import AssignmentForm from '../../components/admin/AssignmentForm';
import CreateAssignment from '../../components/admin/CreateAssignment';
import SubmissionList from '../../components/admin/SubmissionList';
import ViewOnlyUserList from '../../components/admin/ViewOnlyUserList';
import Analytics from '../../components/admin/Analytics';
import TeacherOverview from '../../components/admin/TeacherOverview';
import { 
  FiUsers, 
  FiFileText, 
  FiUpload, 
  FiCheckCircle, 
  FiClock,
  FiBarChart,
  FiPlus,
  FiEdit,
  FiEye
} from 'react-icons/fi';

// Dashboard Overview Component
const AdminOverview = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalStudents: 0,
    totalAssignments: 0,
    totalSubmissions: 0,
    pendingSubmissions: 0,
    gradedSubmissions: 0
  });
  const [recentUsers, setRecentUsers] = useState([]);
  const [recentAssignments, setRecentAssignments] = useState([]);
  const [recentSubmissions, setRecentSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // Fetch all data
      const [usersRes, assignmentsRes, submissionsRes] = await Promise.all([
        usersAPI.getAll(),
        assignmentsAPI.getAll(),
        submissionsAPI.getAll()
      ]);

      const users = usersRes.data.users || [];
      const assignments = assignmentsRes.data.assignments || [];
      const submissions = submissionsRes.data.submissions || [];

      // Calculate stats
      const students = users.filter(user => user.role === 'student');
      const pendingSubmissions = submissions.filter(sub => sub.status === 'pending' || sub.status === 'submitted');
      const gradedSubmissions = submissions.filter(sub => sub.status === 'graded');

      setStats({
        totalUsers: users.length,
        totalStudents: students.length,
        totalAssignments: assignments.length,
        totalSubmissions: submissions.length,
        pendingSubmissions: pendingSubmissions.length,
        gradedSubmissions: gradedSubmissions.length
      });

      // Set recent data (sorted by creation date)
      setRecentUsers(users.slice(0, 5));
      setRecentAssignments(assignments.slice(0, 5));
      setRecentSubmissions(submissions.slice(0, 5));

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending':
        return 'text-yellow-600 bg-yellow-100';
      case 'submitted':
        return 'text-blue-600 bg-blue-100';
      case 'graded':
        return 'text-green-600 bg-green-100';
      case 'returned':
        return 'text-purple-600 bg-purple-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (loading) {
    return <LoadingSpinner text="Loading admin dashboard..." />;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Welcome Section */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">
          {user?.role === 'teacher' ? 'Teacher Dashboard' : 'Admin Dashboard'}
        </h1>
        <p className="mt-2 text-gray-600">
          Welcome back, {user?.name}! Here's your system overview.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <FiUsers className="h-8 w-8 text-primary-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Total Users</p>
              <p className="text-2xl font-semibold text-gray-900">{stats.totalUsers}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <FiUsers className="h-8 w-8 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Students</p>
              <p className="text-2xl font-semibold text-gray-900">{stats.totalStudents}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <FiFileText className="h-8 w-8 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Assignments</p>
              <p className="text-2xl font-semibold text-gray-900">{stats.totalAssignments}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <FiUpload className="h-8 w-8 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Submissions</p>
              <p className="text-2xl font-semibold text-gray-900">{stats.totalSubmissions}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <FiClock className="h-8 w-8 text-yellow-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Pending</p>
              <p className="text-2xl font-semibold text-gray-900">{stats.pendingSubmissions}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <FiCheckCircle className="h-8 w-8 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Graded</p>
              <p className="text-2xl font-semibold text-gray-900">{stats.gradedSubmissions}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        {/* Recent Assignments */}
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
            <h2 className="text-lg font-medium text-gray-900">Recent Assignments</h2>
            <Link
              to="/admin/assignments"
              className="text-sm text-primary-600 hover:text-primary-700 font-medium"
            >
              View all
            </Link>
          </div>
          <div className="p-6">
            {recentAssignments.length > 0 ? (
              <div className="space-y-4">
                {recentAssignments.map((assignment) => (
                  <div key={assignment._id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <FiFileText className="h-5 w-5 text-gray-400" />
                      <div>
                        <h3 className="text-sm font-medium text-gray-900">{assignment.title}</h3>
                        <p className="text-xs text-gray-500">
                          Due: {formatDate(assignment.dueDate)}
                        </p>
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <button className="text-gray-400 hover:text-gray-600">
                        <FiEye className="h-4 w-4" />
                      </button>
                      <button className="text-gray-400 hover:text-gray-600">
                        <FiEdit className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-6">
                <FiFileText className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">No assignments yet</h3>
                <p className="mt-1 text-sm text-gray-500">
                  Create your first assignment to get started.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Recent Submissions */}
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
            <h2 className="text-lg font-medium text-gray-900">Recent Submissions</h2>
            <Link
              to="/admin/submissions"
              className="text-sm text-primary-600 hover:text-primary-700 font-medium"
            >
              View all
            </Link>
          </div>
          <div className="p-6">
            {recentSubmissions.length > 0 ? (
              <div className="space-y-4">
                {recentSubmissions.map((submission) => (
                  <div key={submission._id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <FiUpload className="h-5 w-5 text-gray-400" />
                      <div>
                        <h3 className="text-sm font-medium text-gray-900">
                          {submission.assignment?.title || 'Assignment'}
                        </h3>
                        <p className="text-xs text-gray-500">
                          By: {submission.student?.name || 'Student'}
                        </p>
                        {submission.submittedAt && (
                          <p className="text-xs text-gray-400">
                            Submitted: {new Date(submission.submittedAt).toLocaleString()}
                          </p>
                        )}
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(submission.status)}`}>
                          {submission.status}
                        </span>
                      </div>
                    </div>
                    <button className="text-primary-600 hover:text-primary-700 text-sm font-medium">
                      Review
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-6">
                <FiUpload className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">No submissions yet</h3>
                <p className="mt-1 text-sm text-gray-500">
                  Submissions will appear here when students submit assignments.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Recent Users */}
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
            <h2 className="text-lg font-medium text-gray-900">Recent Users</h2>
            <Link
              to="/admin/users"
              className="text-sm text-primary-600 hover:text-primary-700 font-medium"
            >
              View all
            </Link>
          </div>
          <div className="p-6">
            {recentUsers.length > 0 ? (
              <div className="space-y-4">
                {recentUsers.map((user) => (
                  <div key={user._id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className="bg-primary-100 text-primary-700 p-2 rounded-full">
                        <FiUsers className="h-4 w-4" />
                      </div>
                      <div>
                        <h3 className="text-sm font-medium text-gray-900">{user.name}</h3>
                        <p className="text-xs text-gray-500">{user.email}</p>
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                          user.role === 'admin' ? 'bg-purple-100 text-purple-800' : 'bg-blue-100 text-blue-800'
                        }`}>
                          {user.role}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-6">
                <FiUsers className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">No users yet</h3>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="mt-8 bg-white rounded-lg shadow p-6">
        <h2 className="text-lg font-medium text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Link
            to="/admin/assignments/new"
            className="flex items-center space-x-3 p-4 bg-primary-50 rounded-lg hover:bg-primary-100 transition-colors"
          >
            <FiPlus className="h-6 w-6 text-primary-600" />
            <div>
              <p className="font-medium text-primary-900">New Assignment</p>
              <p className="text-sm text-primary-700">Create a new assignment</p>
            </div>
          </Link>

          <Link
            to="/admin/submissions"
            className="flex items-center space-x-3 p-4 bg-yellow-50 rounded-lg hover:bg-yellow-100 transition-colors"
          >
            <FiClock className="h-6 w-6 text-yellow-600" />
            <div>
              <p className="font-medium text-yellow-900">Review Submissions</p>
              <p className="text-sm text-yellow-700">Grade pending submissions</p>
            </div>
          </Link>

          <Link
            to="/admin/users"
            className="flex items-center space-x-3 p-4 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors"
          >
            <FiUsers className="h-6 w-6 text-blue-600" />
            <div>
              <p className="font-medium text-blue-900">Manage Users</p>
              <p className="text-sm text-blue-700">View and manage users</p>
            </div>
          </Link>

          <Link
            to="/admin/analytics"
            className="flex items-center space-x-3 p-4 bg-green-50 rounded-lg hover:bg-green-100 transition-colors"
          >
            <FiBarChart className="h-6 w-6 text-green-600" />
            <div>
              <p className="font-medium text-green-900">View Analytics</p>
              <p className="text-sm text-green-700">Check system statistics</p>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
};

// Main Admin Dashboard Component
const AdminDashboard = () => {
  const { user } = useAuth();
  const isTeacher = user?.role === 'teacher';
  
  return (
    <div className="min-h-screen bg-gray-50">
      <Routes>
        <Route index element={isTeacher ? <TeacherOverview /> : <AdminOverview />} />
        <Route path="assignments" element={<AssignmentList />} />
        <Route path="assignments/create" element={<CreateAssignment />} />
        <Route path="assignments/:id/edit" element={<AssignmentForm mode="edit" />} />
        <Route path="/submissions" element={<SubmissionList />} />
        <Route path="/users" element={<ViewOnlyUserList />} />
        <Route path="/analytics" element={<Analytics />} />
        <Route path="*" element={<Navigate to="/teacher" replace />} />
      </Routes>
    </div>
  );
};

export default AdminDashboard;
