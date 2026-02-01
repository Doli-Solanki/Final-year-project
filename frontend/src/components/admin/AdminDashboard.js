import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Table, Badge, Button, Alert } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import adminService from '../../services/adminService';
import LoadingSpinner from '../shared/LoadingSpinner';
import ComplaintDetailsModal from '../shared/ComplaintDetailsModal';

const AdminDashboard = () => {
  const [statistics, setStatistics] = useState({
    total_complaints: 0,
    pending_complaints: 0,
    in_progress_complaints: 0,
    resolved_complaints: 0,
    closed_complaints: 0,
    total_users: 0,
    complaints_by_category: {},
    recent_complaints: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showViewModal, setShowViewModal] = useState(false);
  const [complaintToView, setComplaintToView] = useState(null);

  useEffect(() => {
    fetchStatistics();
  }, []);

  const fetchStatistics = async () => {
    try {
      setError('');
      const response = await adminService.getStatistics();
      
      if (response.data.success) {
        const stats = response.data.statistics || {};
        setStatistics({
          total_complaints: stats.total_complaints || 0,
          pending_complaints: stats.pending_complaints || 0,
          in_progress_complaints: stats.in_progress_complaints || 0,
          resolved_complaints: stats.resolved_complaints || 0,
          closed_complaints: stats.closed_complaints || 0,
          total_users: stats.total_users || 0,
          complaints_by_category: stats.complaints_by_category || {},
          recent_complaints: stats?.recent_complaints?.slice(0, 5) || []
        });
      } else {
        setError('Failed to load dashboard statistics');
        toast.error('Failed to load dashboard statistics');
      }
    } catch (error) {
      const errorMessage = 'Failed to load dashboard statistics';
      setError(errorMessage);
      toast.error(errorMessage);
      console.error('Admin dashboard error:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadgeVariant = (status) => {
    const variants = {
      pending: 'warning',
      in_progress: 'info',
      resolved: 'success',
      closed: 'secondary'
    };
    return variants[status] || 'secondary';
  };

  const getPriorityBadgeVariant = (priority) => {
    const variants = {
      low: 'success',
      medium: 'warning',
      high: 'danger'
    };
    return variants[priority] || 'secondary';
  };

  const handleStatusUpdate = async (complaintId, newStatus) => {
    try {
      const response = await adminService.updateComplaintStatus(complaintId, newStatus);
      if (response.data.success) {
        toast.success('Complaint status updated successfully');
        fetchStatistics(); // Refresh dashboard data
      } else {
        toast.error('Failed to update complaint status');
      }
    } catch (err) {
      toast.error('Failed to update complaint status');
    }
  };

  if (loading) {
    return <LoadingSpinner text="Loading admin dashboard..." />;
  }

  if (error) {
    return (
      <div>
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h1>Admin Dashboard</h1>
          <Button variant="outline-primary" onClick={fetchStatistics}>
            Retry
          </Button>
        </div>
        <Alert variant="danger">
          <Alert.Heading>Error Loading Dashboard</Alert.Heading>
          <p>{error}</p>
          <Button variant="outline-danger" onClick={fetchStatistics}>
            Try Again
          </Button>
        </Alert>
      </div>
    );
  }

  return (
    <div className="fade-in">
      {/* Page Header */}
      <div className="page-header">
        <div className="d-flex justify-content-between align-items-center">
          <div>
            <h1 className="page-title">
              <i className="fas fa-chart-line me-3"></i>
              Admin Dashboard
            </h1>
            <p className="page-subtitle">Monitor and manage all complaints across the system</p>
          </div>
          <Button as={Link} to="/admin/complaints" variant="primary" className="btn-lg">
            <i className="fas fa-cogs me-2"></i>
            Manage All Complaints
          </Button>
        </div>
      </div>

      {/* Statistics Cards */}
      <Row className="mb-4">
        <Col md={6} lg={3} className="mb-3">
          <Card className="stats-card h-100 hover-lift">
            <Card.Body className="text-center">
              <div className="d-flex align-items-center justify-content-between mb-3">
                <div className="stats-number">{statistics.total_complaints}</div>
                <i className="fas fa-clipboard-list fa-2x" style={{ opacity: 0.3 }}></i>
              </div>
              <div className="stats-label">Total Complaints</div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={6} lg={3} className="mb-3">
          <Card className="h-100 hover-lift" style={{ 
            background: 'linear-gradient(135deg, var(--status-pending) 0%, #d97706 100%)', 
            color: 'white',
            border: 'none'
          }}>
            <Card.Body className="text-center">
              <div className="d-flex align-items-center justify-content-between mb-3">
                <div className="stats-number">{statistics.pending_complaints}</div>
                <i className="fas fa-clock fa-2x" style={{ opacity: 0.3 }}></i>
              </div>
              <div className="stats-label">Pending</div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={6} lg={3} className="mb-3">
          <Card className="h-100 hover-lift" style={{ 
            background: 'linear-gradient(135deg, var(--status-progress) 0%, #1d4ed8 100%)', 
            color: 'white',
            border: 'none'
          }}>
            <Card.Body className="text-center">
              <div className="d-flex align-items-center justify-content-between mb-3">
                <div className="stats-number">{statistics.in_progress_complaints}</div>
                <i className="fas fa-spinner fa-2x" style={{ opacity: 0.3 }}></i>
              </div>
              <div className="stats-label">In Progress</div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={6} lg={3} className="mb-3">
          <Card className="h-100 hover-lift" style={{ 
            background: 'linear-gradient(135deg, var(--status-resolved) 0%, #059669 100%)', 
            color: 'white',
            border: 'none'
          }}>
            <Card.Body className="text-center">
              <div className="d-flex align-items-center justify-content-between mb-3">
                <div className="stats-number">{statistics.resolved_complaints + statistics.closed_complaints}</div>
                <i className="fas fa-check-circle fa-2x" style={{ opacity: 0.3 }}></i>
              </div>
              <div className="stats-label">Resolved</div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Row>
        {/* Category Statistics */}
        <Col lg={6} className="mb-4">
          <Card className="form-section h-100">
            <Card.Header>
              <div className="d-flex align-items-center">
                <div 
                  className="me-3"
                  style={{
                    width: '40px',
                    height: '40px',
                    background: 'linear-gradient(135deg, var(--accent-color) 0%, #0891b2 100%)',
                    borderRadius: '10px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'white'
                  }}
                >
                  <i className="fas fa-chart-pie"></i>
                </div>
                <div>
                  <h5 className="mb-1">Complaints by Category</h5>
                  <small className="text-muted">Distribution across different categories</small>
                </div>
              </div>
            </Card.Header>
            <Card.Body>
              {!statistics.complaints_by_category || Object.keys(statistics.complaints_by_category).length === 0 ? (
                <div className="text-center py-5">
                  <i className="fas fa-chart-pie fa-3x text-muted mb-3" style={{ opacity: 0.3 }}></i>
                  <p className="text-muted">No complaints data available</p>
                </div>
              ) : (
                <div className="table-responsive">
                  <Table size="sm">
                    <thead>
                      <tr>
                        <th>Category</th>
                        <th className="text-end">Count</th>
                        <th className="text-end">Percentage</th>
                      </tr>
                    </thead>
                    <tbody>
                      {Object.entries(statistics.complaints_by_category || {})
                        .sort(([,a], [,b]) => b - a)
                        .map(([category, count]) => {
                          const percentage = statistics.total_complaints > 0 
                            ? ((count / statistics.total_complaints) * 100).toFixed(1)
                            : 0;
                          return (
                            <tr key={category}>
                              <td>
                                <Badge bg="light" text="dark" className={`category-${category}`}>
                                  {category.charAt(0).toUpperCase() + category.slice(1)}
                                </Badge>
                              </td>
                              <td className="text-end font-weight-bold">{count}</td>
                              <td className="text-end">
                                <div className="d-flex align-items-center justify-content-end">
                                  <div 
                                    className="me-2"
                                    style={{
                                      width: `${percentage}%`,
                                      maxWidth: '60px',
                                      height: '4px',
                                      background: 'var(--primary-color)',
                                      borderRadius: '2px'
                                    }}
                                  ></div>
                                  {percentage}%
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                    </tbody>
                  </Table>
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>

        {/* System Statistics */}
        <Col lg={6} className="mb-4">
          <Card className="form-section h-100">
            <Card.Header>
              <div className="d-flex align-items-center">
                <div 
                  className="me-3"
                  style={{
                    width: '40px',
                    height: '40px',
                    background: 'linear-gradient(135deg, var(--primary-color) 0%, var(--primary-dark) 100%)',
                    borderRadius: '10px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'white'
                  }}
                >
                  <i className="fas fa-server"></i>
                </div>
                <div>
                  <h5 className="mb-1">System Overview</h5>
                  <small className="text-muted">Key metrics and performance indicators</small>
                </div>
              </div>
            </Card.Header>
            <Card.Body>
              <div className="d-flex justify-content-between align-items-center py-3 border-bottom">
                <div className="d-flex align-items-center">
                  <i className="fas fa-users text-primary me-3"></i>
                  <span>Total Users</span>
                </div>
                <Badge bg="info" className="fs-6 px-3 py-2">{statistics.total_users}</Badge>
              </div>
              <div className="d-flex justify-content-between align-items-center py-3 border-bottom">
                <div className="d-flex align-items-center">
                  <i className="fas fa-clock text-warning me-3"></i>
                  <span>Pending Complaints</span>
                </div>
                <Badge bg="warning" text="dark" className="fs-6 px-3 py-2">{statistics.pending_complaints}</Badge>
              </div>
              <div className="d-flex justify-content-between align-items-center py-3 border-bottom">
                <div className="d-flex align-items-center">
                  <i className="fas fa-spinner text-info me-3"></i>
                  <span>In Progress</span>
                </div>
                <Badge bg="info" className="fs-6 px-3 py-2">{statistics.in_progress_complaints}</Badge>
              </div>
              <div className="d-flex justify-content-between align-items-center py-3 border-bottom">
                <div className="d-flex align-items-center">
                  <i className="fas fa-check-circle text-success me-3"></i>
                  <span>Resolved</span>
                </div>
                <Badge bg="success" className="fs-6 px-3 py-2">{statistics.resolved_complaints}</Badge>
              </div>
              <div className="d-flex justify-content-between align-items-center py-3">
                <div className="d-flex align-items-center">
                  <i className="fas fa-times-circle text-secondary me-3"></i>
                  <span>Closed</span>
                </div>
                <Badge bg="secondary" className="fs-6 px-3 py-2">{statistics.closed_complaints}</Badge>
              </div>
              
              <div className="mt-4 pt-3 border-top">
                <div className="d-flex justify-content-between align-items-center">
                  <div className="d-flex align-items-center">
                    <i className="fas fa-chart-line text-primary me-3"></i>
                    <span><strong>Resolution Rate</strong></span>
                  </div>
                  <Badge bg="primary" className="fs-6 px-3 py-2">
                    {statistics.total_complaints > 0 
                      ? (((statistics.resolved_complaints + statistics.closed_complaints) / statistics.total_complaints) * 100).toFixed(1)
                      : 0
                    }%
                  </Badge>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Recent Complaints */}
      <Row>
        <Col>
          <Card className="form-section">
            <Card.Header className="d-flex justify-content-between align-items-center">
              <div>
                <h5 className="mb-1">Recent Complaints</h5>
                <small className="text-muted">Latest complaint submissions across the system</small>
              </div>
              <Button as={Link} to="/admin/complaints" variant="outline-primary" size="sm">
                <i className="fas fa-arrow-right me-1"></i>
                View All
              </Button>
            </Card.Header>
            <Card.Body>
              {!statistics.recent_complaints || statistics.recent_complaints.length === 0 ? (
                <div className="text-center py-5">
                  <div className="mb-4">
                    <i className="fas fa-clipboard-list fa-4x text-muted" style={{ opacity: 0.3 }}></i>
                  </div>
                  <h5 className="text-muted mb-3">No recent complaints</h5>
                  <p className="text-muted">New complaints will appear here as they are submitted</p>
                </div>
              ) : (
                <div className="table-responsive">
                  <Table hover>
                    <thead>
                      <tr>
                        <th>Sr.</th>
                        <th>Title</th>
                        <th>User</th>
                        <th>Category</th>
                        <th>Status</th>
                        <th>Priority</th>
                        <th>Created</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {statistics.recent_complaints.map((complaint,index) => (
                        <tr key={complaint.id} className="slide-in">
                          <td>
                          <small className="text-muted">{index+1}</small>
                          {/* #{complaint.id} */}
                        </td>
                          <td>
                            <div>
                              <strong className="text-dark">{complaint.title}</strong>
                              <br />
                              <small className="text-muted">
                                {complaint.description && complaint.description.length > 60 
                                  ? `${complaint.description.substring(0, 60)}...`
                                  : complaint.description
                                }
                              </small>
                            </div>
                          </td>
                          <td>
                            <div className="d-flex align-items-center">
                              <div 
                                className="me-2"
                                style={{
                                  width: '24px',
                                  height: '24px',
                                  background: 'linear-gradient(135deg, var(--primary-color) 0%, var(--accent-color) 100%)',
                                  borderRadius: '50%',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  color: 'white',
                                  fontSize: '0.75rem',
                                  fontWeight: 'bold'
                                }}
                              >
                                {(complaint.user_name || 'U').charAt(0).toUpperCase()}
                              </div>
                              <small>
                                <strong>{complaint.user_name || 'Unknown User'}</strong>
                                <br />
                                <span className="text-muted">ID: {complaint.user_id}</span>
                              </small>
                            </div>
                          </td>
                          <td>
                            <Badge bg="light" text="dark" className={`category-${complaint.category}`}>
                              {complaint.category}
                            </Badge>
                          </td>
                          <td>
                            <Badge bg={getStatusBadgeVariant(complaint.status)}>
                              {complaint.status.replace('_', ' ').toUpperCase()}
                            </Badge>
                          </td>
                          <td>
                            <Badge bg={getPriorityBadgeVariant(complaint.priority)}>
                              {complaint.priority.toUpperCase()}
                            </Badge>
                          </td>
                          <td>
                            <small className="text-muted">
                              {new Date(complaint.created_at).toLocaleDateString()}
                              <br />
                              <span style={{ fontSize: '0.75rem' }}>
                                {new Date(complaint.created_at).toLocaleTimeString()}
                              </span>
                            </small>
                          </td>
                          <td>
                            <div className="d-flex gap-2">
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
                  </Table>
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <ComplaintDetailsModal
        show={showViewModal}
        onHide={() => setShowViewModal(false)}
        complaint={complaintToView}
      />
    </div>
  );
};

export default AdminDashboard;