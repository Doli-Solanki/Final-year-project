import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import complaintService from '../../services/complaintService';
import LoadingSpinner from '../shared/LoadingSpinner';

const ComplaintList = () => {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    status: '',
    category: ''
  });
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [complaintToDelete, setComplaintToDelete] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const categories = [
    'technical',
    'billing',
    'service',
    'product',
    'support',
    'other'
  ];

  const statuses = [
    'pending',
    'in_progress',
    'resolved',
    'closed'
  ];

  useEffect(() => {
    fetchComplaints();
  }, [filters]);

  const fetchComplaints = async () => {
    try {
      setLoading(true);
      const response = await complaintService.getComplaints(filters);
      
      if (response.data.success) {
        setComplaints(response.data.complaints);
      } else {
        toast.error('Failed to load complaints');
      }
    } catch (error) {
      toast.error('Failed to load complaints');
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const clearFilters = () => {
    setFilters({
      status: '',
      category: ''
    });
  };

  const handleDeleteClick = (complaint) => {
    setComplaintToDelete(complaint);
    setShowDeleteModal(true);
  };

  const handleDeleteConfirm = async () => {
    if (!complaintToDelete) return;

    setDeleteLoading(true);
    try {
      const response = await complaintService.deleteComplaint(complaintToDelete.id);
      
      if (response.data.success) {
        toast.success('Complaint deleted successfully');
        setComplaints(prev => prev.filter(c => c.id !== complaintToDelete.id));
        setShowDeleteModal(false);
        setComplaintToDelete(null);
      } else {
        toast.error(response.data.message || 'Failed to delete complaint');
      }
    } catch (error) {
      toast.error('Failed to delete complaint');
    } finally {
      setDeleteLoading(false);
    }
  };

  const getStatusBadgeClass = (status) => {
    const classes = {
      pending: 'badge-pending',
      in_progress: 'badge-progress',
      resolved: 'badge-resolved',
      closed: 'badge-closed'
    };
    return classes[status] || 'badge-closed';
  };

  const getPriorityBadgeClass = (priority) => {
    const classes = {
      low: 'badge-low',
      medium: 'badge-medium',
      high: 'badge-high'
    };
    return classes[priority] || 'badge-medium';
  };

  const canEdit = (complaint) => {
    return complaint.status === 'pending' || complaint.status === 'in_progress';
  };

  const canDelete = (complaint) => {
    return complaint.status === 'pending';
  };

  if (loading) {
    return <LoadingSpinner text="Loading complaints..." />;
  }

  return (
    <div>
      {/* Page Header */}
      <div className="page-header">
        <div className="d-flex justify-content-between align-items-center">
          <div>
            <h1 className="page-title">My Complaints</h1>
            <p className="page-subtitle">Manage and track your complaint submissions</p>
          </div>
          <Link to="/complaints/new" className="btn btn-primary">
            <i className="fas fa-plus"></i>
            New Complaint
          </Link>
        </div>
      </div>

      {/* Complaints Table */}
      <div className="table-container">
        <div className="table-header">
          <div className="d-flex justify-content-between align-items-center mb-md">
            <div>
              <h3 className="card-title">All Complaints ({complaints.length})</h3>
              <p className="text-muted text-sm mb-0">Filter and manage your complaints</p>
            </div>
          </div>
          
          {/* Filters */}
          <div className="table-filters">
            <div className="filter-group">
              <label className="filter-label">Status</label>
              <select
                name="status"
                value={filters.status}
                onChange={handleFilterChange}
                className="form-select"
              >
                <option value="">All Statuses</option>
                {statuses.map(status => (
                  <option key={status} value={status}>
                    {status.replace('_', ' ').toUpperCase()}
                  </option>
                ))}
              </select>
            </div>
            
            <div className="filter-group">
              <label className="filter-label">Category</label>
              <select
                name="category"
                value={filters.category}
                onChange={handleFilterChange}
                className="form-select"
              >
                <option value="">All Categories</option>
                {categories.map(category => (
                  <option key={category} value={category}>
                    {category.charAt(0).toUpperCase() + category.slice(1)}
                  </option>
                ))}
              </select>
            </div>
            
            <div className="filter-group">
              <label className="filter-label">&nbsp;</label>
              <button onClick={clearFilters} className="btn btn-outline-primary btn-sm">
                Clear Filters
              </button>
            </div>
          </div>
        </div>

        {complaints.length === 0 ? (
          <div className="card-body text-center" style={{ padding: '3rem' }}>
            <i className="fas fa-clipboard-list text-muted" style={{ fontSize: '3rem', opacity: 0.3 }}></i>
            <h4 className="text-muted" style={{ marginTop: '1rem' }}>No complaints found</h4>
            <p className="text-muted">
              {Object.values(filters).some(f => f) 
                ? 'Try adjusting your filters or create a new complaint.'
                : 'You haven\'t created any complaints yet.'
              }
            </p>
            <Link to="/complaints/new" className="btn btn-primary">
              Create New Complaint
            </Link>
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Status</th>
                  <th>Priority</th>
                  <th>Created</th>
                  <th>Updated</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {complaints.map((complaint) => (
                  <tr key={complaint.id}>
                    <td>
                      <div>
                        <div className="fw-medium">{complaint.title}</div>
                        <div className="text-muted text-sm">
                          {complaint.description.length > 80 
                            ? `${complaint.description.substring(0, 80)}...`
                            : complaint.description
                          }
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className={`badge badge-${complaint.category}`}>
                        {complaint.category}
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${getStatusBadgeClass(complaint.status)}`}>
                        {complaint.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${getPriorityBadgeClass(complaint.priority)}`}>
                        {complaint.priority}
                      </span>
                    </td>
                    <td>
                      <div className="text-sm text-muted">
                        {new Date(complaint.created_at).toLocaleDateString()}
                      </div>
                    </td>
                    <td>
                      <div className="text-sm text-muted">
                        {new Date(complaint.updated_at).toLocaleDateString()}
                      </div>
                    </td>
                    <td>
                      <div className="d-flex gap-sm">
                        {canEdit(complaint) && (
                          <Link
                            to={`/complaints/edit/${complaint.id}`}
                            className="btn btn-outline-primary btn-sm"
                          >
                            Edit
                          </Link>
                        )}
                        {canDelete(complaint) && (
                          <button
                            onClick={() => handleDeleteClick(complaint)}
                            className="btn btn-outline-primary btn-sm"
                            style={{ color: '#dc3545', borderColor: '#dc3545' }}
                          >
                            Delete
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="modal" style={{ display: 'block', background: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5>Confirm Delete</h5>
              </div>
              <div className="modal-body">
                <div className="alert alert-warning">
                  <strong>Warning:</strong> This action cannot be undone.
                </div>
                <p>Are you sure you want to delete this complaint?</p>
                {complaintToDelete && (
                  <div style={{ background: '#f8f9fa', padding: '1rem', borderRadius: '0.5rem' }}>
                    <strong>{complaintToDelete.title}</strong>
                    <br />
                    <small className="text-muted">{complaintToDelete.description}</small>
                  </div>
                )}
              </div>
              <div className="modal-footer">
                <button 
                  onClick={() => setShowDeleteModal(false)}
                  className="btn btn-outline-primary"
                  disabled={deleteLoading}
                >
                  Cancel
                </button>
                <button 
                  onClick={handleDeleteConfirm}
                  className="btn btn-primary"
                  style={{ background: '#dc3545', borderColor: '#dc3545' }}
                  disabled={deleteLoading}
                >
                  {deleteLoading ? 'Deleting...' : 'Delete Complaint'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ComplaintList;