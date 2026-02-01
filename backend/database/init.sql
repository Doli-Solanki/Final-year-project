-- Smart Complaint Management System Database Schema
-- MySQL Database Initialization Script
-- Requirements: 10.1, 10.2 - Database indexing and connection pooling
-- Supports both development and production environments

-- Create database if it doesn't exist
CREATE DATABASE IF NOT EXISTS complaint_management CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE complaint_management;

-- Drop existing tables if they exist (for clean setup)
-- Uncomment the following lines if you want to reset the database
-- SET FOREIGN_KEY_CHECKS = 0;
-- DROP TABLE IF EXISTS audit_logs;
-- DROP TABLE IF EXISTS complaints;
-- DROP TABLE IF EXISTS users;
-- SET FOREIGN_KEY_CHECKS = 1;

-- Users table with optimized indexes
CREATE TABLE IF NOT EXISTS users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('user', 'admin') DEFAULT 'user',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Primary indexes for performance (Requirements 10.1)
    INDEX idx_email (email),
    INDEX idx_role (role),
    INDEX idx_created_at (created_at),
    -- Composite index for role-based queries with date filtering
    INDEX idx_role_created (role, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Complaints table with comprehensive indexing
CREATE TABLE IF NOT EXISTS complaints (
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
    
    -- Foreign key constraint with cascade delete
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    
    -- Indexes for performance optimization (Requirements 10.1)
    INDEX idx_user_id (user_id),
    INDEX idx_status (status),
    INDEX idx_category (category),
    INDEX idx_created_at (created_at),
    INDEX idx_priority (priority),
    INDEX idx_resolved_at (resolved_at),
    -- Composite indexes for common query patterns
    INDEX idx_user_status (user_id, status),
    INDEX idx_status_category (status, category),
    INDEX idx_category_priority (category, priority),
    INDEX idx_status_created (status, created_at),
    -- Full-text search index for title and description
    FULLTEXT INDEX idx_fulltext_search (title, description)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Audit logs table for tracking administrative actions
CREATE TABLE IF NOT EXISTS audit_logs (
    id INT PRIMARY KEY AUTO_INCREMENT,
    complaint_id INT NOT NULL,
    user_id INT NOT NULL,
    action VARCHAR(50) NOT NULL,
    old_values JSON,
    new_values JSON,
    ip_address VARCHAR(45),
    user_agent TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign key constraints with cascade delete
    FOREIGN KEY (complaint_id) REFERENCES complaints(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    
    -- Indexes for audit trail queries
    INDEX idx_complaint_id (complaint_id),
    INDEX idx_user_id (user_id),
    INDEX idx_action (action),
    INDEX idx_created_at (created_at),
    -- Composite indexes for audit reporting
    INDEX idx_complaint_action (complaint_id, action),
    INDEX idx_user_action (user_id, action),
    INDEX idx_action_created (action, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert default admin user (password: admin123)
-- Note: In production, change this password immediately after first login
INSERT IGNORE INTO users (name, email, password_hash, role) VALUES 
('System Administrator', 'admin@complaint-system.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj/RK.s5uDjO', 'admin');

-- Insert sample user for testing (password: user123)
-- Remove this in production environment
INSERT IGNORE INTO users (name, email, password_hash, role) VALUES 
('John Doe', 'user@example.com', '$2b$12$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'user');

-- Insert sample complaints for demonstration
-- Remove these in production environment
INSERT IGNORE INTO complaints (user_id, title, description, category, priority) VALUES 
((SELECT id FROM users WHERE email = 'user@example.com'), 'Login Issues', 'Unable to login to the system with correct credentials', 'technical', 'high'),
((SELECT id FROM users WHERE email = 'user@example.com'), 'Billing Discrepancy', 'Incorrect charges on my monthly bill', 'billing', 'medium'),
((SELECT id FROM users WHERE email = 'user@example.com'), 'Service Request', 'Need assistance with account setup', 'service', 'low');

-- Create views for reporting and analytics
CREATE OR REPLACE VIEW complaint_stats AS
SELECT 
    status,
    category,
    priority,
    COUNT(*) as count,
    AVG(TIMESTAMPDIFF(HOUR, created_at, COALESCE(resolved_at, NOW()))) as avg_resolution_hours,
    MIN(created_at) as oldest_complaint,
    MAX(created_at) as newest_complaint
FROM complaints 
GROUP BY status, category, priority;

-- Create view for user complaint summary
CREATE OR REPLACE VIEW user_complaint_summary AS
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
CREATE OR REPLACE VIEW admin_dashboard_stats AS
SELECT 
    (SELECT COUNT(*) FROM users WHERE role = 'user') as total_users,
    (SELECT COUNT(*) FROM complaints) as total_complaints,
    (SELECT COUNT(*) FROM complaints WHERE status = 'pending') as pending_complaints,
    (SELECT COUNT(*) FROM complaints WHERE status = 'in_progress') as in_progress_complaints,
    (SELECT COUNT(*) FROM complaints WHERE status = 'resolved') as resolved_complaints,
    (SELECT COUNT(*) FROM complaints WHERE status = 'closed') as closed_complaints,
    (SELECT COUNT(*) FROM complaints WHERE created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)) as complaints_this_week,
    (SELECT COUNT(*) FROM complaints WHERE created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)) as complaints_this_month;

-- Performance optimization settings for MySQL
-- These settings can be adjusted based on your server configuration

-- Set appropriate timeouts for connection pooling (Requirements 10.2)
SET GLOBAL wait_timeout = 28800;
SET GLOBAL interactive_timeout = 28800;
SET GLOBAL max_connections = 200;

-- Optimize for InnoDB storage engine
SET GLOBAL innodb_buffer_pool_size = 128M;  -- Adjust based on available RAM
SET GLOBAL innodb_log_file_size = 64M;
SET GLOBAL innodb_flush_log_at_trx_commit = 2;  -- Better performance, slight durability trade-off

-- Enable query cache for better performance
SET GLOBAL query_cache_type = ON;
SET GLOBAL query_cache_size = 32M;

-- Create database user for application (uncomment and modify as needed)
-- Replace 'your_password' with a strong password
-- CREATE USER IF NOT EXISTS 'complaint_app'@'localhost' IDENTIFIED BY 'your_password';
-- GRANT SELECT, INSERT, UPDATE, DELETE ON complaint_management.* TO 'complaint_app'@'localhost';
-- GRANT CREATE, DROP, INDEX, ALTER ON complaint_management.* TO 'complaint_app'@'localhost';
-- FLUSH PRIVILEGES;

-- Display setup completion message
SELECT 'Database initialization completed successfully!' as message;
SELECT 'Default admin user: admin@complaint-system.com / admin123' as admin_info;
SELECT 'IMPORTANT: Change the admin password in production!' as security_warning;