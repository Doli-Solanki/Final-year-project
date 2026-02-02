import { useState, useEffect } from 'react';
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
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

const Profile = () => {
  const { user, logout } = useAuth();
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [saving, setSaving] = useState(false);
  const [showPasswordSection, setShowPasswordSection] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const response = await authService.getProfile();
      if (response.data.success) {
        setProfile(response.data.user);
        setFormData(prev => ({ ...prev, name: response.data.user.name }));
      } else {
        if (user) {
          setProfile(user);
          setFormData(prev => ({ ...prev, name: user.name }));
        }
      }
    } catch (error) {
      if (user) {
        setProfile(user);
        setFormData(prev => ({ ...prev, name: user.name }));
      }
    } finally {
      setLoading(false);
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (editMode && !formData.name.trim()) {
      newErrors.name = 'Name is required';
    } else if (editMode && formData.name.trim().length < 2) {
      newErrors.name = 'Name must be at least 2 characters';
    }

    if (showPasswordSection) {
      if (!formData.currentPassword) {
        newErrors.currentPassword = 'Current password is required';
      }
      if (!formData.newPassword) {
        newErrors.newPassword = 'New password is required';
      } else if (formData.newPassword.length < 8) {
        newErrors.newPassword = 'Password must be at least 8 characters';
      }
      if (formData.newPassword !== formData.confirmPassword) {
        newErrors.confirmPassword = 'Passwords do not match';
      }
      if (formData.currentPassword === formData.newPassword) {
        newErrors.newPassword = 'New password must be different from current password';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validateForm()) return;

    try {
      setSaving(true);
      
      if (editMode && formData.name !== profile.name) {
        const response = await authService.updateProfile(formData.name.trim());
        if (response.data.success) {
          setProfile(response.data.user);
          toast.success('Profile updated successfully');
        } else {
          toast.error(response.data.error?.message || 'Failed to update profile');
          return;
        }
      }

      if (showPasswordSection) {
        const response = await authService.changePassword(formData.currentPassword, formData.newPassword);
        if (response.data.success) {
          toast.success('Password changed successfully. Please log in again.');
          setTimeout(() => logout(), 2000);
          return;
        } else {
          toast.error(response.data.error?.message || 'Failed to change password');
          return;
        }
      }

      setEditMode(false);
      setShowPasswordSection(false);
      setFormData(prev => ({
        ...prev,
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      }));
      
    } catch (error) {
      toast.error(error.response?.data?.error?.message || 'Operation failed');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setEditMode(false);
    setShowPasswordSection(false);
    setFormData({
      name: profile?.name || '',
      currentPassword: '',
      newPassword: '',
      confirmPassword: ''
    });
    setErrors({});
  };

  if (loading || !profile) {
    return <LoadingSpinner text="Loading your profile..." />;
  }

  return (
    <div className="profile-page">
      {/* Page Header */}
      <div className="page-header">
        <div className="d-flex justify-content-between align-items-center">
          <div>
            <h1 className="page-title">Profile Settings</h1>
            <p className="page-subtitle">Manage your account information and security settings</p>
          </div>
          {!editMode && !showPasswordSection && (
            <div className="d-flex gap-2">
              <button 
                className="btn btn-outline-primary"
                onClick={() => setEditMode(true)}
              >
                <i className="fas fa-edit"></i>
                Edit Profile
              </button>
              <button 
                className="btn btn-outline-primary"
                onClick={() => setShowPasswordSection(true)}
              >
                <i className="fas fa-key"></i>
                Change Password
              </button>
            </div>
          )}
          {(editMode || showPasswordSection) && (
            <div className="d-flex gap-2">
              <button 
                className="btn btn-primary"
                onClick={handleSave}
                disabled={saving}
              >
                <i className="fas fa-save"></i>
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
              <button 
                className="btn btn-outline-secondary"
                onClick={handleCancel}
                disabled={saving}
              >
                <i className="fas fa-times"></i>
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Profile Header Card */}
      <div className="profile-header-card">
        <div className="profile-cover"></div>
        <div className="profile-header-content">
          <div className="profile-avatar-large">
            {profile.name.charAt(0).toUpperCase()}
          </div>
          <div className="profile-header-info">
            {editMode ? (
              <div className="profile-edit-name-form">
                <input
                  type="text"
                  className={`form-control profile-name-input ${errors.name ? 'is-invalid' : ''}`}
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Enter your name"
                />
                {errors.name && <div className="invalid-feedback">{errors.name}</div>}
              </div>
            ) : (
              <h2 className="profile-display-name">{profile.name}</h2>
            )}
            
            <div className="profile-role-badge">
              {getRoleDisplayName(profile.role)}
            </div>
            
            <p className="profile-email">
              <i className="fas fa-envelope"></i>
              {profile.email}
            </p>
          </div>
        </div>
      </div>

      {/* Content Grid */}
      <div className="profile-content-grid">
        {/* Account Information */}
        <div className="profile-section">
          <div className="profile-section-header">
            <div className="profile-section-icon">
              <i className="fas fa-user-circle"></i>
            </div>
            <div>
              <h3 className="profile-section-title">Account Information</h3>
              <small className="text-muted">Your basic account details</small>
            </div>
          </div>
          <div className="profile-section-body">
            <div className="profile-info-row">
              <div className="profile-info-icon">
                <i className="fas fa-hashtag"></i>
              </div>
              <div className="profile-info-content">
                <span className="profile-info-label">User ID</span>
                <div className="profile-info-value">#{profile.id}</div>
              </div>
            </div>
            <div className="profile-info-row">
              <div className="profile-info-icon">
                <i className="fas fa-user"></i>
              </div>
              <div className="profile-info-content">
                <span className="profile-info-label">Full Name</span>
                <div className="profile-info-value">{profile.name}</div>
              </div>
            </div>
            <div className="profile-info-row">
              <div className="profile-info-icon">
                <i className="fas fa-envelope"></i>
              </div>
              <div className="profile-info-content">
                <span className="profile-info-label">Email Address</span>
                <div className="profile-info-value">{profile.email}</div>
              </div>
            </div>
            <div className="profile-info-row">
              <div className="profile-info-icon">
                <i className="fas fa-user-tag"></i>
              </div>
              <div className="profile-info-content">
                <span className="profile-info-label">Account Type</span>
                <div className="profile-info-value">{getRoleDisplayName(profile.role)}</div>
              </div>
            </div>
            <div className="profile-info-row">
              <div className="profile-info-icon">
                <i className="fas fa-calendar-plus"></i>
              </div>
              <div className="profile-info-content">
                <span className="profile-info-label">Member Since</span>
                <div className="profile-info-value">{formatDate(profile.created_at)}</div>
              </div>
            </div>
            <div className="profile-info-row">
              <div className="profile-info-icon">
                <i className="fas fa-sync-alt"></i>
              </div>
              <div className="profile-info-content">
                <span className="profile-info-label">Last Updated</span>
                <div className="profile-info-value">{formatDate(profile.updated_at)}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Security Settings */}
        <div className="profile-section">
          <div className="profile-section-header">
            <div className="profile-section-icon">
              <i className="fas fa-shield-alt"></i>
            </div>
            <div>
              <h3 className="profile-section-title">Security Settings</h3>
              <small className="text-muted">Manage your account security</small>
            </div>
          </div>
          <div className="profile-section-body">
            {showPasswordSection ? (
              <div className="profile-password-form">
                <div className="profile-form-group">
                  <label className="form-label">
                    <i className="fas fa-lock me-2"></i>
                    Current Password
                  </label>
                  <input
                    type="password"
                    className={`form-control ${errors.currentPassword ? 'is-invalid' : ''}`}
                    placeholder="Enter current password"
                    value={formData.currentPassword}
                    onChange={(e) => setFormData(prev => ({ ...prev, currentPassword: e.target.value }))}
                  />
                  {errors.currentPassword && <div className="invalid-feedback">{errors.currentPassword}</div>}
                </div>
                
                <div className="profile-form-group">
                  <label className="form-label">
                    <i className="fas fa-key me-2"></i>
                    New Password
                  </label>
                  <input
                    type="password"
                    className={`form-control ${errors.newPassword ? 'is-invalid' : ''}`}
                    placeholder="Enter new password (min 8 characters)"
                    value={formData.newPassword}
                    onChange={(e) => setFormData(prev => ({ ...prev, newPassword: e.target.value }))}
                  />
                  {errors.newPassword && <div className="invalid-feedback">{errors.newPassword}</div>}
                </div>
                
                <div className="profile-form-group">
                  <label className="form-label">
                    <i className="fas fa-check-circle me-2"></i>
                    Confirm Password
                  </label>
                  <input
                    type="password"
                    className={`form-control ${errors.confirmPassword ? 'is-invalid' : ''}`}
                    placeholder="Confirm new password"
                    value={formData.confirmPassword}
                    onChange={(e) => setFormData(prev => ({ ...prev, confirmPassword: e.target.value }))}
                  />
                  {errors.confirmPassword && <div className="invalid-feedback">{errors.confirmPassword}</div>}
                </div>
                
                <div className="profile-security-note">
                  <i className="fas fa-info-circle"></i>
                  <span>You will be logged out after changing your password and need to log in again.</span>
                </div>
              </div>
            ) : (
              <div>
                <div className="profile-info-row">
                  <div className="profile-info-icon">
                    <i className="fas fa-check-circle text-success"></i>
                  </div>
                  <div className="profile-info-content">
                    <span className="profile-info-label">Password Protection</span>
                    <div className="profile-info-value">Your account is secured with a strong password</div>
                  </div>
                </div>
                
                <div className="profile-info-row">
                  <div className="profile-info-icon">
                    <i className="fas fa-user-shield text-primary"></i>
                  </div>
                  <div className="profile-info-content">
                    <span className="profile-info-label">Access Level</span>
                    <div className="profile-info-value">{getRoleDisplayName(profile.role)} permissions</div>
                  </div>
                </div>
                
                <div className="profile-info-row">
                  <div className="profile-info-icon">
                    <i className="fas fa-history text-info"></i>
                  </div>
                  <div className="profile-info-content">
                    <span className="profile-info-label">Activity Tracking</span>
                    <div className="profile-info-value">All actions are securely logged</div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;