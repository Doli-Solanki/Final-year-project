import React, { useState, useEffect } from 'react';
import { Card, Button, Table, Badge, Form, Row, Col, Modal, Alert, Pagination } from 'react-bootstrap';
import { toast } from 'react-toastify';
import adminService from '../../services/adminService';
import LoadingSpinner from '../shared/LoadingSpinner';
import ComplaintDetailsModal from '../shared/ComplaintDetailsModal';

const AllComplaintsList = () => {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    status: '',
    category: '',
    user_id: ''
  });
  const [pagination, setPagination] = useState({
    page: 1,
    per_page: 10,
    total: 0,
    total_pages: 0
  });
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [newStatus, setNewStatus] = useState('');
  const [statusUpdateLoading, setStatusUpdateLoading] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [complaintToView, setComplaintToView] = useState(null);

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
  }, [filters, pagination.page, pagination.per_page]);


  const fetchComplaints = async () => {
    try {
      setLoading(true);
      const response = await adminService.getAllComplaints(filters, {
        page: pagination.page,
        per_page: pagination.per_page
      });
      
      if (response.data.success) {
        setComplaints(response.data.complaints);
        setPagination(prev => ({
          ...prev,
          total: response.data.pagination.total,
          total_pages: response.data.pagination.pages || response.data.pagination.total_pages
        }));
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
    setPagination(prev => ({ ...prev, page: 1 })); // Reset to first page when filtering
  };

  const clearFilters = () => {
    setFilters({
      status: '',
      category: '',
      user_id: ''
    });
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  const handleStatusUpdateClick = (complaint) => {
    setSelectedComplaint(complaint);
    setNewStatus(complaint.status);
    setShowStatusModal(true);
  };

  const handleViewClick = (complaint) => {
    setComplaintToView(complaint);
    setShowViewModal(true);
  };

  const handleStatusUpdate = async () => {
    if (!selectedComplaint || !newStatus) return;

    setStatusUpdateLoading(true);
    try {
      const response = await adminService.updateComplaintStatus(selectedComplaint.id, newStatus);
      
      if (response.data.success) {
        toast.success('Complaint status updated successfully');
        
        // Update the complaint in the list
        setComplaints(prev => prev.map(complaint => 
          complaint.id === selectedComplaint.id 
            ? { ...complaint, status: newStatus, updated_at: new Date().toISOString() }
            : complaint
        ));
        
        setShowStatusModal(false);
        setSelectedComplaint(null);
        setNewStatus('');
      } else {
        toast.error(response.data.message || 'Failed to update complaint status');
      }
    } catch (error) {
      toast.error('Failed to update complaint status');
    } finally {
      setStatusUpdateLoading(false);
    }
  };

  const handlePageChange = (page) => {
    setPagination(prev => ({ ...prev, page }));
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

  if (loading && pagination.page === 1) {
    return <LoadingSpinner text="Loading complaints..." />;
  }

  return (
    <div className="all-complaints-fixed-layout">
      <div className="d-flex justify-content-between align-items-center mb-4 all-complaints-header">
        <h1>All Complaints Management</h1>
        <div className="d-flex gap-2">
          <Button variant="outline-primary" onClick={fetchComplaints}>
            Refresh
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card className="mb-4 all-complaints-filters">
        <Card.Body>
          <Row className="align-items-end">
            <Col md={3}>
              <Form.Group>
                <Form.Label>Filter by Status</Form.Label>
                <Form.Select
                  name="status"
                  value={filters.status}
                  onChange={handleFilterChange}
                >
                  <option value="">All Statuses</option>
                  {statuses.map(status => (
                    <option key={status} value={status}>
                      {status.replace('_', ' ').toUpperCase()}
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={3}>
              <Form.Group>
                <Form.Label>Filter by Category</Form.Label>
                <Form.Select
                  name="category"
                  value={filters.category}
                  onChange={handleFilterChange}
                >
                  <option value="">All Categories</option>
                  {categories.map(category => (
                    <option key={category} value={category}>
                      {category.charAt(0).toUpperCase() + category.slice(1)}
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={3}>
              <Form.Group>
                <Form.Label>User ID</Form.Label>
                <Form.Control
                  type="text"
                  name="user_id"
                  value={filters.user_id}
                  onChange={handleFilterChange}
                  placeholder="Filter by user ID"
                />
              </Form.Group>
            </Col>
            <Col md={3}>
              <Button variant="outline-secondary" onClick={clearFilters}>
                Clear Filters
              </Button>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* Complaints List */}
      <Card className="form-section all-complaints-card flex-grow-1 d-flex flex-column min-h-0">
        <Card.Header className="d-flex justify-content-between align-items-center flex-shrink-0">
          <h4>
            All Complaints 
            {pagination.total > 0 && (
              <small className="text-muted ms-2">
                ({pagination.total} total, showing page {pagination.page} of {pagination.total_pages})
              </small>
            )}
          </h4>
          <div className="d-flex align-items-center gap-2">
            <Form.Select
              size="sm"
              value={pagination.per_page}
              onChange={(e) => setPagination(prev => ({ ...prev, per_page: parseInt(e.target.value), page: 1 }))}
              style={{ width: 'auto' }}
            >
              <option value={5}>5 per page</option>
              <option value={10}>10 per page</option>
              <option value={25}>25 per page</option>
              <option value={50}>50 per page</option>
            </Form.Select>
          </div>
        </Card.Header>
        <Card.Body className="d-flex flex-column min-h-0 overflow-hidden">
          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border spinner-border-sm text-primary" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
              <span className="ms-2">Loading...</span>
            </div>
          ) : complaints.length === 0 ? (
            <div className="text-center py-5">
              <h5 className="text-muted">No complaints found</h5>
              <p className="text-muted">
                {Object.values(filters).some(f => f) 
                  ? 'Try adjusting your filters.'
                  : 'No complaints have been submitted yet.'
                }
              </p>
            </div>
          ) : (
            <>
              <div className="table-responsive all-complaints-table-scroll flex-grow-1 overflow-auto">
                <Table hover className="mb-0">
                  <thead>
                    <tr>
                      <th>Sr.</th>
                      <th>Title</th>
                      <th>User</th>
                      <th>Category</th>
                      <th>Status</th>
                      <th>Priority</th>
                      <th>Created</th>
                      <th>Updated</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {complaints.map((complaint,index) => (
                      <tr key={complaint.id}>
                        <td>
                          <small className="text-muted">
                            {(pagination.page - 1) * pagination.per_page + index + 1}
                          </small>
                          {/* #{complaint.id} */}
                        </td>
                        <td>
                          <div>
                            <strong>{complaint.title}</strong>
                            <br />
                            <small className="text-muted">
                              {complaint.description && complaint.description.length > 80 
                                ? `${complaint.description.substring(0, 80)}...`
                                : complaint.description
                              }
                            </small>
                          </div>
                        </td>
                        <td>
                          <div>
                            <small>
                              <strong>{complaint.user_name || 'Unknown'}</strong>
                              <br />
                              <span className="text-muted">ID: {complaint.user_id}</span>
                            </small>
                          </div>
                        </td>
                        <td>
                          <Badge bg="light" text="dark" className="category-badge">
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
                            {new Date(complaint.created_at).toLocaleTimeString()}
                          </small>
                        </td>
                        <td>
                          <small className="text-muted">
                            {new Date(complaint.updated_at).toLocaleDateString()}
                            <br />
                            {new Date(complaint.updated_at).toLocaleTimeString()}
                          </small>
                        </td>
                        <td>
                          <div className="d-flex gap-2 flex-wrap">
                            <Button
                              variant="outline-primary"
                              size="sm"
                              onClick={() => handleViewClick(complaint)}
                            >
                              View
                            </Button>
                            <Button
                              variant="outline-primary"
                              size="sm"
                              onClick={() => handleStatusUpdateClick(complaint)}
                            >
                              Update Status
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </div>

              {/* Pagination */}
              {pagination.total_pages > 1 && (
                <div className="d-flex justify-content-center pt-3 flex-shrink-0 border-top">
                  <Pagination className='mb-0'>
                    <Pagination.First 
                      onClick={() => handlePageChange(1)}
                      disabled={pagination.page === 1}
                    />
                    <Pagination.Prev 
                      onClick={() => handlePageChange(pagination.page - 1)}
                      disabled={pagination.page === 1}
                    />
                    
                    {/* Show page numbers */}
                    {Array.from({ length: Math.min(5, pagination.total_pages) }, (_, i) => {
                      let pageNum;
                      if (pagination.total_pages <= 5) {
                        pageNum = i + 1;
                      } else if (pagination.page <= 3) {
                        pageNum = i + 1;
                      } else if (pagination.page >= pagination.total_pages - 2) {
                        pageNum = pagination.total_pages - 4 + i;
                      } else {
                        pageNum = pagination.page - 2 + i;
                      }
                      
                      return (
                        <Pagination.Item
                          key={pageNum}
                          active={pageNum === pagination.page}
                          onClick={() => handlePageChange(pageNum)}
                        >
                          {pageNum}
                        </Pagination.Item>
                      );
                    })}
                    
                    <Pagination.Next 
                      onClick={() => handlePageChange(pagination.page + 1)}
                      disabled={pagination.page === pagination.total_pages}
                    />
                    <Pagination.Last 
                      onClick={() => handlePageChange(pagination.total_pages)}
                      disabled={pagination.page === pagination.total_pages}
                    />
                  </Pagination>
                </div>
              )}
            </>
          )}
        </Card.Body>
      </Card>

      {/* Status Update Modal */}
      <Modal show={showStatusModal} onHide={() => setShowStatusModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Update Complaint Status</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedComplaint && (
            <div>
              <div className="mb-3">
                <strong>Complaint:</strong> {selectedComplaint.title}
                <br />
                <small className="text-muted">ID: #{selectedComplaint.id}</small>
                <br />
                <small className="text-muted">User: {selectedComplaint.user_name} (ID: {selectedComplaint.user_id})</small>
              </div>
              
              <Form.Group>
                <Form.Label>New Status</Form.Label>
                <Form.Select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                >
                  {statuses.map(status => (
                    <option key={status} value={status}>
                      {status.replace('_', ' ').toUpperCase()}
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>
              
              {newStatus !== selectedComplaint.status && (
                <Alert variant="info" className="mt-3">
                  <small>
                    Status will change from <strong>{selectedComplaint.status.replace('_', ' ').toUpperCase()}</strong> to <strong>{newStatus.replace('_', ' ').toUpperCase()}</strong>
                  </small>
                </Alert>
              )}
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button 
            variant="secondary" 
            onClick={() => setShowStatusModal(false)}
            disabled={statusUpdateLoading}
          >
            Cancel
          </Button>
          <Button 
            variant="primary" 
            onClick={handleStatusUpdate}
            disabled={statusUpdateLoading || !newStatus || newStatus === selectedComplaint?.status}
          >
            {statusUpdateLoading ? (
              <>
                <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                Updating...
              </>
            ) : (
              'Update Status'
            )}
          </Button>
        </Modal.Footer>
      </Modal>

      <ComplaintDetailsModal
        show={showViewModal}
        onHide={() => setShowViewModal(false)}
        complaint={complaintToView}
        onUpdateStatus={handleStatusUpdateClick}
      />
    </div>
  );
};

export default AllComplaintsList;