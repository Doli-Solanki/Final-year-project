import api from './api';

const authService = {
  // User registration
  register: (name, email, password, role = 'user') => {
    return api.post('/auth/register', {
      name,
      email,
      password,
      role
    });
  },

  // User login
  login: (email, password) => {
    return api.post('/auth/login', {
      email,
      password
    });
  },

  // Get user profile
  getProfile: () => {
    return api.get('/auth/profile');
  },

  // Update profile (name)
  updateProfile: (name) => {
    return api.put('/auth/profile', { name });
  },

  // Change password (requires current password for verification)
  changePassword: (currentPassword, newPassword) => {
    return api.post('/auth/profile/change-password', {
      current_password: currentPassword,
      new_password: newPassword
    });
  },

  // Logout (client-side only)
  logout: () => {
    localStorage.removeItem('token');
    return Promise.resolve();
  }
};

export default authService;