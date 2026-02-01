import api from './api';

const adminService = {
  // Get all complaints with optional filtering and pagination
  getAllComplaints: (filters = {}, pagination = {}) => {
    const params = new URLSearchParams();
    
    // Add filters
    if (filters.status) params.append('status', filters.status);
    if (filters.category) params.append('category', filters.category);
    if (filters.user_id) params.append('user_id', filters.user_id);
    
    // Add pagination
    if (pagination.page) params.append('page', pagination.page);
    if (pagination.per_page) params.append('per_page', pagination.per_page);
    
    const queryString = params.toString();
    const url = queryString ? `/admin/complaints?${queryString}` : '/admin/complaints';
    
    return api.get(url);
  },

  // Update complaint status (admin only)
  updateComplaintStatus: (id, status) => {
    return api.put(`/admin/complaints/${id}`, { status });
  },

  // Get dashboard statistics
  getStatistics: () => {
    return api.get('/admin/statistics');
  },

  // User Management (with optional pagination and filters)
  getUsers: (pagination = {}, filters = {}) => {
    const params = new URLSearchParams();
    if (pagination.page) params.append('page', pagination.page);
    if (pagination.per_page) params.append('per_page', pagination.per_page);
    if (filters.role) params.append('role', filters.role);
    const queryString = params.toString();
    const url = queryString ? `/admin/users?${queryString}` : '/admin/users';
    return api.get(url);
  },

  createUser: (userData) => {
    return api.post('/admin/users', userData);
  },

  updateUser: (id, userData) => {
    return api.put(`/admin/users/${id}`, userData);
  },

  deleteUser: (id) => {
    return api.delete(`/admin/users/${id}`);
  },

  // Legacy method for backward compatibility
  getAllUsers: () => {
    return api.get('/admin/users');
  }
};

export default adminService;