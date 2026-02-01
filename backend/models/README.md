# SQLAlchemy Database Models

This document describes the SQLAlchemy models implemented for the Smart Complaint Management System.

## Overview

The database models follow the design specifications and implement all required functionality for user management, complaint tracking, and audit logging. All models include proper relationships, indexes, and utility methods.

## Models

### User Model (`user.py`)

**Purpose**: Manages user accounts with role-based access control.

**Fields**:
- `id`: Primary key (Integer, Auto-increment)
- `name`: User's full name (String, 100 chars, Required)
- `email`: User's email address (String, 100 chars, Unique, Required, Indexed)
- `password_hash`: Hashed password (String, 255 chars, Required)
- `role`: User role (Enum: 'user', 'admin', Default: 'user', Indexed)
- `created_at`: Account creation timestamp (DateTime, Auto-set)
- `updated_at`: Last update timestamp (DateTime, Auto-updated)

**Relationships**:
- `complaints`: One-to-many relationship with Complaint model (Cascade delete)
- `audit_logs`: One-to-many relationship with AuditLog model (Cascade delete)

**Methods**:
- `set_password(password)`: Hash and store password using bcrypt
- `check_password(password)`: Verify password against stored hash
- `to_dict()`: Convert to dictionary for JSON serialization
- `is_admin()`: Check if user has admin role

**Features**:
- Automatic password hashing with bcrypt
- Automatic timestamp updates via SQLAlchemy events
- JSON serialization support
- Role-based access control helpers

### Complaint Model (`complaint.py`)

**Purpose**: Manages complaint records with status tracking and categorization.

**Fields**:
- `id`: Primary key (Integer, Auto-increment)
- `user_id`: Foreign key to User (Integer, Required, Indexed)
- `title`: Complaint title (String, 200 chars, Required)
- `description`: Detailed description (Text, Required)
- `category`: Complaint category (Enum: 'technical', 'billing', 'service', 'other', Required, Indexed)
- `status`: Current status (Enum: 'pending', 'in_progress', 'resolved', 'closed', Default: 'pending', Indexed)
- `priority`: Priority level (Enum: 'low', 'medium', 'high', Default: 'medium')
- `created_at`: Creation timestamp (DateTime, Auto-set, Indexed)
- `updated_at`: Last update timestamp (DateTime, Auto-updated)
- `resolved_at`: Resolution timestamp (DateTime, Nullable)

**Relationships**:
- `user`: Many-to-one relationship with User model (via backref)
- `audit_logs`: One-to-many relationship with AuditLog model (Cascade delete)

**Methods**:
- `to_dict(include_user=False)`: Convert to dictionary with optional user info
- `is_resolved()`: Check if complaint is resolved or closed
- `can_be_edited_by_user()`: Check if user can still edit complaint
- `mark_resolved()`: Mark as resolved and set resolved_at timestamp

**Features**:
- Automatic timestamp updates via SQLAlchemy events
- Automatic resolved_at setting when status changes
- Flexible JSON serialization with optional user data
- Business logic helpers for status management

### AuditLog Model (`audit_log.py`)

**Purpose**: Tracks all administrative actions and changes for compliance and auditing.

**Fields**:
- `id`: Primary key (Integer, Auto-increment)
- `complaint_id`: Foreign key to Complaint (Integer, Required, Indexed)
- `user_id`: Foreign key to User who performed action (Integer, Required, Indexed)
- `action`: Action type (String, 50 chars, Required, Indexed)
- `old_values`: Previous values (JSON, Nullable)
- `new_values`: New values (JSON, Nullable)
- `created_at`: Action timestamp (DateTime, Auto-set)

**Relationships**:
- `complaint`: Many-to-one relationship with Complaint model (via backref)
- `user`: Many-to-one relationship with User model (via backref)

**Methods**:
- `to_dict()`: Convert to dictionary for JSON serialization
- `log_action(complaint_id, user_id, action, old_values, new_values)`: Static method to create audit entries
- `log_complaint_update(complaint, user_id, old_data, new_data)`: Convenience method for complaint updates
- `log_status_change(complaint, user_id, old_status, new_status)`: Convenience method for status changes

**Features**:
- JSON storage for flexible data tracking
- Static helper methods for common audit scenarios
- Complete audit trail for all administrative actions
- Indexed fields for efficient querying

## Database Schema Features

### Foreign Key Relationships
- All foreign keys include proper CASCADE DELETE rules
- Referential integrity is maintained at the database level
- Orphaned records are automatically cleaned up

### Indexes
- Strategic indexes on frequently queried fields:
  - `users.email` (for login lookups)
  - `users.role` (for role-based queries)
  - `complaints.user_id` (for user-specific queries)
  - `complaints.status` (for status filtering)
  - `complaints.category` (for category filtering)
  - `complaints.created_at` (for date-based queries)
  - `audit_logs.complaint_id` (for audit trail queries)
  - `audit_logs.user_id` (for user action tracking)
  - `audit_logs.action` (for action type filtering)

### Data Types
- Appropriate field lengths for all string fields
- Enum types for controlled vocabularies (role, status, category, priority)
- JSON fields for flexible audit data storage
- Proper timestamp handling with automatic updates

## Usage Examples

### Creating a User
```python
user = User(name="John Doe", email="john@example.com")
user.set_password("secure_password")
user.role = "user"
db.session.add(user)
db.session.commit()
```

### Creating a Complaint
```python
complaint = Complaint(
    user_id=user.id,
    title="Login Issue",
    description="Cannot access my account",
    category="technical",
    priority="high"
)
db.session.add(complaint)
db.session.commit()
```

### Logging an Action
```python
AuditLog.log_status_change(
    complaint=complaint,
    user_id=admin_user.id,
    old_status="pending",
    new_status="in_progress"
)
db.session.commit()
```

## Requirements Compliance

This implementation satisfies the following requirements:

- **Requirement 2.5**: Role information maintained in database and JWT token payload
- **Requirement 3.1**: Complaint storage with unique ID and timestamp
- **Requirement 4.5**: Administrative action logging for audit purposes

## Testing

The models include comprehensive testing:
- Static analysis verification (`static_model_test.py`)
- Attribute and method validation
- Relationship verification
- Cascade delete rule confirmation
- Index configuration validation

All tests pass, confirming the models are properly implemented according to the design specifications.