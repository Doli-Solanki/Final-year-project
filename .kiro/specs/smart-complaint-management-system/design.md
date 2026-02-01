# Design Document: Smart Complaint Management System

## Overview

The Smart Complaint Management System is a full-stack web application built with Flask (Python) backend, MySQL database, and React frontend. The system implements JWT-based authentication, role-based access control, and comprehensive CRUD operations for complaint management. The architecture follows academic best practices with clear separation of concerns, making it suitable for final-year project demonstration and viva examination.

## Architecture

### System Architecture

```mermaid
graph TB
    subgraph "Frontend Layer"
        A[React Components]
        B[Bootstrap UI]
        C[JavaScript Services]
    end
    
    subgraph "Backend Layer"
        D[Flask Application]
        E[Authentication Middleware]
        F[API Routes]
        G[Business Logic]
    end
    
    subgraph "Data Layer"
        H[MySQL Database]
        I[User Table]
        J[Complaint Table]
        K[Audit Log Table]
    end
    
    A --> D
    B --> D
    C --> D
    D --> E
    E --> F
    F --> G
    G --> H
    H --> I
    H --> J
    H --> K
```

### Technology Stack

- **Backend Framework**: Flask (Python 3.8+)
- **Database**: MySQL 8.0
- **Authentication**: JWT (PyJWT library)
- **Password Hashing**: bcrypt
- **Frontend Framework**: React 18
- **UI Framework**: Bootstrap 5
- **HTTP Client**: Axios
- **Database ORM**: SQLAlchemy
- **API Documentation**: Flask-RESTX (Swagger)

## Components and Interfaces

### Backend Components

#### 1. Application Factory (`app.py`)
```python
# Flask application factory pattern
def create_app(config_name='development'):
    app = Flask(__name__)
    app.config.from_object(config[config_name])
    
    # Initialize extensions
    db.init_app(app)
    jwt.init_app(app)
    cors.init_app(app)
    
    # Register blueprints
    app.register_blueprint(auth_bp, url_prefix='/api/auth')
    app.register_blueprint(complaint_bp, url_prefix='/api/complaints')
    app.register_blueprint(admin_bp, url_prefix='/api/admin')
    
    return app
```

#### 2. Authentication Service (`auth/service.py`)
```python
class AuthService:
    @staticmethod
    def register_user(name, email, password, role='user'):
        # Hash password, create user, return JWT token
        
    @staticmethod
    def authenticate_user(email, password):
        # Validate credentials, return JWT token
        
    @staticmethod
    def verify_token(token):
        # Decode JWT, return user info
```

#### 3. Complaint Service (`complaint/service.py`)
```python
class ComplaintService:
    @staticmethod
    def create_complaint(user_id, title, description, category):
        # Create new complaint with SQL INSERT
        
    @staticmethod
    def get_user_complaints(user_id, filters=None):
        # Retrieve user complaints with SQL SELECT
        
    @staticmethod
    def update_complaint(complaint_id, user_id, updates):
        # Update complaint with SQL UPDATE
        
    @staticmethod
    def delete_complaint(complaint_id, user_id):
        # Delete complaint with SQL DELETE
```

#### 4. Admin Service (`admin/service.py`)
```python
class AdminService:
    @staticmethod
    def get_all_complaints(filters=None, pagination=None):
        # Retrieve all complaints with filtering and pagination
        
    @staticmethod
    def update_complaint_status(complaint_id, status):
        # Update complaint status (admin only)
        
    @staticmethod
    def get_complaint_statistics():
        # Generate dashboard statistics
```

### Frontend Components

#### 1. Authentication Components
- `LoginForm.jsx`: User login interface
- `RegisterForm.jsx`: User registration interface
- `AuthContext.jsx`: Authentication state management

#### 2. Complaint Components
- `ComplaintList.jsx`: Display user complaints
- `ComplaintForm.jsx`: Create/edit complaint form
- `ComplaintCard.jsx`: Individual complaint display

#### 3. Admin Components
- `AdminDashboard.jsx`: Administrative overview
- `AllComplaintsList.jsx`: Manage all complaints
- `ComplaintStatusModal.jsx`: Update complaint status

#### 4. Shared Components
- `Navigation.jsx`: Main navigation bar
- `ProtectedRoute.jsx`: Route protection wrapper
- `LoadingSpinner.jsx`: Loading indicator

### API Endpoints

#### Authentication Endpoints
```
POST /api/auth/register
POST /api/auth/login
POST /api/auth/refresh
GET  /api/auth/profile
```

#### Complaint Endpoints
```
GET    /api/complaints              # Get user complaints
POST   /api/complaints              # Create new complaint
GET    /api/complaints/{id}         # Get specific complaint
PUT    /api/complaints/{id}         # Update complaint
DELETE /api/complaints/{id}         # Delete complaint
```

#### Admin Endpoints
```
GET    /api/admin/complaints        # Get all complaints
PUT    /api/admin/complaints/{id}   # Update complaint status
GET    /api/admin/statistics        # Get dashboard stats
GET    /api/admin/users             # Get all users
```

## Data Models

### Database Schema

#### Users Table
```sql
CREATE TABLE users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('user', 'admin') DEFAULT 'user',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_role (role)
);
```

#### Complaints Table
```sql
CREATE TABLE complaints (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    title VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    category ENUM('technical', 'billing', 'service', 'other') NOT NULL,
    status ENUM('pending', 'in_progress', 'resolved', 'closed') DEFAULT 'pending',
    priority ENUM('low', 'medium', 'high') DEFAULT 'medium',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    resolved_at TIMESTAMP NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_status (status),
    INDEX idx_category (category),
    INDEX idx_created_at (created_at)
);
```

#### Audit Log Table
```sql
CREATE TABLE audit_logs (
    id INT PRIMARY KEY AUTO_INCREMENT,
    complaint_id INT NOT NULL,
    user_id INT NOT NULL,
    action VARCHAR(50) NOT NULL,
    old_values JSON,
    new_values JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (complaint_id) REFERENCES complaints(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_complaint_id (complaint_id),
    INDEX idx_user_id (user_id),
    INDEX idx_action (action)
);
```

### SQLAlchemy Models

#### User Model
```python
class User(db.Model):
    __tablename__ = 'users'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(100), unique=True, nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)
    role = db.Column(db.Enum('user', 'admin'), default='user')
    created_at = db.Column(db.TIMESTAMP, default=datetime.utcnow)
    updated_at = db.Column(db.TIMESTAMP, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    complaints = db.relationship('Complaint', backref='user', lazy=True, cascade='all, delete-orphan')
```

#### Complaint Model
```python
class Complaint(db.Model):
    __tablename__ = 'complaints'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    title = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text, nullable=False)
    category = db.Column(db.Enum('technical', 'billing', 'service', 'other'), nullable=False)
    status = db.Column(db.Enum('pending', 'in_progress', 'resolved', 'closed'), default='pending')
    priority = db.Column(db.Enum('low', 'medium', 'high'), default='medium')
    created_at = db.Column(db.TIMESTAMP, default=datetime.utcnow)
    updated_at = db.Column(db.TIMESTAMP, default=datetime.utcnow, onupdate=datetime.utcnow)
    resolved_at = db.Column(db.TIMESTAMP, nullable=True)
```

### Request/Response Models

#### Authentication Request
```json
{
  "email": "user@example.com",
  "password": "securepassword"
}
```

#### Authentication Response
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "user@example.com",
    "role": "user"
  }
}
```

#### Complaint Request
```json
{
  "title": "Login Issue",
  "description": "Unable to login to the system",
  "category": "technical",
  "priority": "high"
}
```

#### Complaint Response
```json
{
  "id": 1,
  "title": "Login Issue",
  "description": "Unable to login to the system",
  "category": "technical",
  "status": "pending",
  "priority": "high",
  "created_at": "2024-01-15T10:30:00Z",
  "updated_at": "2024-01-15T10:30:00Z",
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "user@example.com"
  }
}
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property Reflection

After analyzing all acceptance criteria, I identified several areas where properties can be consolidated:
- Authentication properties (1.1-1.5) can be grouped into registration and login behaviors
- Access control properties (2.1-2.5) can be consolidated into role-based access verification
- CRUD operations (3.1-3.5) can be combined into complaint lifecycle management
- Admin operations (4.1-4.5) can be grouped into administrative access patterns
- Security properties (8.1-8.5) can be consolidated into input validation and protection

### Core Properties

**Property 1: User Registration Integrity**
*For any* valid user registration data (name, email, password), the system should create a unique user account with securely hashed password and prevent duplicate email registrations
**Validates: Requirements 1.1, 1.2, 1.5**

**Property 2: Authentication Token Consistency**
*For any* valid user credentials, successful authentication should return a JWT token that contains accurate user information and role claims
**Validates: Requirements 1.3, 2.5**

**Property 3: Role-Based Access Enforcement**
*For any* user with a specific role, the system should grant access only to resources and operations permitted for that role, denying access to unauthorized endpoints
**Validates: Requirements 2.1, 2.2, 2.3, 2.4**

**Property 4: Complaint Data Isolation**
*For any* user's complaint operations (create, read, update, delete), the system should only allow access to complaints owned by that user, maintaining strict data isolation
**Validates: Requirements 3.1, 3.2, 3.3, 3.4**

**Property 5: Admin Universal Access**
*For any* admin user, the system should provide access to all complaints and administrative functions without user-based restrictions
**Validates: Requirements 4.1, 4.2, 4.3, 4.4**

**Property 6: Input Validation Consistency**
*For any* user input across all forms and API endpoints, the system should validate data on both client and server sides, rejecting invalid inputs with descriptive error messages
**Validates: Requirements 3.5, 8.1, 8.2**

**Property 7: SQL Injection Prevention**
*For any* database operation, the system should use parameterized queries and proper WHERE clauses to prevent SQL injection attacks
**Validates: Requirements 5.1, 5.2, 5.3, 5.4, 5.5**

**Property 8: API Response Consistency**
*For any* API endpoint request, the system should return consistent JSON responses with appropriate HTTP status codes and error handling
**Validates: Requirements 6.7, 8.3**

**Property 9: Security Protection Universal**
*For any* protected API endpoint, the system should require valid JWT token authentication and sanitize all inputs to prevent security vulnerabilities
**Validates: Requirements 8.4, 8.5**

**Property 10: Responsive UI Behavior**
*For any* screen size or device, the system should maintain usability and proper layout through responsive Bootstrap components
**Validates: Requirements 7.3, 7.6**

**Property 11: Pagination Scalability**
*For any* large dataset query, the system should implement pagination to maintain performance and prevent memory issues
**Validates: Requirements 10.3**

**Property 12: Audit Trail Completeness**
*For any* administrative action performed on complaints, the system should create complete audit log entries with old and new values
**Validates: Requirements 4.5**

## Error Handling

### Error Categories

#### 1. Authentication Errors
- **Invalid Credentials**: Return 401 with clear message
- **Token Expiration**: Return 401 with token refresh instruction
- **Missing Token**: Return 401 with authentication requirement message

#### 2. Authorization Errors
- **Insufficient Permissions**: Return 403 with role requirement message
- **Resource Access Denied**: Return 403 with ownership requirement message

#### 3. Validation Errors
- **Invalid Input Data**: Return 400 with field-specific error messages
- **Missing Required Fields**: Return 400 with list of missing fields
- **Data Format Errors**: Return 400 with format requirement details

#### 4. Database Errors
- **Connection Failures**: Return 503 with retry instruction
- **Constraint Violations**: Return 409 with conflict explanation
- **Record Not Found**: Return 404 with resource identification

#### 5. Server Errors
- **Unexpected Exceptions**: Return 500 with generic error message (log details internally)
- **Service Unavailable**: Return 503 with maintenance notification

### Error Response Format
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid input data provided",
    "details": {
      "email": "Email format is invalid",
      "password": "Password must be at least 8 characters"
    }
  },
  "timestamp": "2024-01-15T10:30:00Z"
}
```

### Exception Handling Strategy

#### Flask Error Handlers
```python
@app.errorhandler(ValidationError)
def handle_validation_error(error):
    return jsonify({
        'success': False,
        'error': {
            'code': 'VALIDATION_ERROR',
            'message': str(error),
            'details': error.details if hasattr(error, 'details') else None
        }
    }), 400

@app.errorhandler(AuthenticationError)
def handle_auth_error(error):
    return jsonify({
        'success': False,
        'error': {
            'code': 'AUTHENTICATION_ERROR',
            'message': 'Authentication required'
        }
    }), 401
```

#### Frontend Error Handling
```javascript
// Axios interceptor for global error handling
axios.interceptors.response.use(
  response => response,
  error => {
    if (error.response?.status === 401) {
      // Redirect to login
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);
```

## Testing Strategy

### Dual Testing Approach

The system will implement both unit testing and property-based testing to ensure comprehensive coverage:

- **Unit Tests**: Verify specific examples, edge cases, and error conditions
- **Property Tests**: Verify universal properties across all inputs
- Together they provide comprehensive coverage where unit tests catch concrete bugs and property tests verify general correctness

### Property-Based Testing Configuration

**Library Selection**: 
- **Backend**: Hypothesis (Python) for property-based testing
- **Frontend**: fast-check (JavaScript) for React component testing

**Configuration Requirements**:
- Minimum 100 iterations per property test
- Each property test must reference its design document property
- Tag format: **Feature: smart-complaint-management-system, Property {number}: {property_text}**

### Testing Framework Setup

#### Backend Testing Stack
```python
# pytest configuration
pytest==7.4.0
hypothesis==6.82.0
pytest-flask==1.2.0
pytest-cov==4.1.0

# Property test example
from hypothesis import given, strategies as st

@given(st.text(min_size=1), st.emails(), st.text(min_size=8))
def test_user_registration_property(name, email, password):
    """Feature: smart-complaint-management-system, Property 1: User Registration Integrity"""
    # Test that any valid registration data creates user with hashed password
```

#### Frontend Testing Stack
```javascript
// Jest and React Testing Library
"@testing-library/react": "^13.4.0",
"@testing-library/jest-dom": "^5.16.5",
"fast-check": "^3.13.0"

// Property test example
import fc from 'fast-check';

test('Feature: smart-complaint-management-system, Property 10: Responsive UI Behavior', () => {
  fc.assert(fc.property(
    fc.integer(320, 1920), // viewport widths
    (width) => {
      // Test that UI remains usable at any viewport width
    }
  ));
});
```

### Unit Testing Balance

**Unit Test Focus Areas**:
- Specific examples demonstrating correct behavior
- Integration points between Flask routes and services
- Edge cases like empty datasets, boundary values
- Error conditions and exception scenarios

**Property Test Focus Areas**:
- Universal properties across all valid inputs
- Security properties (authentication, authorization)
- Data integrity properties (CRUD operations)
- API consistency properties

### Test Coverage Requirements

- **Minimum 90% code coverage** for backend services
- **All API endpoints** must have both unit and integration tests
- **All React components** must have unit tests
- **All correctness properties** must have corresponding property tests
- **Database operations** must be tested with real database (not mocks)

### Academic Testing Demonstration

For viva examination, the testing strategy demonstrates:

1. **Understanding of Testing Principles**: Both unit and property-based approaches
2. **Security Awareness**: Authentication and authorization testing
3. **Database Knowledge**: SQL injection prevention testing
4. **Frontend Skills**: React component and responsive design testing
5. **Professional Practices**: Comprehensive coverage and CI/CD readiness

The testing approach balances academic requirements with industry best practices, making it suitable for both educational evaluation and real-world application.