# Database Configuration and Initialization

This directory contains database initialization scripts and configuration for the Smart Complaint Management System. The system supports both SQLite (development) and MySQL (production) databases with proper connection pooling and indexing.

## Requirements Addressed

- **Requirement 10.1**: Database indexing on frequently queried fields (user_id, status, category, email)
- **Requirement 10.2**: Connection pooling for database operations to handle concurrent requests

## Files Overview

### Database Scripts

- **`init.sql`** - MySQL database initialization script with comprehensive schema, indexes, and seed data
- **`init_sqlite.sql`** - SQLite database initialization script for development environments
- **`../init_db.py`** - Python script for programmatic database initialization and management

### Configuration Files

- **`../database.py`** - Database configuration with connection pooling support
- **`README.md`** - This documentation file

## Database Schema

### Tables

#### Users Table
```sql
CREATE TABLE users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('user', 'admin') DEFAULT 'user',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

**Indexes:**
- `idx_email` - Unique email lookup
- `idx_role` - Role-based queries
- `idx_created_at` - Date-based filtering
- `idx_role_created` - Composite index for role + date queries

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
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
```

**Indexes:**
- `idx_user_id` - User-specific complaint queries
- `idx_status` - Status-based filtering
- `idx_category` - Category-based filtering
- `idx_created_at` - Date-based sorting
- `idx_priority` - Priority-based filtering
- `idx_user_status` - Composite index for user + status queries
- `idx_status_category` - Composite index for status + category queries
- `idx_fulltext_search` - Full-text search on title and description (MySQL only)

#### Audit Logs Table
```sql
CREATE TABLE audit_logs (
    id INT PRIMARY KEY AUTO_INCREMENT,
    complaint_id INT NOT NULL,
    user_id INT NOT NULL,
    action VARCHAR(50) NOT NULL,
    old_values JSON,
    new_values JSON,
    ip_address VARCHAR(45),
    user_agent TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (complaint_id) REFERENCES complaints(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
```

**Indexes:**
- `idx_complaint_id` - Complaint-specific audit trail
- `idx_user_id` - User-specific audit trail
- `idx_action` - Action-based filtering
- `idx_created_at` - Date-based audit queries

### Views

#### Complaint Statistics View
```sql
CREATE VIEW complaint_stats AS
SELECT 
    status,
    category,
    priority,
    COUNT(*) as count,
    AVG(resolution_hours) as avg_resolution_hours,
    MIN(created_at) as oldest_complaint,
    MAX(created_at) as newest_complaint
FROM complaints 
GROUP BY status, category, priority;
```

#### User Complaint Summary View
```sql
CREATE VIEW user_complaint_summary AS
SELECT 
    u.id as user_id,
    u.name,
    u.email,
    COUNT(c.id) as total_complaints,
    COUNT(CASE WHEN c.status = 'pending' THEN 1 END) as pending_complaints,
    -- ... other status counts
FROM users u
LEFT JOIN complaints c ON u.id = c.user_id
WHERE u.role = 'user'
GROUP BY u.id, u.name, u.email;
```

## Connection Pooling Configuration

### MySQL Configuration (Production)
```python
{
    'poolclass': QueuePool,
    'pool_size': 10,          # Base connections in pool
    'max_overflow': 20,       # Additional connections beyond pool_size
    'pool_pre_ping': True,    # Validate connections before use
    'pool_recycle': 3600,     # Recycle connections after 1 hour
    'pool_timeout': 30,       # Timeout for getting connection
}
```

### SQLite Configuration (Development)
```python
{
    'pool_pre_ping': True,    # Validate connections before use
    'pool_recycle': 300,      # Recycle connections after 5 minutes
}
```

## Environment Variables

### Required Variables
```bash
# Database Configuration
DATABASE_URL=sqlite:///complaint_management.db  # or MySQL URI
DB_HOST=localhost
DB_PORT=3306
DB_NAME=complaint_management
DB_USER=root
DB_PASSWORD=your_password

# Application Configuration
SECRET_KEY=your-secret-key
JWT_SECRET_KEY=your-jwt-secret
FLASK_ENV=development
```

### MySQL URI Format
```
mysql+pymysql://username:password@host:port/database?charset=utf8mb4
```

### SQLite URI Format
```
sqlite:///path/to/database.db
```

## Initialization Methods

### Method 1: Python Script (Recommended)
```bash
# Initialize database with default settings
python init_db.py

# Reset database and add sample data
python init_db.py --reset --seed-data

# Verify database setup only
python init_db.py --verify-only
```

### Method 2: Direct SQL Execution

#### MySQL
```bash
mysql -u root -p < database/init.sql
```

#### SQLite
```bash
sqlite3 complaint_management.db < database/init_sqlite.sql
```

### Method 3: Flask Application Context
```python
from app import create_app
from database import initialize_database

app = create_app()
with app.app_context():
    initialize_database(app)
```

## Default Users

### Admin User
- **Email**: admin@complaint-system.com
- **Password**: admin123
- **Role**: admin

### Test User
- **Email**: user@example.com
- **Password**: user123
- **Role**: user

**⚠️ SECURITY WARNING**: Change these default passwords immediately in production!

## Performance Optimization

### MySQL Optimizations
- InnoDB storage engine for ACID compliance
- Proper indexing on frequently queried columns
- Connection pooling with configurable pool size
- Query cache enabled for repeated queries
- Optimized buffer pool and log file sizes

### SQLite Optimizations
- WAL (Write-Ahead Logging) mode for better concurrency
- Memory-based temporary storage
- Increased cache size for better performance
- Memory-mapped I/O for large databases

## Monitoring and Maintenance

### Database Statistics Queries
```sql
-- Check table sizes
SELECT 
    table_name,
    table_rows,
    data_length,
    index_length
FROM information_schema.tables 
WHERE table_schema = 'complaint_management';

-- Check index usage
SHOW INDEX FROM complaints;

-- View connection pool status (MySQL)
SHOW STATUS LIKE 'Threads%';
SHOW STATUS LIKE 'Connections';
```

### Maintenance Tasks
- Regular backup of database
- Monitor connection pool usage
- Analyze slow queries
- Update table statistics
- Archive old audit logs

## Troubleshooting

### Common Issues

#### Connection Pool Exhaustion
```
sqlalchemy.exc.TimeoutError: QueuePool limit of size 10 overflow 20 reached
```
**Solution**: Increase `pool_size` and `max_overflow` in configuration

#### MySQL Connection Timeout
```
mysql.connector.errors.OperationalError: MySQL Connection not available
```
**Solution**: Check `wait_timeout` and `interactive_timeout` settings

#### SQLite Database Locked
```
sqlite3.OperationalError: database is locked
```
**Solution**: Enable WAL mode and check for long-running transactions

### Debug Mode
Enable SQL query logging by setting:
```bash
SQLALCHEMY_ECHO=true
```

## Migration Strategy

### Development to Production
1. Export data from SQLite: `python init_db.py --export-data`
2. Set up MySQL database: `mysql < database/init.sql`
3. Import data to MySQL: `python init_db.py --import-data`
4. Update environment variables
5. Test connection pooling under load

### Schema Updates
1. Create migration script
2. Test on development database
3. Backup production database
4. Apply migration with downtime window
5. Verify data integrity

## Security Considerations

- Use strong passwords for database users
- Limit database user privileges
- Enable SSL/TLS for database connections
- Regular security updates
- Monitor for suspicious database activity
- Implement proper backup encryption

## Academic Demonstration Points

This database configuration demonstrates:

1. **Professional Database Design**: Proper normalization, constraints, and relationships
2. **Performance Optimization**: Strategic indexing and connection pooling
3. **Scalability Considerations**: Support for both development and production environments
4. **Security Best Practices**: Proper user management and access control
5. **Maintainability**: Clear documentation and initialization scripts
6. **Industry Standards**: Following Flask-SQLAlchemy and database best practices