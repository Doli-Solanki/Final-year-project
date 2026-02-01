import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

const Sidebar = () => {
  const { user, logout, isAdmin, isStaff, isUser } = useAuth();
  const location = useLocation();

  const isActive = (path) => {
    return location.pathname === path || location.pathname.startsWith(path + '/');
  };

  const handleLogout = () => {
    logout();
  };

  const getRoleDisplayName = (role) => {
    switch (role) {
      case 'admin':
        return 'Manager';
      case 'staff':
        return 'Operator';
      case 'user':
        return 'Citizen';
      default:
        return role;
    }
  };

  const getDashboardPath = () => {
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

  return (
    <div className="sidebar">
      {/* Sidebar Header */}
      <div className="sidebar-header">
        <Link to={getDashboardPath()} className="sidebar-brand">
          <div className="sidebar-logo">C</div>
          ComplaintHub
        </Link>
      </div>

      {/* Navigation */}
      <div className="sidebar-nav">
        {/* User (Citizen) Navigation */}
        {isUser() && (
          <>
            <div className="nav-section">
              <div className="nav-section-title">Citizen Portal</div>
              <Link 
                to="/dashboard" 
                className={`nav-item ${isActive('/dashboard') ? 'active' : ''}`}
              >
                <i className="fas fa-home"></i>
                Dashboard
              </Link>
              <Link 
                to="/complaints" 
                className={`nav-item ${isActive('/complaints') && !isActive('/complaints/new') ? 'active' : ''}`}
              >
                <i className="fas fa-list"></i>
                My Complaints
              </Link>
              <Link 
                to="/complaints/new" 
                className={`nav-item ${isActive('/complaints/new') ? 'active' : ''}`}
              >
                <i className="fas fa-plus"></i>
                Submit Complaint
              </Link>
            </div>
          </>
        )}

        {/* Staff (Operator) Navigation */}
        {isStaff() && (
          <>
            <div className="nav-section">
              <div className="nav-section-title">Staff Portal</div>
              <Link 
                to="/staff" 
                className={`nav-item ${isActive('/staff') ? 'active' : ''}`}
              >
                <i className="fas fa-tachometer-alt"></i>
                Staff Dashboard
              </Link>
              <Link 
                to="/admin/complaints" 
                className={`nav-item ${isActive('/admin/complaints') ? 'active' : ''}`}
              >
                <i className="fas fa-clipboard-list"></i>
                Process Complaints
              </Link>
            </div>
          </>
        )}

        {/* Admin (Manager) Navigation */}
        {isAdmin() && (
          <>
            <div className="nav-section">
              <div className="nav-section-title">Admin Portal</div>
              <Link 
                to="/admin" 
                className={`nav-item ${isActive('/admin') && !isActive('/admin/complaints') ? 'active' : ''}`}
              >
                <i className="fas fa-chart-bar"></i>
                Admin Dashboard
              </Link>
              <Link 
                to="/admin/complaints" 
                className={`nav-item ${isActive('/admin/complaints') ? 'active' : ''}`}
              >
                <i className="fas fa-cogs"></i>
                Manage Complaints
              </Link>
            </div>
            <div className="nav-section">
              <div className="nav-section-title">Management</div>
              <Link 
                to="/admin/users" 
                className={`nav-item ${isActive('/admin/users') ? 'active' : ''}`}
              >
                <i className="fas fa-users"></i>
                Manage Users
              </Link>
              <Link 
                to="/admin/analytics" 
                className={`nav-item ${isActive('/admin/analytics') ? 'active' : ''}`}
              >
                <i className="fas fa-analytics"></i>
                Analytics
              </Link>
            </div>
          </>
        )}
      </div>

      {/* Profile - Common for all roles */}
      <div className="nav-section">
        <div className="nav-section-title">Account</div>
        <Link 
          to="/profile" 
          className={`nav-item ${isActive('/profile') ? 'active' : ''}`}
        >
          <i className="fas fa-user"></i>
          Profile
        </Link>
      </div>

      {/* User Menu */}
      <div className="user-menu">
        <Link to="/profile" className="user-info">
          <div className="user-avatar">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div className="user-details">
            <div className="user-name">{user.name}</div>
            <div className="user-role">{getRoleDisplayName(user.role)}</div>
          </div>
        </Link>
        <button 
          onClick={handleLogout}
          className="btn btn-outline-primary btn-sm"
          style={{ width: '100%', marginTop: '8px' }}
        >
          <i className="fas fa-sign-out-alt"></i>
          Logout
        </button>
      </div>
    </div>
  );
};

export default Sidebar;