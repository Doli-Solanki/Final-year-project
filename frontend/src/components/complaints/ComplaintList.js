import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Card, Button, Table, Badge, Form, Row, Col, Modal, Pagination } from 'react-bootstrap';
import { toast } from 'react-toastify';
import complaintService from '../../services/complaintService';
import LoadingSpinner from '../shared/LoadingSpinner';
import ComplaintDetailsModal from '../shared/ComplaintDetailsModal';

const ComplaintList = () => {
  const navigate = useNavigate();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showViewModal, setShowViewModal] = useState(false);
  const [complaintToView, setComplaintToView] = useState(null);
  const [filters, setFilters] = useState({
    status: '',
    category: ''
  });
  const [pagination, setPagination] = useState({
    page: 1,
    per_page: 10,
    total: 0,
    total_pages: 0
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
  }, [filters, pagination.page, pagination.per_page]);

  const fetchComplaints = async () => {
    try {
      setLoading(true);
      const response = await complaintService.getComplaints(filters, {
        page: pagination.page,
        per_page: pagination.per_page
      });
      
      if (response.data.success) {
        setComplaints(response.data.complaints);
        setPagination(prev => ({
          ...prev,
          total: response.data.pagination.total,
          total_pages: response.data.pagination.pages ?? response.data.pagination.total_pages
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
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  const clearFilters = () => {
    setFilters({
      status: '',
      category: ''
    });
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  const handlePageChange = (page) => {
    setPagination(prev => ({ ...prev, page }));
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

  const canEdit = (complaint) => {
    return complaint.status === 'pending' || complaint.status === 'in_progress';
  };

  const canDelete = (complaint) => {
    return complaint.status === 'pending';
  };

  if (loading && pagination.page === 1) {
    return <LoadingSpinner text="Loading complaints..." />;
  }

  return (
    <div className="all-complaints-fixed-layout">
      <div className="d-flex justify-content-between align-items-center mb-4 all-complaints-header">
        <h1>My Complaints</h1>
        <div className="d-flex gap-2">
          <Button variant="outline-primary" as={Link} to="/complaints/new">
            <i className="fas fa-plus me-1" />
            New Complaint
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card className="mb-4 all-complaints-filters">
        <Card.Body>
          <Row className="align-items-end">
            <Col md={4}>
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
            <Col md={4}>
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
            <Col md={4}>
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
                  ? 'Try adjusting your filters or create a new complaint.'
                  : 'You haven\'t created any complaints yet.'}
              </p>
              <Button variant="primary" as={Link} to="/complaints/new">
                Create New Complaint
              </Button>
            </div>
          ) : (
            <>
              <div className="table-responsive all-complaints-table-scroll flex-grow-1 overflow-auto">
                <Table hover className="mb-0">
                  <thead>
                    <tr>
                      <th>Sr.</th>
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
                    {complaints.map((complaint, index) => (
                      <tr key={complaint.id}>
                        <td>
                          <small className="text-muted">
                            {(pagination.page - 1) * pagination.per_page + index + 1}
                          </small>
                        </td>
                        <td>
                          <div>
                            <strong>{complaint.title}</strong>
                            <br />
                            <small className="text-muted">
                              {complaint.description && complaint.description.length > 80
                                ? `${complaint.description.substring(0, 80)}...`
                                : complaint.description}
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
                              onClick={() => {
                                setComplaintToView(complaint);
                                setShowViewModal(true);
                              }}
                            >
                              View
                            </Button>
                            {canEdit(complaint) && (
                              <Button
                                variant="outline-primary"
                                size="sm"
                                as={Link}
                                to={`/complaints/edit/${complaint.id}`}
                              >
                                Edit
                              </Button>
                            )}
                            {canDelete(complaint) && (
                              <Button
                                variant="outline-danger"
                                size="sm"
                                onClick={() => handleDeleteClick(complaint)}
                              >
                                Delete
                              </Button>
                            )}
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
                  <Pagination className="mb-0">
                    <Pagination.First
                      onClick={() => handlePageChange(1)}
                      disabled={pagination.page === 1}
                    />
                    <Pagination.Prev
                      onClick={() => handlePageChange(pagination.page - 1)}
                      disabled={pagination.page === 1}
                    />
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

      {/* Delete Confirmation Modal */}
      <Modal show={showDeleteModal} onHide={() => !deleteLoading && setShowDeleteModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Confirm Delete</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div className="alert alert-warning">
            <strong>Warning:</strong> This action cannot be undone.
          </div>
          <p>Are you sure you want to delete this complaint?</p>
          {complaintToDelete && (
            <div className="p-3 bg-light rounded">
              <strong>{complaintToDelete.title}</strong>
              <br />
              <small className="text-muted">{complaintToDelete.description}</small>
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button
            variant="secondary"
            onClick={() => setShowDeleteModal(false)}
            disabled={deleteLoading}
          >
            Cancel
          </Button>
          <Button
            variant="danger"
            onClick={handleDeleteConfirm}
            disabled={deleteLoading}
          >
            {deleteLoading ? (
              <>
                <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true" />
                Deleting...
              </>
            ) : (
              'Delete Complaint'
            )}
          </Button>
        </Modal.Footer>
      </Modal>

      <ComplaintDetailsModal
        show={showViewModal}
        onHide={() => setShowViewModal(false)}
        complaint={complaintToView}
        onEdit={complaintToView && canEdit(complaintToView) 
          ? (complaint) => {
              setShowViewModal(false);
              navigate(`/complaints/edit/${complaint.id}`);
            } 
          : undefined
        }
      />
    </div>
  );
};

export default ComplaintList;