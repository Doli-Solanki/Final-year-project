import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { toast } from 'react-toastify';

const RegisterForm = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'user'
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [validationErrors, setValidationErrors] = useState({});
  
  const { register } = useAuth();
  const navigate = useNavigate();

  const getDashboardPath = (role) => {
    switch (role) {
      case 'admin': return '/admin';
      case 'staff': return '/staff';
      default: return '/dashboard';
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    
    // Clear errors when user starts typing
    if (error) setError('');
    if (validationErrors[e.target.name]) {
      setValidationErrors({
        ...validationErrors,
        [e.target.name]: ''
      });
    }
  };

  const validateForm = () => {
    const errors = {};

    if (!formData.name.trim() || formData.name.trim().length < 2) {
      errors.name = 'Name must be at least 2 characters long';
    }

    if (!formData.email.trim()) {
      errors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      errors.email = 'Email format is invalid';
    }

    if (!formData.password) {
      errors.password = 'Password is required';
    } else if (formData.password.length < 8) {
      errors.password = 'Password must be at least 8 characters long';
    }

    if (formData.password !== formData.confirmPassword) {
      errors.confirmPassword = 'Passwords do not match';
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    setError('');

    try {
      const result = await register(
        formData.name.trim(),
        formData.email.trim(),
        formData.password,
        formData.role
      );
      
      if (result.success) {
        toast.success('Registration successful!');
        const path = getDashboardPath(result.user?.role || 'user');
        navigate(path);
      } else {
        setError(result.error);
      }
    } catch (err) {
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-layout">
      <div className="auth-container">
        {/* Left Side - Form */}
        <div className="auth-left">
          <div className="auth-form-container">
            <div className="auth-brand">
              <div className="auth-brand-logo">
                <div className="auth-logo">C</div>
                <span className="auth-brand-name">ComplaintHub</span>
              </div>
              
              <div className="auth-form-header">
                <h2>Create Your<br />Account</h2>
                <p>Join our platform to manage complaints efficiently</p>
              </div>

              {error && (
                <div className="auth-alert error">
                  <i className="fas fa-exclamation-circle" style={{ marginRight: '0.5rem' }}></i>
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="auth-form">
                <div className="auth-form-group">
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Full Name"
                    required
                    style={{ borderColor: validationErrors.name ? '#dc3545' : '' }}
                  />
                  <i className="fas fa-user input-icon"></i>
                  {validationErrors.name && (
                    <div style={{ color: '#dc3545', fontSize: '0.8rem', marginTop: '0.25rem' }}>
                      {validationErrors.name}
                    </div>
                  )}
                </div>

                <div className="auth-form-group">
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="Email Address"
                    required
                    style={{ borderColor: validationErrors.email ? '#dc3545' : '' }}
                  />
                  <i className="fas fa-envelope input-icon"></i>
                  {validationErrors.email && (
                    <div style={{ color: '#dc3545', fontSize: '0.8rem', marginTop: '0.25rem' }}>
                      {validationErrors.email}
                    </div>
                  )}
                </div>

                <div className="auth-form-group">
                  <input
                    type="password"
                    id="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Password"
                    required
                    style={{ borderColor: validationErrors.password ? '#dc3545' : '' }}
                  />
                  <i className="fas fa-lock input-icon"></i>
                  {validationErrors.password && (
                    <div style={{ color: '#dc3545', fontSize: '0.8rem', marginTop: '0.25rem' }}>
                      {validationErrors.password}
                    </div>
                  )}
                </div>

                <div className="auth-form-group">
                  <input
                    type="password"
                    id="confirmPassword"
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    placeholder="Confirm Password"
                    required
                    style={{ borderColor: validationErrors.confirmPassword ? '#dc3545' : '' }}
                  />
                  <i className="fas fa-lock input-icon"></i>
                  {validationErrors.confirmPassword && (
                    <div style={{ color: '#dc3545', fontSize: '0.8rem', marginTop: '0.25rem' }}>
                      {validationErrors.confirmPassword}
                    </div>
                  )}
                </div>

                <div className="auth-form-group">
                  <select
                    id="role"
                    name="role"
                    value={formData.role}
                    onChange={handleChange}
                  >
                    <option value="user">User (Citizen)</option>
                    <option value="staff">Staff (Operator)</option>
                    <option value="admin">Admin (Manager)</option>
                  </select>
                  <i className="fas fa-user-tag input-icon"></i>
                </div>

                <button
                  type="submit"
                  className="auth-btn"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      Creating Account
                      <div className="loading-dots" style={{ marginLeft: '0.5rem' }}>
                        <span></span>
                        <span></span>
                        <span></span>
                      </div>
                    </>
                  ) : (
                    'Create Account'
                  )}
                </button>
              </form>

              <div className="auth-link">
                <p>
                  Already have an account? <Link to="/login">Sign In</Link>
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side - Illustration */}
        <div className="auth-right">
          <div className="auth-illustration">
            <div className="auth-illustration-content">
              <div className="auth-phone">
                <div className="auth-phone-screen">
                  <i className="fas fa-user-plus"></i>
                </div>
                <div className="auth-security-elements">
                  <i className="fas fa-shield-alt" style={{ color: 'white', fontSize: '20px' }}></i>
                </div>
                <div className="auth-checkmark">
                  <i className="fas fa-check"></i>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterForm;