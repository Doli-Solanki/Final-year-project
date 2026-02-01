import api from './api';

const complaintService = {
  // Get complaint count statistics for current user (for dashboard)
  getComplaintStats: () => api.get('/complaints/stats'),

  // Get user's complaints with optional filtering and pagination
  getComplaints: (filters = {}, pagination = {}) => {
    const params = new URLSearchParams();
    
    if (filters.status) params.append('status', filters.status);
    if (filters.category) params.append('category', filters.category);
    if (pagination.page) params.append('page', pagination.page);
    if (pagination.per_page) params.append('per_page', pagination.per_page);
    
    const queryString = params.toString();
    const url = queryString ? `/complaints?${queryString}` : '/complaints';
    
    return api.get(url);
  },

  // Get all complaints (for staff/admin)
  getAllComplaints: (filters = {}) => {
    const params = new URLSearchParams();
    
    if (filters.status) params.append('status', filters.status);
    if (filters.category) params.append('category', filters.category);
    if (filters.page) params.append('page', filters.page);
    if (filters.per_page) params.append('per_page', filters.per_page);
    
    const queryString = params.toString();
    const url = queryString ? `/admin/complaints?${queryString}` : '/admin/complaints';
    
    return api.get(url);
  },

  // Update complaint status (for staff/admin)
  updateComplaintStatus: (id, status) => {
    return api.put(`/admin/complaints/${id}`, { status });
  },

  // Get a specific complaint
  getComplaint: (id) => {
    return api.get(`/complaints/${id}`);
  },

  // Create a new complaint
  createComplaint: (complaintData) => {
    return api.post('/complaints', complaintData);
  },

  // Update a complaint
  updateComplaint: (id, complaintData) => {
    return api.put(`/complaints/${id}`, complaintData);
  },

  // Delete a complaint
  deleteComplaint: (id) => {
    return api.delete(`/complaints/${id}`);
  }
};

export default complaintService;