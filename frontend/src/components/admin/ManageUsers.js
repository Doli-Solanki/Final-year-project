import React, { useState, useEffect } from 'react';
import { Card, Button, Table, Badge, Form, Pagination, Row, Col } from 'react-bootstrap';
import { toast } from 'react-toastify';
import { useAuth } from '../../contexts/AuthContext';
import adminService from '../../services/adminService';
import LoadingSpinner from '../shared/LoadingSpinner';

const ManageUsers = () => {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ role: '' });
  const [pagination, setPagination] = useState({
    page: 1,
    per_page: 10,
    total: 0,
    total_pages: 0
  });
  const [editingUser, setEditingUser] = useState(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'user'
  });

  useEffect(() => {
    fetchUsers();
  }, [filters, pagination.page, pagination.per_page]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await adminService.getUsers(
        { page: pagination.page, per_page: pagination.per_page },
        filters
      );
      if (response.data.success) {
        setUsers(response.data.users);
        const pag = response.data.pagination;
        if (pag) {
          setPagination(prev => ({
            ...prev,
            total: pag.total,
            total_pages: pag.total_pages ?? pag.pages ?? 1
          }));
        } else {
          setPagination(prev => ({ ...prev, total: response.data.users?.length ?? 0, total_pages: 1 }));
        }
      } else {
        toast.error('Failed to load users');
      }
    } catch (error) {
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  const handlePageChange = (page) => {
    setPagination(prev => ({ ...prev, page }));
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  const clearFilters = () => {
    setFilters({ role: '' });
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    try {
      const response = await adminService.createUser(formData);
      if (response.data.success) {
        toast.success('User created successfully');
        setShowCreateForm(false);
        setFormData({ name: '', email: '', password: '', role: 'user' });
        fetchUsers();
      } else {
        toast.error(response.data.error?.message || 'Failed to create user');
      }
    } catch (error) {
      toast.error(error.response?.data?.error?.message || 'Failed to create user');
    }
  };

  const handleUpdateUser = async (e) => {
    e.preventDefault();
    try {
      const updateData = {
        name: formData.name,
        email: formData.email,
        role: formData.role
      };
      
      const response = await adminService.updateUser(editingUser.id, updateData);
      if (response.data.success) {
        toast.success('User updated successfully');
        setEditingUser(null);
        setFormData({ name: '', email: '', password: '', role: 'user' });
        fetchUsers();
      } else {
        toast.error(response.data.error?.message || 'Failed to update user');
      }
    } catch (error) {
      toast.error(error.response?.data?.error?.message || 'Failed to update user');
    }
  };

  const handleDeleteUser = async (userId) => {
    if (userId === user.id) {
      toast.error('You cannot delete your own account');
      return;
    }

    if (window.confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
      try {
        const response = await adminService.deleteUser(userId);
        if (response.data.success) {
          toast.success('User deleted successfully');
          fetchUsers();
        } else {
          toast.error(response.data.error?.message || 'Failed to delete user');
        }
      } catch (error) {
        toast.error(error.response?.data?.error?.message || 'Failed to delete user');
      }
    }
  };

  const startEdit = (userToEdit) => {
    setEditingUser(userToEdit);
    setFormData({
      name: userToEdit.name,
      email: userToEdit.email,
      password: '',
      role: userToEdit.role
    });
    setShowCreateForm(false);
  };

  const cancelEdit = () => {
    setEditingUser(null);
    setShowCreateForm(false);
    setFormData({ name: '', email: '', password: '', role: 'user' });
  };

  const getRoleDisplayName = (role) => {
    switch (role) {
      case 'admin':
        return 'Manager';
      case 'staff':
        return 'Operator';
      case 'user':
        return 'Citizen';
      default:
        return role;
    }
  };

  const getRoleBadgeClass = (role) => {
    switch (role) {
      case 'admin':
        return 'badge-high';
      case 'staff':
        return 'badge-medium';
      case 'user':
        return 'badge-low';
      default:
        return 'badge-low';
    }
  };

  if (loading && pagination.page === 1) {
    return <LoadingSpinner text="Loading users..." />;
  }

  return (
    <div>
      {/* Page Header */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h1 className="page-title">Manage Users</h1>
          <p className="page-subtitle text-muted mb-0">Create, edit, and manage system users</p>
        </div>
        <div className="d-flex gap-2">
          <Button
            variant="primary"
            onClick={() => setShowCreateForm(true)}
            disabled={showCreateForm || editingUser}
          >
            <i className="fas fa-plus me-1"></i>
            Add New User
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card className="mb-4">
        <Card.Body>
          <Row className="align-items-end">
            <Col md={4}>
              <Form.Group>
                <Form.Label>Filter by Role</Form.Label>
                <Form.Select
                  name="role"
                  value={filters.role}
                  onChange={handleFilterChange}
                >
                  <option value="">All Roles</option>
                  <option value="user">Citizen</option>
                  <option value="staff">Operator</option>
                  <option value="admin">Manager</option>
                </Form.Select>
              </Form.Group>
            </Col>
            <Col>
              <Button variant="outline-secondary" onClick={clearFilters}>
                Clear Filters
              </Button>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* Create/Edit Form */}
      {(showCreateForm || editingUser) && (
        <Card className="mb-4">
          <Card.Header>
            <Card.Title as="h5" className="mb-0">
              {editingUser ? 'Edit User' : 'Create New User'}
            </Card.Title>
          </Card.Header>
          <Card.Body>
            <Form onSubmit={editingUser ? handleUpdateUser : handleCreateUser}>
              <div className="d-flex gap-3 flex-wrap">
                <Form.Group className="flex-grow-1" style={{ minWidth: '200px' }}>
                  <Form.Label>Full Name</Form.Label>
                  <Form.Control
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder="Enter full name"
                    required
                  />
                </Form.Group>
                <Form.Group className="flex-grow-1" style={{ minWidth: '200px' }}>
                  <Form.Label>Email Address</Form.Label>
                  <Form.Control
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    placeholder="Enter email address"
                    required
                  />
                </Form.Group>
                {!editingUser && (
                  <Form.Group className="flex-grow-1" style={{ minWidth: '200px' }}>
                    <Form.Label>Password</Form.Label>
                    <Form.Control
                      type="password"
                      name="password"
                      value={formData.password}
                      onChange={handleInputChange}
                      placeholder="Enter password"
                      minLength={8}
                      required
                    />
                  </Form.Group>
                )}
                <Form.Group style={{ minWidth: '150px' }}>
                  <Form.Label>Role</Form.Label>
                  <Form.Select
                    name="role"
                    value={formData.role}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="user">Citizen</option>
                    <option value="staff">Operator</option>
                    <option value="admin">Manager</option>
                  </Form.Select>
                </Form.Group>
              </div>
              <div className="d-flex gap-2 mt-3">
                <Button type="submit" variant="primary">
                  <i className={`fas fa-${editingUser ? 'save' : 'plus'} me-1`}></i>
                  {editingUser ? 'Update User' : 'Create User'}
                </Button>
                <Button type="button" variant="outline-secondary" onClick={cancelEdit}>
                  <i className="fas fa-times me-1"></i>
                  Cancel
                </Button>
              </div>
            </Form>
          </Card.Body>
        </Card>
      )}

      {/* Users Table - same layout as AllComplaintsList */}
      <Card className="form-section flex-grow-1 d-flex flex-column min-h-0">
        <Card.Header className="d-flex justify-content-between align-items-center flex-shrink-0">
          <h5 className="mb-0">
            System Users
            {pagination.total > 0 && (
              <small className="text-muted ms-2">
                ({pagination.total} total, showing page {pagination.page} of {pagination.total_pages})
              </small>
            )}
          </h5>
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
            <Button variant="outline-primary" size="sm" onClick={fetchUsers}>
              Refresh
            </Button>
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
          ) : users.length === 0 ? (
            <div className="text-center py-5">
              <h5 className="text-muted">No users found</h5>
              <p className="text-muted mb-0">
                {filters.role
                  ? 'Try adjusting your filters.'
                  : 'Create your first user to get started'}
              </p>
            </div>
          ) : (
            <>
              <div className="table-responsive flex-grow-1 overflow-auto">
                <Table hover className="mb-0">
                  <thead>
                    <tr>
                      <th>Sr.</th>
                      {/* <th>ID</th> */}
                      <th>Name</th>
                      <th>Email</th>
                      <th>Role</th>
                      <th>Created</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((userItem, index) => (
                      <tr key={userItem.id}>
                        <td>
                          <small className="text-muted">
                            {(pagination.page - 1) * pagination.per_page + index + 1}
                          </small>
                        </td>
                        {/* <td>
                          <small className="text-muted">#{userItem.id}</small>
                        </td> */}
                        <td>
                          <div>
                             <div className="fw-medium">{userItem.name}</div>
                            {userItem.id === user.id && (
                              <span className="text-muted text-xs">(You)</span>
                            )}
                          </div>
                        </td>
                        <td>
                          <small>{userItem.email}</small>
                        </td>
                        <td>
                            <span className={`badge ${getRoleBadgeClass(userItem.role)}`}>
                            {getRoleDisplayName(userItem.role)}
                          </span>
                        </td>
                        <td>
                          <small className="text-muted">
                            {new Date(userItem.created_at).toLocaleDateString()}
                            <br />
                            {new Date(userItem.created_at).toLocaleTimeString()}
                          </small>
                        </td>
                        <td>
                          <div className="d-flex gap-2 flex-wrap">
                            <Button
                              variant="outline-primary"
                              size="sm"
                              onClick={() => startEdit(userItem)}
                              title="Edit User"
                              disabled={showCreateForm || editingUser}
                            >
                              <i className="fas fa-edit"></i>
                            </Button>
                            {userItem.id !== user.id && (
                              <Button
                                variant="outline-danger"
                                size="sm"
                                onClick={() => handleDeleteUser(userItem.id)}
                                title="Delete User"
                                disabled={showCreateForm || editingUser}
                              >
                                <i className="fas fa-trash"></i>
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
    </div>
  );
};

export default ManageUsers;