import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { useAuth } from '../../contexts/AuthContext';
import adminService from '../../services/adminService';
import LoadingSpinner from '../shared/LoadingSpinner';

const ManageUsers = () => {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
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
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await adminService.getUsers();
      if (response.data.success) {
        setUsers(response.data.users);
      } else {
        toast.error('Failed to load users');
      }
    } catch (error) {
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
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

  if (loading) {
    return <LoadingSpinner text="Loading users..." />;
  }

  return (
    <div>
      {/* Page Header */}
      <div className="page-header">
        <div className="d-flex justify-content-between align-items-center">
          <div>
            <h1 className="page-title">Manage Users</h1>
            <p className="page-subtitle">Create, edit, and manage system users</p>
          </div>
          <button
            onClick={() => setShowCreateForm(true)}
            className="btn btn-primary"
            disabled={showCreateForm || editingUser}
          >
            <i className="fas fa-plus"></i>
            Add New User
          </button>
        </div>
      </div>

      {/* Create/Edit Form */}
      {(showCreateForm || editingUser) && (
        <div className="card mb-lg">
          <div className="card-header">
            <h3 className="card-title">
              {editingUser ? 'Edit User' : 'Create New User'}
            </h3>
          </div>
          <div className="card-body">
            <form onSubmit={editingUser ? handleUpdateUser : handleCreateUser}>
              <div className="d-flex gap-md" style={{ flexWrap: 'wrap' }}>
                <div style={{ flex: '1', minWidth: '200px' }}>
                  <label className="form-label">Full Name</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    className="form-control"
                    required
                    placeholder="Enter full name"
                  />
                </div>
                <div style={{ flex: '1', minWidth: '200px' }}>
                  <label className="form-label">Email Address</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    className="form-control"
                    required
                    placeholder="Enter email address"
                  />
                </div>
                {!editingUser && (
                  <div style={{ flex: '1', minWidth: '200px' }}>
                    <label className="form-label">Password</label>
                    <input
                      type="password"
                      name="password"
                      value={formData.password}
                      onChange={handleInputChange}
                      className="form-control"
                      required
                      placeholder="Enter password"
                      minLength="8"
                    />
                  </div>
                )}
                <div style={{ flex: '1', minWidth: '150px' }}>
                  <label className="form-label">Role</label>
                  <select
                    name="role"
                    value={formData.role}
                    onChange={handleInputChange}
                    className="form-select"
                    required
                  >
                    <option value="user">Citizen</option>
                    <option value="staff">Operator</option>
                    <option value="admin">Manager</option>
                  </select>
                </div>
              </div>
              <div className="d-flex gap-sm" style={{ marginTop: '1rem' }}>
                <button type="submit" className="btn btn-primary">
                  <i className={`fas fa-${editingUser ? 'save' : 'plus'}`}></i>
                  {editingUser ? 'Update User' : 'Create User'}
                </button>
                <button type="button" onClick={cancelEdit} className="btn btn-outline-primary">
                  <i className="fas fa-times"></i>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Users Table */}
      <div className="card">
        <div className="card-header">
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <h3 className="card-title">System Users</h3>
              <p className="text-muted text-sm mb-0">{users.length} total users</p>
            </div>
          </div>
        </div>
        <div className="card-body">
          {users.length === 0 ? (
            <div className="text-center" style={{ padding: '2rem' }}>
              <i className="fas fa-users text-muted" style={{ fontSize: '3rem', opacity: 0.3 }}></i>
              <h4 className="text-muted" style={{ marginTop: '1rem' }}>No users found</h4>
              <p className="text-muted">Create your first user to get started</p>
            </div>
          ) : (
            <div className="table-container">
              <div className="table-wrapper">
                <table className="table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Role</th>
                      <th>Created</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((userItem) => (
                      <tr key={userItem.id}>
                        <td>
                          <span className="fw-medium">#{userItem.id}</span>
                        </td>
                        <td>
                          <div>
                            <div className="fw-medium">{userItem.name}</div>
                            {userItem.id === user.id && (
                              <span className="text-muted text-xs">(You)</span>
                            )}
                          </div>
                        </td>
                        <td>
                          <div className="text-sm">{userItem.email}</div>
                        </td>
                        <td>
                          <span className={`badge ${getRoleBadgeClass(userItem.role)}`}>
                            {getRoleDisplayName(userItem.role)}
                          </span>
                        </td>
                        <td>
                          <div className="text-sm text-muted">
                            {new Date(userItem.created_at).toLocaleDateString()}
                          </div>
                        </td>
                        <td>
                          <div className="d-flex gap-xs">
                            <button
                              onClick={() => startEdit(userItem)}
                              className="btn btn-outline-primary btn-sm"
                              title="Edit User"
                              disabled={showCreateForm || editingUser}
                            >
                              <i className="fas fa-edit"></i>
                            </button>
                            {userItem.id !== user.id && (
                              <button
                                onClick={() => handleDeleteUser(userItem.id)}
                                className="btn btn-outline-primary btn-sm"
                                title="Delete User"
                                style={{ color: '#dc3545', borderColor: '#dc3545' }}
                                disabled={showCreateForm || editingUser}
                              >
                                <i className="fas fa-trash"></i>
                              </button>
                            )}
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
    </div>
  );
};

export default ManageUsers;