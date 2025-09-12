import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Dashboard from './Dashboard';
import AdminDashboard from './AdminDashboard';
import ManageStudents from './ManageStudents';
import ManageTeachers from './ManageTeachers';

import ViewOnlyAssignmentList from '../../components/admin/ViewOnlyAssignmentList';
import ViewOnlySubmissionList from '../../components/admin/ViewOnlySubmissionList';
import AdminUserList from '../../components/admin/AdminUserList';

const SuperAdminDashboard = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      <Routes>
        <Route index element={<AdminDashboard />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="students" element={<ManageStudents />} />
        <Route path="teachers" element={<ManageTeachers />} />
        <Route path="users" element={<AdminUserList />} />
        <Route path="assignments" element={<ViewOnlyAssignmentList />} />
        <Route path="submissions" element={<ViewOnlySubmissionList />} />
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Routes>
    </div>
  );
};

export default SuperAdminDashboard;