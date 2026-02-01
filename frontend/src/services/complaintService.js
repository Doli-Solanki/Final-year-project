import api from './api';

const complaintService = {
  // Get user's complaints with optional filtering
  getComplaints: (filters = {}) => {
    const params = new URLSearchParams();
    
    if (filters.status) params.append('status', filters.status);
    if (filters.category) params.append('category', filters.category);
    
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