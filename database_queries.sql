-- Smart Complaint Management System - Database Queries for Presentation
-- Use these queries to demonstrate your database during presentation

-- ============================================================================
-- 1. SHOW DATABASE STRUCTURE
-- ============================================================================

-- Show all tables in the database
SELECT name FROM sqlite_master WHERE type='table';

-- Show Users table structure
PRAGMA table_info(users);

-- Show Complaints table structure  
PRAGMA table_info(complaints);

-- Show Audit Logs table structure
PRAGMA table_info(audit_logs);

-- ============================================================================
-- 2. BASIC DATA QUERIES
-- ============================================================================

-- Show all users with their roles
SELECT id, name, email, role, created_at 
FROM users 
ORDER BY created_at DESC;

-- Show all complaints with user information
SELECT 
    c.id,
    c.title,
    c.category,
    c.status,
    c.priority,
    u.name as user_name,
    u.email as user_email,
    c.created_at
FROM complaints c
JOIN users u ON c.user_id = u.id
ORDER BY c.created_at DESC;

-- Show recent audit logs
SELECT 
    al.id,
    al.action,
    u.name as performed_by,
    c.title as complaint_title,
    al.created_at
FROM audit_logs al
JOIN users u ON al.user_id = u.id
JOIN complaints c ON al.complaint_id = c.id
ORDER BY al.created_at DESC
LIMIT 10;

-- ============================================================================
-- 3. STATISTICAL QUERIES
-- ============================================================================

-- Count total records in each table
SELECT 'Users' as table_name, COUNT(*) as record_count FROM users
UNION ALL
SELECT 'Complaints' as table_name, COUNT(*) as record_count FROM complaints
UNION ALL
SELECT 'Audit Logs' as table_name, COUNT(*) as record_count FROM audit_logs;

-- Complaint statistics by status
SELECT 
    status,
    COUNT(*) as count,
    ROUND(COUNT(*) * 100.0 / (SELECT COUNT(*) FROM complaints), 2) as percentage
FROM complaints 
GROUP BY status 
ORDER BY count DESC;

-- Complaint statistics by category
SELECT 
    category,
    COUNT(*) as count,
    ROUND(COUNT(*) * 100.0 / (SELECT COUNT(*) FROM complaints), 2) as percentage
FROM complaints 
GROUP BY category 
ORDER BY count DESC;

-- Complaint statistics by priority
SELECT 
    priority,
    COUNT(*) as count,
    ROUND(COUNT(*) * 100.0 / (SELECT COUNT(*) FROM complaints), 2) as percentage
FROM complaints 
GROUP BY priority 
ORDER BY count DESC;

-- User role distribution
SELECT 
    role,
    COUNT(*) as count,
    ROUND(COUNT(*) * 100.0 / (SELECT COUNT(*) FROM users), 2) as percentage
FROM users 
GROUP BY role 
ORDER BY count DESC;

-- ============================================================================
-- 4. ADVANCED ANALYTICAL QUERIES
-- ============================================================================

-- Complaints per user
SELECT 
    u.name,
    u.email,
    COUNT(c.id) as complaint_count
FROM users u
LEFT JOIN complaints c ON u.id = c.user_id
WHERE u.role = 'user'
GROUP BY u.id, u.name, u.email
ORDER BY complaint_count DESC;

-- Monthly complaint trends (if you have enough data)
SELECT 
    strftime('%Y-%m', created_at) as month,
    COUNT(*) as complaint_count
FROM complaints
GROUP BY strftime('%Y-%m', created_at)
ORDER BY month DESC;

-- Average resolution time (for resolved complaints)
SELECT 
    AVG(julianday(resolved_at) - julianday(created_at)) as avg_resolution_days
FROM complaints 
WHERE resolved_at IS NOT NULL;

-- Most active administrators (by audit log entries)
SELECT 
    u.name,
    u.role,
    COUNT(al.id) as actions_performed
FROM users u
JOIN audit_logs al ON u.id = al.user_id
GROUP BY u.id, u.name, u.role
ORDER BY actions_performed DESC;

-- ============================================================================
-- 5. DATA INTEGRITY CHECKS
-- ============================================================================

-- Check for orphaned complaints (complaints without valid users)
SELECT COUNT(*) as orphaned_complaints
FROM complaints c
LEFT JOIN users u ON c.user_id = u.id
WHERE u.id IS NULL;

-- Check for orphaned audit logs
SELECT COUNT(*) as orphaned_audit_logs
FROM audit_logs al
LEFT JOIN complaints c ON al.complaint_id = c.id
WHERE c.id IS NULL;

-- Verify foreign key relationships
SELECT 
    'Users-Complaints' as relationship,
    COUNT(DISTINCT c.user_id) as linked_users,
    (SELECT COUNT(*) FROM users WHERE role = 'user') as total_users
FROM complaints c;

-- ============================================================================
-- 6. SECURITY AND AUDIT QUERIES
-- ============================================================================

-- Show password hashing (verify passwords are hashed)
SELECT 
    id,
    name,
    email,
    CASE 
        WHEN password_hash LIKE '$2b$%' THEN 'bcrypt (secure)'
        ELSE 'not hashed (insecure)'
    END as password_security
FROM users;

-- Recent administrative actions
SELECT 
    u.name as admin_name,
    al.action,
    c.title as complaint_affected,
    al.old_values,
    al.new_values,
    al.created_at
FROM audit_logs al
JOIN users u ON al.user_id = u.id
JOIN complaints c ON al.complaint_id = c.id
WHERE u.role IN ('admin', 'staff')
ORDER BY al.created_at DESC
LIMIT 10;

-- ============================================================================
-- 7. PRESENTATION-SPECIFIC QUERIES
-- ============================================================================

-- Show system overview in one query
SELECT 
    (SELECT COUNT(*) FROM users) as total_users,
    (SELECT COUNT(*) FROM users WHERE role = 'admin') as admin_users,
    (SELECT COUNT(*) FROM users WHERE role = 'staff') as staff_users,
    (SELECT COUNT(*) FROM users WHERE role = 'user') as citizen_users,
    (SELECT COUNT(*) FROM complaints) as total_complaints,
    (SELECT COUNT(*) FROM complaints WHERE status = 'pending') as pending_complaints,
    (SELECT COUNT(*) FROM complaints WHERE status = 'resolved') as resolved_complaints,
    (SELECT COUNT(*) FROM audit_logs) as total_audit_entries;

-- Show latest activity across all tables
SELECT 'User Registration' as activity_type, name as details, created_at as timestamp
FROM users 
WHERE created_at = (SELECT MAX(created_at) FROM users)
UNION ALL
SELECT 'Complaint Submission' as activity_type, title as details, created_at as timestamp
FROM complaints 
WHERE created_at = (SELECT MAX(created_at) FROM complaints)
UNION ALL
SELECT 'Administrative Action' as activity_type, action as details, created_at as timestamp
FROM audit_logs 
WHERE created_at = (SELECT MAX(created_at) FROM audit_logs)
ORDER BY timestamp DESC;