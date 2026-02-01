import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../../contexts/AuthContext';
import complaintService from '../../services/complaintService';
import adminService from '../../services/adminService';
import LoadingSpinner from '../shared/LoadingSpinner';
import ComplaintDetailsModal from '../shared/ComplaintDetailsModal';

const StaffDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    in_progress: 0,
    resolved: 0,
    closed: 0
  });
  const [recentComplaints, setRecentComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showViewModal, setShowViewModal] = useState(false);
  const [complaintToView, setComplaintToView] = useState(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      // Use statistics endpoint for full counts (getAllComplaints is paginated and returns only 10)
      const response = await adminService.getStatistics();

      if (response.data.success) {
        const statsData = response.data.statistics;

        setStats({
          total: statsData.total_complaints,
          pending: statsData.pending_complaints,
          in_progress: statsData.in_progress_complaints,
          resolved: statsData.resolved_complaints,
          closed: statsData.closed_complaints
        });
        // recent_complaints from API (last 10); show first 5 in queue or use all 10
        setRecentComplaints(statsData.recent_complaints?.slice(0, 5) || []);
      }
    } catch (error) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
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

  const handleStatusUpdate = async (complaintId, newStatus) => {
    try {
      const response = await complaintService.updateComplaintStatus(complaintId, newStatus);
      if (response.data.success) {
        toast.success('Complaint status updated successfully');
        fetchDashboardData(); // Refresh data
      } else {
        toast.error('Failed to update complaint status');
      }
    } catch (error) {
      toast.error('Failed to update complaint status');
    }
  };

  if (loading) {
    return <LoadingSpinner text="Loading staff dashboard..." />;
  }

  return (
    <div>
      {/* Page Header */}
      <div className="page-header">
        <div className="d-flex justify-content-between align-items-center">
          <div>
            <h1 className="page-title">Staff Dashboard - {user.name}</h1>
            <p className="page-subtitle">Manage and process citizen complaints</p>
          </div>
          <div className="d-flex gap-sm">
            <Link to="/admin/complaints" className="btn btn-primary">
              <i className="fas fa-list"></i>
              All Complaints
            </Link>
          </div>
        </div>
      </div>

      {/* Statistics */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-number">{stats.total}</div>
          <div className="stat-label">Total Complaints</div>
        </div>
        <div className="stat-card pending">
          <div className="stat-number">{stats.pending}</div>
          <div className="stat-label">Pending Review</div>
        </div>
        <div className="stat-card progress">
          <div className="stat-number">{stats.in_progress}</div>
          <div className="stat-label">In Progress</div>
        </div>
        <div className="stat-card resolved">
          <div className="stat-number">{stats.resolved + stats.closed}</div>
          <div className="stat-label">Resolved</div>
        </div>
      </div>

      {/* Recent Complaints for Processing */}
      <div className="card">
        <div className="card-header">
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <h3 className="card-title">Complaints Queue</h3>
              <p className="text-muted text-sm mb-0">Recent complaints requiring attention</p>
            </div>
            <Link to="/admin/complaints" className="btn btn-outline-primary btn-sm">
              View All
            </Link>
          </div>
        </div>
        <div className="card-body">
          {recentComplaints.length === 0 ? (
            <div className="text-center" style={{ padding: '2rem' }}>
              <i className="fas fa-clipboard-check text-muted" style={{ fontSize: '3rem', opacity: 0.3 }}></i>
              <h4 className="text-muted" style={{ marginTop: '1rem' }}>No complaints to process</h4>
              <p className="text-muted">All complaints are up to date</p>
            </div>
          ) : (
            <div className="table-container">
              <div className="table-wrapper">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Sr.</th>
                      <th>Title</th>
                      <th>Citizen</th>
                      <th>Category</th>
                      <th>Status</th>
                      <th>Priority</th>
                      <th>Created</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentComplaints.map((complaint, index) => (
                      <tr key={complaint.id}>
                        <td>
                          <span className="fw-medium">{index+1}</span> 
                          {/* #{complaint.id} */}
                        </td>
                        <td>
                          <div>
                            <div className="fw-medium">{complaint.title}</div>
                            <div className="text-muted text-sm">
                              {complaint.description.length > 40 
                                ? `${complaint.description.substring(0, 40)}...`
                                : complaint.description
                              }
                            </div>
                          </div>
                        </td>
                        <td>
                          <div className="text-sm">
                            <div className="fw-medium">{complaint.user?.name || 'Unknown'}</div>
                            <div className="text-muted">{complaint.user?.email || 'N/A'}</div>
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
                          <div className="d-flex  gap-2">
                            {complaint.status === 'pending' && (
                              <button
                                className="btn btn-outline-primary btn-sm"
                                onClick={() => handleStatusUpdate(complaint.id, 'in_progress')}
                                title="Start Processing"
                              >
                                <i className="fas fa-play"></i>
                              </button>
                            )}
                            {complaint.status === 'in_progress' && (
                              <button
                                className="btn btn-outline-primary btn-sm"
                                onClick={() => handleStatusUpdate(complaint.id, 'resolved')}
                                title="Mark Resolved"
                              >
                                <i className="fas fa-check"></i>
                              </button>
                            )}
                            <button
                              type="button"
                              className="btn btn-outline-primary btn-sm"
                              title="View Details"
                              onClick={() => {
                                setComplaintToView(complaint);
                                setShowViewModal(true);
                              }}
                            >
                              <i className="fas fa-eye"></i>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>

      <ComplaintDetailsModal
        show={showViewModal}
        onHide={() => setShowViewModal(false)}
        complaint={complaintToView}
      />
    </div>
  );
};

export default StaffDashboard;