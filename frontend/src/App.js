import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/shared/Sidebar';
import ProtectedRoute from './components/shared/ProtectedRoute';
import LoginForm from './components/auth/LoginForm';
import RegisterForm from './components/auth/RegisterForm';
import Dashboard from './components/dashboard/Dashboard';
import StaffDashboard from './components/staff/StaffDashboard';
import ComplaintList from './components/complaints/ComplaintList';
import ComplaintForm from './components/complaints/ComplaintForm';
import AdminDashboard from './components/admin/AdminDashboard';
import AllComplaintsList from './components/admin/AllComplaintsList';
import ManageUsers from './components/admin/ManageUsers';
import Profile from './components/shared/Profile';
import { useAuth } from './contexts/AuthContext';

function App() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="loading-spinner" style={{ minHeight: '100vh' }}>
        <div className="spinner-border" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  // Auth pages (no sidebar)
  if (!user) {
    return (
      <div className="auth-layout">
        <Routes>
          <Route path="/login" element={<LoginForm />} />
          <Route path="/register" element={<RegisterForm />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </div>
    );
  }

  // Role-based dashboard redirect
  const getDashboardRoute = () => {
    switch (user.role) {
      case 'admin':
        return '/admin';
      case 'staff':
        return '/staff';
      case 'user':
      default:
        return '/dashboard';
    }
  };

  // Main app with sidebar
  return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-content">
        <Routes>
          {/* User Dashboard */}
          <Route 
            path="/dashboard" 
            element={
              <ProtectedRoute allowedRoles={['user']}>
                <Dashboard />
              </ProtectedRoute>
            } 
          />
          
          {/* Staff Dashboard */}
          <Route 
            path="/staff" 
            element={
              <ProtectedRoute allowedRoles={['staff']}>
                <StaffDashboard />
              </ProtectedRoute>
            } 
          />
          
          {/* User Complaints (Users can only see their own) */}
          <Route 
            path="/complaints" 
            element={
              <ProtectedRoute allowedRoles={['user']}>
                <ComplaintList />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/complaints/new" 
            element={
              <ProtectedRoute allowedRoles={['user']}>
                <ComplaintForm />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/complaints/edit/:id" 
            element={
              <ProtectedRoute allowedRoles={['user']}>
                <ComplaintForm />
              </ProtectedRoute>
            } 
          />
          
          {/* Admin routes */}
          <Route 
            path="/admin" 
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminDashboard />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/admin/complaints" 
            element={
              <ProtectedRoute allowedRoles={['staff', 'admin']}>
                <AllComplaintsList />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/admin/users" 
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <ManageUsers />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/admin/analytics" 
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <div className="text-center" style={{ padding: '2rem' }}>
                  <h2>Analytics</h2>
                  <p className="text-muted">Analytics dashboard coming soon...</p>
                </div>
              </ProtectedRoute>
            } 
          />

          {/* Profile - All roles */}
          <Route 
            path="/profile" 
            element={<Profile />} 
          />
          
          {/* Default redirect based on role */}
          <Route 
            path="/" 
            element={<Navigate to={getDashboardRoute()} replace />} 
          />
          
          {/* 404 fallback */}
          <Route 
            path="*" 
            element={
              <div className="text-center" style={{ padding: '2rem' }}>
                <h2>Access Denied</h2>
                <p className="text-muted">You don't have permission to access this page.</p>
              </div>
            } 
          />
        </Routes>
      </div>
    </div>
  );
}

export default App;