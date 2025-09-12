import React, { useState, useEffect } from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { assignmentsAPI, submissionsAPI } from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import AssignmentView from '../../components/student/AssignmentView';
import SubmissionForm from '../../components/student/SubmissionForm';
import SubmissionList from '../../components/student/SubmissionList';
import { 
  FiBook, 
  FiUpload, 
  FiClock, 
  FiCheckCircle, 
  FiFileText,
  FiAward,
  FiTrendingUp
} from 'react-icons/fi';

// Dashboard Overview Component
const DashboardOverview = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalAssignments: 0,
    submittedAssignments: 0,
    pendingAssignments: 0,
    averageGrade: null
  });
  const [recentAssignments, setRecentAssignments] = useState([]);
  const [recentSubmissions, setRecentSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      // Fetch assignments first
      const assignmentsRes = await assignmentsAPI.getAll();
      const assignments = assignmentsRes.data.assignments || [];
      
      // Try to fetch submissions, but don't fail if it errors
      let submissions = [];
      try {
        const submissionsRes = await submissionsAPI.getAll();
        submissions = submissionsRes.data.submissions || [];
      } catch (submissionError) {
        console.log('Could not fetch submissions:', submissionError.message);
      }

      // Calculate stats
      const submittedCount = submissions.length;
      const totalCount = assignments.length;
      const pendingCount = Math.max(0, totalCount - submittedCount);

      // Calculate average grade
      const gradedSubmissions = submissions.filter(sub => sub.grade?.marks);
      const averageGrade = gradedSubmissions.length > 0 
        ? gradedSubmissions.reduce((sum, sub) => sum + sub.grade.marks, 0) / gradedSubmissions.length
        : null;

      setStats({
        totalAssignments: totalCount,
        submittedAssignments: submittedCount,
        pendingAssignments: pendingCount,
        averageGrade
      });

      // Set recent data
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
    return <LoadingSpinner text="Loading your dashboard..." />;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Welcome Section */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">
          Welcome back, {user?.name}!
        </h1>
        <p className="mt-2 text-gray-600">
          Here's what's happening with your assignments today.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <FiBook className="h-8 w-8 text-primary-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Total Assignments</p>
              <p className="text-2xl font-semibold text-gray-900">{stats.totalAssignments}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <FiCheckCircle className="h-8 w-8 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Submitted</p>
              <p className="text-2xl font-semibold text-gray-900">{stats.submittedAssignments}</p>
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
              <p className="text-2xl font-semibold text-gray-900">{stats.pendingAssignments}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <FiAward className="h-8 w-8 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Average Grade</p>
              <p className="text-2xl font-semibold text-gray-900">
                {stats.averageGrade !== null ? `${stats.averageGrade.toFixed(1)}%` : 'N/A'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Assignments */}
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-medium text-gray-900">Recent Assignments</h2>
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
                    <Link
                      to="/dashboard/assignments"
                      className="text-sm text-primary-600 hover:text-primary-700 font-medium"
                    >
                      View
                    </Link>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-6">
                <FiBook className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">No assignments yet</h3>
                <p className="mt-1 text-sm text-gray-500">
                  New assignments will appear here when they're available.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Recent Submissions */}
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-medium text-gray-900">Recent Submissions</h2>
          </div>
          <div className="p-6">
            {recentSubmissions.length > 0 ? (
              <div className="space-y-4">
                {recentSubmissions.map((submission) => (
                  <div key={submission._id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <FiUpload className="h-5 w-5 text-gray-400" />
                      <div>
                        <h3 className="text-sm font-medium text-gray-900">{submission.assignment?.title}</h3>
                        <div className="flex items-center space-x-2 mt-1">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(submission.status)}`}>
                            {submission.status}
                          </span>
                          {submission.grade?.marks !== undefined && (
                            <span className="text-xs text-gray-500">
                              Grade: {submission.grade.marks}/{submission.assignment?.maxMarks || 0}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <Link
                      to="/dashboard/submissions"
                      className="text-sm text-primary-600 hover:text-primary-700 font-medium"
                    >
                      View
                    </Link>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-6">
                <FiUpload className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">No submissions yet</h3>
                <p className="mt-1 text-sm text-gray-500">
                  Your submissions will appear here after you submit assignments.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="mt-8 bg-white rounded-lg shadow p-6">
        <h2 className="text-lg font-medium text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <Link
            to="/dashboard/assignments"
            className="flex items-center space-x-3 p-4 bg-primary-50 rounded-lg hover:bg-primary-100 transition-colors"
          >
            <FiBook className="h-6 w-6 text-primary-600" />
            <div>
              <p className="font-medium text-primary-900">View Assignments</p>
              <p className="text-sm text-primary-700">Browse all available assignments</p>
            </div>
          </Link>

          <Link
            to="/dashboard/submissions"
            className="flex items-center space-x-3 p-4 bg-green-50 rounded-lg hover:bg-green-100 transition-colors"
          >
            <FiUpload className="h-6 w-6 text-green-600" />
            <div>
              <p className="font-medium text-green-900">My Submissions</p>
              <p className="text-sm text-green-700">Track your submission history</p>
            </div>
          </Link>

          <Link
            to="/dashboard/grades"
            className="flex items-center space-x-3 p-4 bg-purple-50 rounded-lg hover:bg-purple-100 transition-colors"
          >
            <FiTrendingUp className="h-6 w-6 text-purple-600" />
            <div>
              <p className="font-medium text-purple-900">View Grades</p>
              <p className="text-sm text-purple-700">Check your grades and feedback</p>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
};

// Simple Assignment List Component
const AssignmentsList = () => {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAssignments();
  }, []);

  const fetchAssignments = async () => {
    try {
      const response = await assignmentsAPI.getAll();
      setAssignments(response.data.assignments || []);
    } catch (error) {
      console.error('Failed to fetch assignments');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner text="Loading assignments..." />;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Available Assignments</h1>
      {assignments.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500">No assignments available yet.</p>
        </div>
      ) : (
        <div className="grid gap-6">
          {assignments.map(assignment => (
            <div key={assignment._id} className="bg-white rounded-lg shadow p-6">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-lg font-medium text-gray-900">{assignment.title}</h3>
                  <p className="text-gray-600 mt-1">{assignment.subject}</p>
                  <p className="text-sm text-gray-500 mt-2">
                    Due: {new Date(assignment.dueDate).toLocaleDateString()}
                  </p>
                  <p className="text-sm text-gray-600 mt-1">
                    Max Marks: {assignment.maxMarks}
                  </p>
                </div>
                <Link
                  to={`/dashboard/assignments/${assignment._id}`}
                  className="btn btn-primary"
                >
                  View Details
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// Main Student Dashboard Component
const StudentDashboard = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      <Routes>
        <Route index element={<DashboardOverview />} />
        <Route path="assignments" element={<AssignmentsList />} />
        <Route path="assignments/:id" element={<AssignmentView />} />
        <Route path="assignments/:id/submit" element={<SubmissionForm />} />
        <Route path="submissions" element={<SubmissionList />} />
        <Route path="grades" element={<div className="p-8 text-center">Grades page coming soon...</div>} />
      </Routes>
    </div>
  );
};

export default StudentDashboard;
