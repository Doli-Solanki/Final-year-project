-- Smart Complaint Management System Database Schema
-- SQLite Database Initialization Script (Development)
-- Requirements: 10.1, 10.2 - Database indexing and connection pooling
-- SQLite version for development and testing

-- Enable foreign key constraints
PRAGMA foreign_keys = ON;

-- Users table with optimized indexes
CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(10) DEFAULT 'user' CHECK (role IN ('user', 'admin')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for users table (Requirements 10.1)
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
CREATE INDEX IF NOT EXISTS idx_users_created_at ON users(created_at);
CREATE INDEX IF NOT EXISTS idx_users_role_created ON users(role, created_at);

-- Complaints table with comprehensive indexing
CREATE TABLE IF NOT EXISTS complaints (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    title VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    category VARCHAR(20) NOT NULL CHECK (category IN ('technical', 'billing', 'service', 'other')),
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'resolved', 'closed')),
    priority VARCHAR(10) DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    resolved_at TIMESTAMP NULL,
    
    -- Foreign key constraint with cascade delete
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Create indexes for complaints table (Requirements 10.1)
CREATE INDEX IF NOT EXISTS idx_complaints_user_id ON complaints(user_id);
CREATE INDEX IF NOT EXISTS idx_complaints_status ON complaints(status);
CREATE INDEX IF NOT EXISTS idx_complaints_category ON complaints(category);
CREATE INDEX IF NOT EXISTS idx_complaints_created_at ON complaints(created_at);
CREATE INDEX IF NOT EXISTS idx_complaints_priority ON complaints(priority);
CREATE INDEX IF NOT EXISTS idx_complaints_resolved_at ON complaints(resolved_at);
-- Composite indexes for common query patterns
CREATE INDEX IF NOT EXISTS idx_complaints_user_status ON complaints(user_id, status);
CREATE INDEX IF NOT EXISTS idx_complaints_status_category ON complaints(status, category);
CREATE INDEX IF NOT EXISTS idx_complaints_category_priority ON complaints(category, priority);
CREATE INDEX IF NOT EXISTS idx_complaints_status_created ON complaints(status, created_at);

-- Audit logs table for tracking administrative actions
CREATE TABLE IF NOT EXISTS audit_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    complaint_id INTEGER NOT NULL,
    user_id INTEGER NOT NULL,
    action VARCHAR(50) NOT NULL,
    old_values TEXT, -- JSON stored as TEXT in SQLite
    new_values TEXT, -- JSON stored as TEXT in SQLite
    ip_address VARCHAR(45),
    user_agent TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign key constraints with cascade delete
    FOREIGN KEY (complaint_id) REFERENCES complaints(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Create indexes for audit_logs table
CREATE INDEX IF NOT EXISTS idx_audit_logs_complaint_id ON audit_logs(complaint_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_action ON audit_logs(action);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON audit_logs(created_at);
-- Composite indexes for audit reporting
CREATE INDEX IF NOT EXISTS idx_audit_logs_complaint_action ON audit_logs(complaint_id, action);
CREATE INDEX IF NOT EXISTS idx_audit_logs_user_action ON audit_logs(user_id, action);
CREATE INDEX IF NOT EXISTS idx_audit_logs_action_created ON audit_logs(action, created_at);

-- Insert default admin user (password: admin123)
-- Note: In production, change this password immediately after first login
INSERT OR IGNORE INTO users (name, email, password_hash, role) VALUES 
('System Administrator', 'admin@complaint-system.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj/RK.s5uDjO', 'admin');

-- Insert sample user for testing (password: user123)
INSERT OR IGNORE INTO users (name, email, password_hash, role) VALUES 
('John Doe', 'user@example.com', '$2b$12$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'user');

-- Insert sample complaints for demonstration
INSERT OR IGNORE INTO complaints (user_id, title, description, category, priority) VALUES 
((SELECT id FROM users WHERE email = 'user@example.com'), 'Login Issues', 'Unable to login to the system with correct credentials', 'technical', 'high'),
((SELECT id FROM users WHERE email = 'user@example.com'), 'Billing Discrepancy', 'Incorrect charges on my monthly bill', 'billing', 'medium'),
((SELECT id FROM users WHERE email = 'user@example.com'), 'Service Request', 'Need assistance with account setup', 'service', 'low');

-- Create views for reporting and analytics (SQLite compatible)
CREATE VIEW IF NOT EXISTS complaint_stats AS
SELECT 
    status,
    category,
    priority,
    COUNT(*) as count,
    AVG((julianday(COALESCE(resolved_at, datetime('now'))) - julianday(created_at)) * 24) as avg_resolution_hours,
    MIN(created_at) as oldest_complaint,
    MAX(created_at) as newest_complaint
FROM complaints 
GROUP BY status, category, priority;

-- Create view for user complaint summary
CREATE VIEW IF NOT EXISTS user_complaint_summary AS
SELECT 
    u.id as user_id,
    u.name,
    u.email,
    COUNT(c.id) as total_complaints,
    COUNT(CASE WHEN c.status = 'pending' THEN 1 END) as pending_complaints,
    COUNT(CASE WHEN c.status = 'in_progress' THEN 1 END) as in_progress_complaints,
    COUNT(CASE WHEN c.status = 'resolved' THEN 1 END) as resolved_complaints,
    COUNT(CASE WHEN c.status = 'closed' THEN 1 END) as closed_complaints,
    MAX(c.created_at) as last_complaint_date
FROM users u
LEFT JOIN complaints c ON u.id = c.user_id
WHERE u.role = 'user'
GROUP BY u.id, u.name, u.email;

-- Create view for admin dashboard statistics
CREATE VIEW IF NOT EXISTS admin_dashboard_stats AS
SELECT 
    (SELECT COUNT(*) FROM users WHERE role = 'user') as total_users,
    (SELECT COUNT(*) FROM complaints) as total_complaints,
    (SELECT COUNT(*) FROM complaints WHERE status = 'pending') as pending_complaints,
    (SELECT COUNT(*) FROM complaints WHERE status = 'in_progress') as in_progress_complaints,
    (SELECT COUNT(*) FROM complaints WHERE status = 'resolved') as resolved_complaints,
    (SELECT COUNT(*) FROM complaints WHERE status = 'closed') as closed_complaints,
    (SELECT COUNT(*) FROM complaints WHERE created_at >= datetime('now', '-7 days')) as complaints_this_week,
    (SELECT COUNT(*) FROM complaints WHERE created_at >= datetime('now', '-30 days')) as complaints_this_month;

-- SQLite optimization settings
PRAGMA journal_mode = WAL;
PRAGMA synchronous = NORMAL;
PRAGMA cache_size = 10000;
PRAGMA temp_store = memory;
PRAGMA mmap_size = 268435456; -- 256MB

-- Display setup completion message
SELECT 'SQLite database initialization completed successfully!' as message;
SELECT 'Default admin user: admin@complaint-system.com / admin123' as admin_info;
SELECT 'IMPORTANT: Change the admin password in production!' as security_warning;