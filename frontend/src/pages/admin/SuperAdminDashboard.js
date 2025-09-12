import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Dashboard from './Dashboard';

import ViewOnlyAssignmentList from '../../components/admin/ViewOnlyAssignmentList';
import ViewOnlySubmissionList from '../../components/admin/ViewOnlySubmissionList';
import AdminUserList from '../../components/admin/AdminUserList';

const SuperAdminDashboard = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      <Routes>
        <Route index element={<Dashboard />} />
        <Route path="users" element={<AdminUserList />} />
        <Route path="assignments" element={<ViewOnlyAssignmentList />} />
        <Route path="submissions" element={<ViewOnlySubmissionList />} />
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Routes>
    </div>
  );
};

export default SuperAdminDashboard;