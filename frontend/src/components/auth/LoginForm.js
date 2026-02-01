import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { toast } from 'react-toastify';

const REMEMBERED_EMAIL_KEY = 'complaintHub_remembered_email';

const LoginForm = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [rememberMe, setRememberMe] = useState(false);

  // Load remembered email on mount
  useEffect(() => {
    const savedEmail = localStorage.getItem(REMEMBERED_EMAIL_KEY);
    if (savedEmail) {
      setFormData(prev => ({ ...prev, email: savedEmail }));
      setRememberMe(true);
    }
  }, []);
  
  const { login } = useAuth();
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
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const result = await login(formData.email, formData.password);
      
      if (result.success) {
        // Save or clear remembered email
        if (rememberMe) {
          localStorage.setItem(REMEMBERED_EMAIL_KEY, formData.email);
        } else {
          localStorage.removeItem(REMEMBERED_EMAIL_KEY);
        }
        toast.success('Login successful!');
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
                <h2>Holla,<br />Welcome Back</h2>
                <p>Hey, welcome back to your special place</p>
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
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="stanley@gmail.com"
                    required
                  />
                  <i className="fas fa-envelope input-icon"></i>
                </div>

                <div className="auth-form-group">
                  <input
                    type="password"
                    id="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="••••••••••••"
                    required
                  />
                  <i className="fas fa-lock input-icon"></i>
                </div>

                <div className="d-flex justify-content-between align-items-center" style={{ margin: '1rem 0' }}>
                  <div className="checkbox-container">
                    <input
                      type="checkbox"
                      id="rememberMe"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                    />
                    <label htmlFor="rememberMe">Remember me</label>
                  </div>
                  <div className="forgot-password">
                    <a href="#forgot">Forgot Password?</a>
                  </div>
                </div>

                <button
                  type="submit"
                  className="auth-btn"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      Signing In
                      <div className="loading-dots" style={{ marginLeft: '0.5rem' }}>
                        <span></span>
                        <span></span>
                        <span></span>
                      </div>
                    </>
                  ) : (
                    'Sign In'
                  )}
                </button>
              </form>

              <div className="auth-link">
                <p>
                  Don't have an account? <Link to="/register">Sign Up</Link>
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
                  <i className="fas fa-fingerprint"></i>
                </div>
                <div className="auth-security-elements">
                  <i className="fas fa-lock" style={{ color: 'white', fontSize: '20px' }}></i>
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

export default LoginForm;