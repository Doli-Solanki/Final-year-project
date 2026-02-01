import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../../contexts/AuthContext';
import complaintService from '../../services/complaintService';
import LoadingSpinner from '../shared/LoadingSpinner';

const Dashboard = () => {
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

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await complaintService.getComplaints();
      
      if (response.data.success) {
        const complaints = response.data.complaints;
        
        const newStats = {
          total: complaints.length,
          pending: complaints.filter(c => c.status === 'pending').length,
          in_progress: complaints.filter(c => c.status === 'in_progress').length,
          resolved: complaints.filter(c => c.status === 'resolved').length,
          closed: complaints.filter(c => c.status === 'closed').length
        };
        
        setStats(newStats);
        setRecentComplaints(complaints.slice(0, 5));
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

  if (loading) {
    return <LoadingSpinner text="Loading dashboard..." />;
  }

  return (
    <div>
      {/* Page Header */}
      <div className="page-header">
        <div className="d-flex justify-content-between align-items-center">
          <div>
            <h1 className="page-title">Welcome back, {user.name}</h1>
            <p className="page-subtitle">Here's what's happening with your complaints</p>
          </div>
          <Link to="/complaints/new" className="btn btn-primary">
            <i className="fas fa-plus"></i>
            New Complaint
          </Link>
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
          <div className="stat-label">Pending</div>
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

      {/* Recent Complaints */}
      <div className="card">
        <div className="card-header">
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <h3 className="card-title">Recent Complaints</h3>
              <p className="text-muted text-sm mb-0">Your latest submissions</p>
            </div>
            <Link to="/complaints" className="btn btn-outline-primary btn-sm">
              View All
            </Link>
          </div>
        </div>
        <div className="card-body">
          {recentComplaints.length === 0 ? (
            <div className="text-center" style={{ padding: '2rem' }}>
              <i className="fas fa-clipboard-list text-muted" style={{ fontSize: '3rem', opacity: 0.3 }}></i>
              <h4 className="text-muted" style={{ marginTop: '1rem' }}>No complaints yet</h4>
              <p className="text-muted">Create your first complaint to get started</p>
              <Link to="/complaints/new" className="btn btn-primary">
                Create Complaint
              </Link>
            </div>
          ) : (
            <div className="table-container">
              <div className="table-wrapper">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Title</th>
                      <th>Category</th>
                      <th>Status</th>
                      <th>Priority</th>
                      <th>Created</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentComplaints.map((complaint) => (
                      <tr key={complaint.id}>
                        <td>
                          <div>
                            <div className="fw-medium">{complaint.title}</div>
                            <div className="text-muted text-sm">
                              {complaint.description.length > 50 
                                ? `${complaint.description.substring(0, 50)}...`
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
                          <Link
                            to="/complaints"
                            className="btn btn-outline-primary btn-sm"
                          >
                            View
                          </Link>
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
    </div>
  );
};

export default Dashboard;