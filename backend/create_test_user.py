#!/usr/bin/env python3
"""
Create test users for the Smart Complaint Management System
"""

from app import create_app
from database import db
from models.user import User

def create_test_users():
    """Create test users for development"""
    app = create_app()
    
    with app.app_context():
        # Create tables if they don't exist
        db.create_all()
        
        # Check if admin user already exists
        admin_user = User.query.filter_by(email='admin@complaint-system.com').first()
        if not admin_user:
            admin_user = User(
                name='System Administrator',
                email='admin@complaint-system.com',
                role='admin'
            )
            admin_user.set_password('admin123')
            db.session.add(admin_user)
            print("✅ Created admin user: admin@complaint-system.com / admin123")
        else:
            print("ℹ️  Admin user already exists")
        
        # Check if test user already exists
        test_user = User.query.filter_by(email='user@example.com').first()
        if not test_user:
            test_user = User(
                name='Test User',
                email='user@example.com',
                role='user'
            )
            test_user.set_password('user123')
            db.session.add(test_user)
            print("✅ Created test user: user@example.com / user123")
        else:
            print("ℹ️  Test user already exists")
        
        # Commit changes
        db.session.commit()
        print("🎉 Test users created successfully!")

if __name__ == '__main__':
    create_test_users()