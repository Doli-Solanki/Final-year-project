import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { useAuth } from '../../contexts/AuthContext';
import authService from '../../services/authService';
import LoadingSpinner from './LoadingSpinner';

const getRoleDisplayName = (role) => {
  const roles = { admin: 'Manager', staff: 'Operator', user: 'Citizen' };
  return roles[role] || role;
};

const formatDate = (dateStr) => {
  if (!dateStr) return 'N/A';
  return new Date(dateStr).toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

const ProfileSection = ({ title, icon, children, className = '' }) => (
  <div className={`profile-section ${className}`}>
    <div className="profile-section-header">
      <i className={`fas ${icon} profile-section-icon`}></i>
      <h3 className="profile-section-title">{title}</h3>
    </div>
    <div className="profile-section-body">{children}</div>
  </div>
);

const ProfileInfoRow = ({ label, value, icon }) => (
  <div className="profile-info-row">
    {icon && <i className={`fas ${icon} profile-info-icon`}></i>}
    <div className="profile-info-content">
      <span className="profile-info-label">{label}</span>
      <span className="profile-info-value">{value}</span>
    </div>
  </div>
);

const Profile = () => {
  const { user, updateUser, logout } = useAuth();
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState(null);
  const [editName, setEditName] = useState(false);
  const [nameInput, setNameInput] = useState('');
  const [savingName, setSavingName] = useState(false);
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordErrors, setPasswordErrors] = useState({});

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const response = await authService.getProfile();
      if (response.data.success) {
        setProfile(response.data.user);
        setNameInput(response.data.user.name);
      } else {
        toast.error('Failed to load profile');
        if (user) setProfile(user);
      }
    } catch (error) {
      toast.error('Failed to load profile');
      if (user) setProfile(user);
    } finally {
      setLoading(false);
    }
  };

  const handleStartEditName = () => {
    setNameInput(profile?.name || '');
    setEditName(true);
  };

  const handleCancelEditName = () => {
    setEditName(false);
    setNameInput(profile?.name || '');
  };

  const handleSaveName = async () => {
    const trimmed = nameInput.trim();
    if (trimmed.length < 2) {
      toast.error('Name must be at least 2 characters');
      return;
    }
    try {
      setSavingName(true);
      const response = await authService.updateProfile(trimmed);
      if (response.data.success) {
        setProfile(response.data.user);
        updateUser(response.data.user);
        setEditName(false);
        toast.success('Name updated successfully');
      } else {
        toast.error(response.data.error?.message || 'Failed to update name');
      }
    } catch (error) {
      toast.error(error.response?.data?.error?.message || 'Failed to update name');
    } finally {
      setSavingName(false);
    }
  };

  const validatePasswordForm = () => {
    const errors = {};
    if (!passwordForm.currentPassword) errors.currentPassword = 'Current password is required';
    if (!passwordForm.newPassword) errors.newPassword = 'New password is required';
    else if (passwordForm.newPassword.length < 8) {
      errors.newPassword = 'Password must be at least 8 characters';
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      errors.confirmPassword = 'Passwords do not match';
    }
    if (passwordForm.currentPassword && passwordForm.newPassword && passwordForm.currentPassword === passwordForm.newPassword) {
      errors.newPassword = 'New password must be different from current';
    }
    setPasswordErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleChangePassword = async () => {
    if (!validatePasswordForm()) return;
    try {
      setSavingPassword(true);
      const response = await authService.changePassword(passwordForm.currentPassword, passwordForm.newPassword);
      if (response.data.success) {
        toast.success('Password changed successfully. Please log in with your new password.');
        setShowPasswordForm(false);
        setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
        setPasswordErrors({});
        logout();
      } else {
        toast.error(response.data.error?.message || 'Failed to change password');
      }
    } catch (error) {
      toast.error(error.response?.data?.error?.message || 'Failed to change password');
    } finally {
      setSavingPassword(false);
    }
  };

  if (loading || !profile) {
    return <LoadingSpinner text="Loading profile..." />;
  }

  return (
    <div className="profile-page">
      <div className="page-header">
        <h1 className="page-title">
          <i className="fas fa-user-circle me-2"></i>
          My Profile
        </h1>
        <p className="page-subtitle">Manage your account settings</p>
      </div>

      {/* Profile Header Card */}
      <div className="profile-header-card">
        <div className="profile-cover"></div>
        <div className="profile-header-content">
          <div className="profile-avatar-large">
            {profile.name.charAt(0).toUpperCase()}
          </div>
          <div className="profile-header-info">
            {editName ? (
              <div className="profile-edit-name-form">
                <input
                  type="text"
                  className="form-control profile-name-input"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  placeholder="Your name"
                  autoFocus
                />
                <div className="profile-edit-actions">
                  <button
                    className="btn btn-outline-primary btn-sm"
                    onClick={handleCancelEditName}
                    disabled={savingName}
                  >
                    Cancel
                  </button>
                  <button
                    className="btn btn-primary btn-sm"
                    onClick={handleSaveName}
                    disabled={savingName || nameInput.trim().length < 2}
                  >
                    {savingName ? 'Saving...' : 'Save'}
                  </button>
                </div>
              </div>
            ) : (
              <>
                <h2 className="profile-display-name">{profile.name}</h2>
                <button
                  className="profile-edit-btn"
                  onClick={handleStartEditName}
                  title="Edit name"
                >
                  <i className="fas fa-pen"></i> Edit name
                </button>
              </>
            )}
            <span className="profile-role-badge">{getRoleDisplayName(profile.role)}</span>
            <p className="profile-email">
              <i className="fas fa-envelope"></i> {profile.email}
            </p>
          </div>
        </div>
      </div>

      <div className="profile-content-grid">
        {/* Account Details */}
        <ProfileSection title="Account Details" icon="fa-id-card">
          <ProfileInfoRow label="User ID" value={`#${profile.id}`} icon="fa-hashtag" />
          <ProfileInfoRow label="Name" value={profile.name} icon="fa-user" />
          <ProfileInfoRow label="Email" value={profile.email} icon="fa-envelope" />
          <ProfileInfoRow label="Role" value={getRoleDisplayName(profile.role)} icon="fa-user-tag" />
          <ProfileInfoRow label="Member since" value={formatDate(profile.created_at)} icon="fa-calendar-plus" />
          <ProfileInfoRow label="Last updated" value={formatDate(profile.updated_at)} icon="fa-clock" />
        </ProfileSection>

        {/* Security */}
        <ProfileSection title="Security" icon="fa-shield-alt">
          {showPasswordForm ? (
            <div className="profile-password-form">
              <div className="profile-form-group">
                <label className="form-label">Current password</label>
                <input
                  type="password"
                  className="form-control"
                  placeholder="Enter current password"
                  value={passwordForm.currentPassword}
                  onChange={(e) => setPasswordForm((p) => ({ ...p, currentPassword: e.target.value }))}
                  autoComplete="current-password"
                />
                {passwordErrors.currentPassword && (
                  <span className="profile-field-error">{passwordErrors.currentPassword}</span>
                )}
              </div>
              <div className="profile-form-group">
                <label className="form-label">New password</label>
                <input
                  type="password"
                  className="form-control"
                  placeholder="At least 8 characters"
                  value={passwordForm.newPassword}
                  onChange={(e) => setPasswordForm((p) => ({ ...p, newPassword: e.target.value }))}
                  autoComplete="new-password"
                />
                {passwordErrors.newPassword && (
                  <span className="profile-field-error">{passwordErrors.newPassword}</span>
                )}
              </div>
              <div className="profile-form-group">
                <label className="form-label">Confirm new password</label>
                <input
                  type="password"
                  className="form-control"
                  placeholder="Confirm new password"
                  value={passwordForm.confirmPassword}
                  onChange={(e) => setPasswordForm((p) => ({ ...p, confirmPassword: e.target.value }))}
                  autoComplete="new-password"
                />
                {passwordErrors.confirmPassword && (
                  <span className="profile-field-error">{passwordErrors.confirmPassword}</span>
                )}
              </div>
              <div className="profile-form-actions">
                <button
                  className="btn btn-outline-primary btn-sm"
                  onClick={() => {
                    setShowPasswordForm(false);
                    setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
                    setPasswordErrors({});
                  }}
                  disabled={savingPassword}
                >
                  Cancel
                </button>
                <button
                  className="btn btn-primary btn-sm"
                  onClick={handleChangePassword}
                  disabled={savingPassword}
                >
                  {savingPassword ? 'Updating...' : 'Update password'}
                </button>
              </div>
            </div>
          ) : (
            <div>
              <p className="profile-security-note">
                <i className="fas fa-info-circle"></i>
                Keep your account secure by using a strong, unique password.
              </p>
              <button
                className="btn btn-primary btn-sm"
                onClick={() => setShowPasswordForm(true)}
              >
                <i className="fas fa-key"></i> Change password
              </button>
            </div>
          )}
        </ProfileSection>
      </div>
    </div>
  );
};

export default Profile;
