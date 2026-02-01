import React from 'react';
import { Modal, Button, Badge, Row, Col } from 'react-bootstrap';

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

/**
 * Normalize complaint object - handles different API response shapes
 * AllComplaintsList: user_name, user_id
 * StaffDashboard: user?.name, user?.email
 */
const getComplaintDisplay = (complaint) => {
  if (!complaint) return null;
  const userName = complaint.user_name || complaint.user?.name || 'Unknown';
  const userInfo = complaint.user_id
    ? `ID: ${complaint.user_id}`
    : complaint.user?.email
    ? complaint.user.email
    : '';
  return { userName, userInfo };
};

const ComplaintDetailsModal = ({ show, onHide, complaint, onUpdateStatus, onEdit }) => {
  if (!complaint) return null;

  const { userName, userInfo } = getComplaintDisplay(complaint);

  return (
    <Modal show={show} onHide={onHide} size="lg">
      <Modal.Header closeButton>
        <Modal.Title>Complaint Details</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <div>
          <div className="mb-4">
            <h5 className="mb-2">{complaint.title}</h5>
            <small className="text-muted">ID: #{complaint.id}</small>
          </div>
          
          <div className="mb-3">
            <label className="text-muted small text-uppercase fw-semibold">Description</label>
            <p className="mb-0 mt-1">{complaint.description || 'No description provided.'}</p>
          </div>

          <Row>
            <Col md={6} className="mb-3">
              <label className="text-muted small text-uppercase fw-semibold">User</label>
              <p className="mb-0 mt-1">
                <strong>{userName}</strong>
                {userInfo && (
                  <>
                    <br />
                    <small className="text-muted">{userInfo}</small>
                  </>
                )}
              </p>
            </Col>
            <Col md={6} className="mb-3">
              <label className="text-muted small text-uppercase fw-semibold">Category</label>
              <p className="mb-0 mt-1">
                <Badge bg="light" text="dark">{complaint.category}</Badge>
              </p>
            </Col>
            <Col md={6} className="mb-3">
              <label className="text-muted small text-uppercase fw-semibold">Status</label>
              <p className="mb-0 mt-1">
                <Badge bg={getStatusBadgeVariant(complaint.status)}>
                  {complaint.status?.replace('_', ' ').toUpperCase() || 'N/A'}
                </Badge>
              </p>
            </Col>
            <Col md={6} className="mb-3">
              <label className="text-muted small text-uppercase fw-semibold">Priority</label>
              <p className="mb-0 mt-1">
                <Badge bg={getPriorityBadgeVariant(complaint.priority)}>
                  {complaint.priority?.toUpperCase() || 'N/A'}
                </Badge>
              </p>
            </Col>
            <Col md={6} className="mb-3">
              <label className="text-muted small text-uppercase fw-semibold">Created</label>
              <p className="mb-0 mt-1">
                {complaint.created_at ? new Date(complaint.created_at).toLocaleDateString() : 'N/A'}
                {complaint.created_at && (
                  <>
                    <br />
                    <small>{new Date(complaint.created_at).toLocaleTimeString()}</small>
                  </>
                )}
              </p>
            </Col>
            <Col md={6} className="mb-3">
              <label className="text-muted small text-uppercase fw-semibold">Last Updated</label>
              <p className="mb-0 mt-1">
                {complaint.updated_at ? new Date(complaint.updated_at).toLocaleDateString() : 'N/A'}
                {complaint.updated_at && (
                  <>
                    <br />
                    <small>{new Date(complaint.updated_at).toLocaleTimeString()}</small>
                  </>
                )}
              </p>
            </Col>
          </Row>

          <hr className="my-3" />
          <div className="d-flex justify-content-end gap-2">
            <Button variant="outline-secondary" size="sm" onClick={onHide}>
              Close
            </Button>
            {onEdit && (
              <Button 
                variant="primary" 
                size="sm" 
                onClick={() => {
                  onHide();
                  onEdit(complaint);
                }}
              >
                Edit
              </Button>
            )}
            {onUpdateStatus && (
              <Button 
                variant="primary" 
                size="sm" 
                onClick={() => {
                  onHide();
                  onUpdateStatus(complaint);
                }}
              >
                Update Status
              </Button>
            )}
          </div>
        </div>
      </Modal.Body>
    </Modal>
  );
};

export default ComplaintDetailsModal;
