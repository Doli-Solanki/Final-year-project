import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

const ProtectedRoute = ({ children, allowedRoles = ['user', 'staff', 'admin'], adminOnly = false }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '50vh' }}>
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Legacy adminOnly support
  if (adminOnly && user.role !== 'admin') {
    return (
      <div className="text-center mt-5">
        <h2>Access Denied</h2>
        <p>You don't have permission to access this page.</p>
      </div>
    );
  }

  // New role-based access control
  if (!allowedRoles.includes(user.role)) {
    return (
      <div className="text-center mt-5">
        <h2>Access Denied</h2>
        <p>You don't have permission to access this page.</p>
        <p className="text-muted">Required roles: {allowedRoles.join(', ')}</p>
      </div>
    );
  }

  return children;
};

export default ProtectedRoute;