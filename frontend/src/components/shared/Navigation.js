import React from 'react';
import { Navbar, Nav, Container, Dropdown } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

const Navigation = () => {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <Navbar expand="lg" className="navbar" fixed="top">
      <Container>
        <Navbar.Brand as={Link} to="/" className="d-flex align-items-center">
          <div className="d-flex align-items-center">
            <div className="me-2" style={{ 
              width: '32px', 
              height: '32px', 
              background: 'linear-gradient(135deg, var(--primary-color) 0%, var(--primary-dark) 100%)',
              borderRadius: '8px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              fontWeight: 'bold',
              fontSize: '1.2rem'
            }}>
              C
            </div>
            <span className="text-gradient">ComplaintHub</span>
          </div>
        </Navbar.Brand>

        <Navbar.Toggle aria-controls="basic-navbar-nav" />
        <Navbar.Collapse id="basic-navbar-nav">
          {user ? (
            <>
              <Nav className="me-auto">
                <Nav.Link as={Link} to="/dashboard" className="nav-link">
                  <i className="fas fa-tachometer-alt me-2"></i>
                  Dashboard
                </Nav.Link>
                <Nav.Link as={Link} to="/complaints" className="nav-link">
                  <i className="fas fa-list me-2"></i>
                  My Complaints
                </Nav.Link>
                <Nav.Link as={Link} to="/complaints/new" className="nav-link">
                  <i className="fas fa-plus me-2"></i>
                  New Complaint
                </Nav.Link>
                {isAdmin() && (
                  <>
                    <Nav.Link as={Link} to="/admin" className="nav-link">
                      <i className="fas fa-chart-bar me-2"></i>
                      Admin Dashboard
                    </Nav.Link>
                    <Nav.Link as={Link} to="/admin/complaints" className="nav-link">
                      <i className="fas fa-cogs me-2"></i>
                      Manage Complaints
                    </Nav.Link>
                  </>
                )}
              </Nav>
              <Nav>
                <Dropdown align="end">
                  <Dropdown.Toggle 
                    variant="outline-primary" 
                    id="user-dropdown"
                    className="d-flex align-items-center"
                    style={{ border: 'none', background: 'transparent' }}
                  >
                    <div className="d-flex align-items-center">
                      <div 
                        className="me-2"
                        style={{
                          width: '32px',
                          height: '32px',
                          background: 'linear-gradient(135deg, var(--primary-color) 0%, var(--accent-color) 100%)',
                          borderRadius: '50%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: 'white',
                          fontWeight: 'bold',
                          fontSize: '0.875rem'
                        }}
                      >
                        {user.name.charAt(0).toUpperCase()}
                      </div>
                      <span className="d-none d-md-inline text-muted">{user.name}</span>
                    </div>
                  </Dropdown.Toggle>

                  <Dropdown.Menu className="shadow-lg border-0" style={{ borderRadius: 'var(--radius-lg)' }}>
                    <Dropdown.Header>
                      <div className="text-sm">
                        <div className="font-weight-bold">{user.name}</div>
                        <div className="text-muted small">{user.email}</div>
                        <div className="text-muted small">
                          <span className={`badge ${user.role === 'admin' ? 'bg-primary' : 'bg-secondary'} mt-1`}>
                            {user.role}
                          </span>
                        </div>
                      </div>
                    </Dropdown.Header>
                    <Dropdown.Divider />
                    <Dropdown.Item as={Link} to="/dashboard">
                      <i className="fas fa-user me-2"></i>
                      Profile
                    </Dropdown.Item>
                    <Dropdown.Item as={Link} to="/complaints">
                      <i className="fas fa-list me-2"></i>
                      My Complaints
                    </Dropdown.Item>
                    <Dropdown.Divider />
                    <Dropdown.Item onClick={handleLogout} className="text-danger">
                      <i className="fas fa-sign-out-alt me-2"></i>
                      Logout
                    </Dropdown.Item>
                  </Dropdown.Menu>
                </Dropdown>
              </Nav>
            </>
          ) : (
            <Nav className="ms-auto">
              <Nav.Link as={Link} to="/login" className="btn btn-outline-primary me-2">
                Login
              </Nav.Link>
              <Nav.Link as={Link} to="/register" className="btn btn-primary">
                Sign Up
              </Nav.Link>
            </Nav>
          )}
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
};

export default Navigation;