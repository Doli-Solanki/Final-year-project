#!/usr/bin/env python3
"""
Basic test script for SQLAlchemy models
This script tests the models without requiring a full database setup
"""

import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

def test_model_imports():
    """Test that all models can be imported successfully"""
    try:
        from models.user import User
        from models.complaint import Complaint
        from models.audit_log import AuditLog
        print("✅ All models imported successfully")
        return True
    except ImportError as e:
        print(f"❌ Import error: {e}")
        return False

def test_model_attributes():
    """Test that models have the required attributes"""
    try:
        from models.user import User
        from models.complaint import Complaint
        from models.audit_log import AuditLog
        
        # Test User model attributes
        user_attrs = ['id', 'name', 'email', 'password_hash', 'role', 'created_at', 'updated_at']
        for attr in user_attrs:
            if not hasattr(User, attr):
                print(f"❌ User model missing attribute: {attr}")
                return False
        print("✅ User model has all required attributes")
        
        # Test Complaint model attributes
        complaint_attrs = ['id', 'user_id', 'title', 'description', 'category', 'status', 'priority', 'created_at', 'updated_at', 'resolved_at']
        for attr in complaint_attrs:
            if not hasattr(Complaint, attr):
                print(f"❌ Complaint model missing attribute: {attr}")
                return False
        print("✅ Complaint model has all required attributes")
        
        # Test AuditLog model attributes
        audit_attrs = ['id', 'complaint_id', 'user_id', 'action', 'old_values', 'new_values', 'created_at']
        for attr in audit_attrs:
            if not hasattr(AuditLog, attr):
                print(f"❌ AuditLog model missing attribute: {attr}")
                return False
        print("✅ AuditLog model has all required attributes")
        
        return True
    except Exception as e:
        print(f"❌ Error testing attributes: {e}")
        return False

def test_model_methods():
    """Test that models have the required methods"""
    try:
        from models.user import User
        from models.complaint import Complaint
        from models.audit_log import AuditLog
        
        # Test User model methods
        user_methods = ['set_password', 'check_password', 'to_dict', 'is_admin']
        for method in user_methods:
            if not hasattr(User, method):
                print(f"❌ User model missing method: {method}")
                return False
        print("✅ User model has all required methods")
        
        # Test Complaint model methods
        complaint_methods = ['to_dict', 'is_resolved', 'can_be_edited_by_user', 'mark_resolved']
        for method in complaint_methods:
            if not hasattr(Complaint, method):
                print(f"❌ Complaint model missing method: {method}")
                return False
        print("✅ Complaint model has all required methods")
        
        # Test AuditLog model methods
        audit_methods = ['to_dict', 'log_action', 'log_complaint_update', 'log_status_change']
        for method in audit_methods:
            if not hasattr(AuditLog, method):
                print(f"❌ AuditLog model missing method: {method}")
                return False
        print("✅ AuditLog model has all required methods")
        
        return True
    except Exception as e:
        print(f"❌ Error testing methods: {e}")
        return False

def test_model_relationships():
    """Test that model relationships are properly defined"""
    try:
        from models.user import User
        from models.complaint import Complaint
        from models.audit_log import AuditLog
        
        # Test User relationships
        if not hasattr(User, 'complaints'):
            print("❌ User model missing 'complaints' relationship")
            return False
        if not hasattr(User, 'audit_logs'):
            print("❌ User model missing 'audit_logs' relationship")
            return False
        print("✅ User model has all required relationships")
        
        # Test Complaint relationships
        if not hasattr(Complaint, 'audit_logs'):
            print("❌ Complaint model missing 'audit_logs' relationship")
            return False
        print("✅ Complaint model has all required relationships")
        
        return True
    except Exception as e:
        print(f"❌ Error testing relationships: {e}")
        return False

def main():
    """Run all model tests"""
    print("🧪 Testing SQLAlchemy Models for Smart Complaint Management System")
    print("=" * 70)
    
    tests = [
        test_model_imports,
        test_model_attributes,
        test_model_methods,
        test_model_relationships
    ]
    
    passed = 0
    total = len(tests)
    
    for test in tests:
        print(f"\n📋 Running {test.__name__}...")
        if test():
            passed += 1
        else:
            print(f"❌ {test.__name__} failed")
    
    print("\n" + "=" * 70)
    print(f"📊 Test Results: {passed}/{total} tests passed")
    
    if passed == total:
        print("🎉 All tests passed! Models are properly implemented.")
        return True
    else:
        print("⚠️  Some tests failed. Please check the model implementations.")
        return False

if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)