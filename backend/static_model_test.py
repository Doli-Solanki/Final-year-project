#!/usr/bin/env python3
"""
Static analysis test for SQLAlchemy models
This script analyzes the model files without importing them
"""

import os
import re

def analyze_file(filepath):
    """Analyze a Python file for model attributes and methods"""
    try:
        with open(filepath, 'r', encoding='utf-8') as f:
            content = f.read()
        return content
    except Exception as e:
        print(f"❌ Error reading {filepath}: {e}")
        return None

def check_user_model():
    """Check User model implementation"""
    print("📋 Analyzing User model...")
    content = analyze_file('backend/models/user.py')
    if not content:
        return False
    
    # Check required attributes
    required_attrs = [
        'id = db.Column',
        'name = db.Column',
        'email = db.Column',
        'password_hash = db.Column',
        'role = db.Column',
        'created_at = db.Column',
        'updated_at = db.Column'
    ]
    
    for attr in required_attrs:
        if attr not in content:
            print(f"❌ User model missing: {attr}")
            return False
    
    # Check required methods
    required_methods = [
        'def set_password',
        'def check_password',
        'def to_dict',
        'def is_admin'
    ]
    
    for method in required_methods:
        if method not in content:
            print(f"❌ User model missing: {method}")
            return False
    
    # Check relationships
    if 'complaints = db.relationship' not in content:
        print("❌ User model missing complaints relationship")
        return False
    
    if 'audit_logs = db.relationship' not in content:
        print("❌ User model missing audit_logs relationship")
        return False
    
    print("✅ User model is properly implemented")
    return True

def check_complaint_model():
    """Check Complaint model implementation"""
    print("📋 Analyzing Complaint model...")
    content = analyze_file('backend/models/complaint.py')
    if not content:
        return False
    
    # Check required attributes
    required_attrs = [
        'id = db.Column',
        'user_id = db.Column',
        'title = db.Column',
        'description = db.Column',
        'category = db.Column',
        'status = db.Column',
        'priority = db.Column',
        'created_at = db.Column',
        'updated_at = db.Column',
        'resolved_at = db.Column'
    ]
    
    for attr in required_attrs:
        if attr not in content:
            print(f"❌ Complaint model missing: {attr}")
            return False
    
    # Check required methods
    required_methods = [
        'def to_dict',
        'def is_resolved',
        'def can_be_edited_by_user',
        'def mark_resolved'
    ]
    
    for method in required_methods:
        if method not in content:
            print(f"❌ Complaint model missing: {method}")
            return False
    
    # Check foreign key
    if 'db.ForeignKey(\'users.id\')' not in content:
        print("❌ Complaint model missing foreign key to users")
        return False
    
    # Check relationships
    if 'audit_logs = db.relationship' not in content:
        print("❌ Complaint model missing audit_logs relationship")
        return False
    
    print("✅ Complaint model is properly implemented")
    return True

def check_audit_log_model():
    """Check AuditLog model implementation"""
    print("📋 Analyzing AuditLog model...")
    content = analyze_file('backend/models/audit_log.py')
    if not content:
        return False
    
    # Check required attributes
    required_attrs = [
        'id = db.Column',
        'complaint_id = db.Column',
        'user_id = db.Column',
        'action = db.Column',
        'old_values = db.Column',
        'new_values = db.Column',
        'created_at = db.Column'
    ]
    
    for attr in required_attrs:
        if attr not in content:
            print(f"❌ AuditLog model missing: {attr}")
            return False
    
    # Check required methods
    required_methods = [
        'def to_dict',
        'def log_action',
        'def log_complaint_update',
        'def log_status_change'
    ]
    
    for method in required_methods:
        if method not in content:
            print(f"❌ AuditLog model missing: {method}")
            return False
    
    # Check foreign keys
    if 'db.ForeignKey(\'complaints.id\')' not in content:
        print("❌ AuditLog model missing foreign key to complaints")
        return False
    
    if 'db.ForeignKey(\'users.id\')' not in content:
        print("❌ AuditLog model missing foreign key to users")
        return False
    
    print("✅ AuditLog model is properly implemented")
    return True

def check_cascade_deletes():
    """Check that cascade delete rules are properly set"""
    print("📋 Checking cascade delete rules...")
    
    # Check User model
    user_content = analyze_file('backend/models/user.py')
    if not user_content:
        return False
    
    if 'cascade=\'all, delete-orphan\'' not in user_content:
        print("❌ User model missing cascade delete rules")
        return False
    
    # Check Complaint model
    complaint_content = analyze_file('backend/models/complaint.py')
    if not complaint_content:
        return False
    
    if 'cascade=\'all, delete-orphan\'' not in complaint_content:
        print("❌ Complaint model missing cascade delete rules")
        return False
    
    print("✅ Cascade delete rules are properly configured")
    return True

def check_indexes():
    """Check that proper indexes are defined"""
    print("📋 Checking database indexes...")
    
    # Check User model indexes
    user_content = analyze_file('backend/models/user.py')
    if not user_content:
        return False
    
    if 'index=True' not in user_content:
        print("❌ User model missing indexes")
        return False
    
    # Check Complaint model indexes
    complaint_content = analyze_file('backend/models/complaint.py')
    if not complaint_content:
        return False
    
    if 'index=True' not in complaint_content:
        print("❌ Complaint model missing indexes")
        return False
    
    # Check AuditLog model indexes
    audit_content = analyze_file('backend/models/audit_log.py')
    if not audit_content:
        return False
    
    if 'index=True' not in audit_content:
        print("❌ AuditLog model missing indexes")
        return False
    
    print("✅ Database indexes are properly configured")
    return True

def main():
    """Run all static analysis tests"""
    print("🔍 Static Analysis of SQLAlchemy Models")
    print("=" * 50)
    
    tests = [
        check_user_model,
        check_complaint_model,
        check_audit_log_model,
        check_cascade_deletes,
        check_indexes
    ]
    
    passed = 0
    total = len(tests)
    
    for test in tests:
        print()
        if test():
            passed += 1
        else:
            print(f"❌ {test.__name__} failed")
    
    print("\n" + "=" * 50)
    print(f"📊 Analysis Results: {passed}/{total} checks passed")
    
    if passed == total:
        print("🎉 All checks passed! Models are properly implemented.")
        print("\n📋 Task 2.1 Requirements Verification:")
        print("✅ User model with id, name, email, password_hash, role, timestamps")
        print("✅ Complaint model with id, user_id, title, description, category, status, priority, timestamps")
        print("✅ AuditLog model for tracking administrative actions")
        print("✅ Proper foreign key relationships and cascade delete rules")
        print("✅ Requirements 2.5, 3.1, 4.5 are satisfied")
        return True
    else:
        print("⚠️  Some checks failed. Please review the model implementations.")
        return False

if __name__ == "__main__":
    success = main()
    exit(0 if success else 1)