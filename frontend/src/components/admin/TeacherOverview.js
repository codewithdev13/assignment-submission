import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { assignmentsAPI, submissionsAPI, usersAPI } from '../../services/api';
import LoadingSpinner from '../common/LoadingSpinner';
import { 
  FiFileText, 
  FiUpload, 
  FiClock,
  FiStar,
  FiPlus,
  FiEye,
  FiUsers
} from 'react-icons/fi';

const TeacherOverview = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalAssignments: 0,
    totalSubmissions: 0,
    pendingSubmissions: 0,
    averageGrade: 0
  });
  const [recentAssignments, setRecentAssignments] = useState([]);
  const [recentSubmissions, setRecentSubmissions] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      const [assignmentsRes, submissionsRes, studentsRes] = await Promise.all([
        assignmentsAPI.getAll(),
        submissionsAPI.getAll(),
        usersAPI.getAll({ role: 'student' })
      ]);

      const assignments = assignmentsRes.data.assignments || [];
      const submissions = submissionsRes.data.submissions || [];
      const studentsList = studentsRes.data.users || [];

      const pendingSubmissions = submissions.filter(sub => 
        sub.status === 'submitted' || sub.status === 'pending'
      );
      
      const gradedSubmissions = submissions.filter(sub => sub.grade && sub.grade.marks !== null);
      const averageGrade = gradedSubmissions.length > 0 
        ? gradedSubmissions.reduce((sum, sub) => sum + sub.grade.marks, 0) / gradedSubmissions.length 
        : 0;

      setStats({
        totalAssignments: assignments.length,
        totalSubmissions: submissions.length,
        pendingSubmissions: pendingSubmissions.length,
        averageGrade: averageGrade.toFixed(1)
      });

      setRecentAssignments(assignments.slice(0, 5));
      setRecentSubmissions(submissions.slice(0, 5));
      setStudents(studentsList);

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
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
    return <LoadingSpinner text="Loading teacher dashboard..." />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-cyan-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Teacher Dashboard</h1>
        <p className="mt-2 text-gray-600">Welcome back, {user?.name}! Here's your teaching overview.</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <FiFileText className="h-8 w-8 text-blue-600" />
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
              <FiUpload className="h-8 w-8 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Submitted</p>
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
              <FiStar className="h-8 w-8 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Average Grade</p>
              <p className="text-2xl font-semibold text-gray-900">{stats.averageGrade}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8 mb-8">
        {/* Recent Assignments */}
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
            <h2 className="text-lg font-medium text-gray-900">Recent Assignments</h2>
            <Link to="/teacher/assignments" className="text-sm text-primary-600 hover:text-primary-700 font-medium">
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
                        <p className="text-xs text-gray-500">Due: {formatDate(assignment.dueDate)}</p>
                      </div>
                    </div>
                    <Link to={`/teacher/assignments`} className="text-primary-600 hover:text-primary-700">
                      <FiEye className="h-4 w-4" />
                    </Link>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-6">
                <FiFileText className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">No assignments yet</h3>
                <p className="mt-1 text-sm text-gray-500">Create your first assignment to get started.</p>
              </div>
            )}
          </div>
        </div>

        {/* Recent Submissions */}
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
            <h2 className="text-lg font-medium text-gray-900">Recent Submissions</h2>
            <Link to="/teacher/submissions" className="text-sm text-primary-600 hover:text-primary-700 font-medium">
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
                        <p className="text-xs text-gray-500">By: {submission.student?.name || 'Student'}</p>
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          submission.status === 'submitted' ? 'bg-blue-100 text-blue-800' :
                          submission.status === 'graded' ? 'bg-green-100 text-green-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {submission.status}
                        </span>
                      </div>
                    </div>
                    <Link to="/teacher/submissions" className="text-primary-600 hover:text-primary-700 text-sm font-medium">
                      Review
                    </Link>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-6">
                <FiUpload className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">No submissions yet</h3>
                <p className="mt-1 text-sm text-gray-500">Submissions will appear here when students submit assignments.</p>
              </div>
            )}
          </div>
        </div>

        {/* Students Overview */}
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
            <h2 className="text-lg font-medium text-gray-900">Students ({students.length})</h2>
            <Link to="/teacher/users" className="text-sm text-primary-600 hover:text-primary-700 font-medium">
              View all
            </Link>
          </div>
          <div className="p-6">
            {students.length > 0 ? (
              <div className="space-y-4">
                {students.slice(0, 5).map((student) => (
                  <div key={student._id} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                    <div className="bg-primary-100 text-primary-700 p-2 rounded-full">
                      <FiUsers className="h-4 w-4" />
                    </div>
                    <div>
                      <h3 className="text-sm font-medium text-gray-900">{student.name}</h3>
                      <p className="text-xs text-gray-500">{student.studentId}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-6">
                <FiUsers className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">No students yet</h3>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-lg font-medium text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Link
            to="/teacher/assignments/create"
            className="flex items-center space-x-3 p-4 bg-gradient-to-r from-indigo-50 to-cyan-50 rounded-lg hover:from-indigo-100 hover:to-cyan-100 transition-all duration-200 border border-indigo-200"
          >
            <FiPlus className="h-6 w-6 text-indigo-600" />
            <div>
              <p className="font-medium text-indigo-900">New Assignment</p>
              <p className="text-sm text-indigo-700">Create a new assignment</p>
            </div>
          </Link>

          <Link
            to="/teacher/submissions"
            className="flex items-center space-x-3 p-4 bg-yellow-50 rounded-lg hover:bg-yellow-100 transition-colors"
          >
            <FiClock className="h-6 w-6 text-yellow-600" />
            <div>
              <p className="font-medium text-yellow-900">Review Submissions</p>
              <p className="text-sm text-yellow-700">Grade pending submissions</p>
            </div>
          </Link>

          <Link
            to="/teacher/users"
            className="flex items-center space-x-3 p-4 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors"
          >
            <FiUsers className="h-6 w-6 text-blue-600" />
            <div>
              <p className="font-medium text-blue-900">View Students</p>
              <p className="text-sm text-blue-700">See all students</p>
            </div>
          </Link>

          <Link
            to="/teacher/assignments"
            className="flex items-center space-x-3 p-4 bg-green-50 rounded-lg hover:bg-green-100 transition-colors"
          >
            <FiFileText className="h-6 w-6 text-green-600" />
            <div>
              <p className="font-medium text-green-900">Manage Assignments</p>
              <p className="text-sm text-green-700">View and edit assignments</p>
            </div>
          </Link>
        </div>
      </div>
      </div>
    </div>
  );
};

export default TeacherOverview;