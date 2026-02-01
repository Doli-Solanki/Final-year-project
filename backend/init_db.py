#!/usr/bin/env python3
"""
Database Initialization Script for Smart Complaint Management System
Requirements: 10.1, 10.2 - Database indexing and connection pooling

This script initializes the database with proper schema, indexes, and seed data.
Supports both SQLite (development) and MySQL (production) databases.

Usage:
    python init_db.py [--reset] [--seed-data]
    
Options:
    --reset     Drop existing tables and recreate them
    --seed-data Include sample data for testing
"""

import os
import sys
import argparse
from flask import Flask
from database import initialize_database, db
from models.user import User
from models.complaint import Complaint
from models.audit_log import AuditLog

def create_app():
    """Create Flask app for database initialization"""
    app = Flask(__name__)
    
    # Load configuration
    app.config['SECRET_KEY'] = os.environ.get('SECRET_KEY', 'init-secret')
    app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
    
    return app

def reset_database(app):
    """Drop all tables and recreate them"""
    with app.app_context():
        # Initialize database first
        from database import init_database
        init_database(app)
        
        print("Dropping existing tables...")
        db.drop_all()
        print("Creating new tables...")
        db.create_all()
        
        # Always create admin user after reset
        from database import seed_admin_user
        seed_admin_user(app)
        
        print("Database reset completed")

def seed_sample_data(app):
    """Seed database with sample data for testing"""
    with app.app_context():
        # Create sample user
        sample_user = User.query.filter_by(email='user@example.com').first()
        if not sample_user:
            sample_user = User(
                name='John Doe',
                email='user@example.com',
                role='user'
            )
            sample_user.set_password('user123')
            db.session.add(sample_user)
            db.session.commit()
            print("Sample user created: user@example.com / user123")
        
        # Create sample complaints
        if Complaint.query.count() == 0:
            complaints = [
                Complaint(
                    user_id=sample_user.id,
                    title='Login Issues',
                    description='Unable to login to the system with correct credentials',
                    category='technical',
                    priority='high'
                ),
                Complaint(
                    user_id=sample_user.id,
                    title='Billing Discrepancy',
                    description='Incorrect charges on my monthly bill',
                    category='billing',
                    priority='medium'
                ),
                Complaint(
                    user_id=sample_user.id,
                    title='Service Request',
                    description='Need assistance with account setup',
                    category='service',
                    priority='low'
                )
            ]
            
            for complaint in complaints:
                db.session.add(complaint)
            
            db.session.commit()
            print(f"Created {len(complaints)} sample complaints")

def verify_database_setup(app):
    """Verify database setup and display statistics"""
    with app.app_context():
        try:
            user_count = User.query.count()
            complaint_count = Complaint.query.count()
            admin_count = User.query.filter_by(role='admin').count()
            
            print("\n" + "="*50)
            print("DATABASE SETUP VERIFICATION")
            print("="*50)
            print(f"Total Users: {user_count}")
            print(f"Admin Users: {admin_count}")
            print(f"Total Complaints: {complaint_count}")
            
            # Check if admin user exists
            admin_user = User.query.filter_by(role='admin').first()
            if admin_user:
                print(f"Admin User: {admin_user.email}")
            else:
                print("WARNING: No admin user found!")
            
            # Display database URI (without password)
            db_uri = app.config['SQLALCHEMY_DATABASE_URI']
            if 'sqlite' in db_uri:
                print(f"Database: SQLite ({db_uri})")
            else:
                # Hide password in MySQL URI
                safe_uri = db_uri.split('@')[1] if '@' in db_uri else db_uri
                print(f"Database: MySQL (@{safe_uri})")
            
            print("="*50)
            print("Database initialization completed successfully!")
            
        except Exception as e:
            print(f"ERROR: Database verification failed: {e}")
            return False
    
    return True

def main():
    """Main initialization function"""
    parser = argparse.ArgumentParser(description='Initialize Smart Complaint Management System Database')
    parser.add_argument('--reset', action='store_true', help='Drop and recreate all tables')
    parser.add_argument('--seed-data', action='store_true', help='Include sample data for testing')
    parser.add_argument('--verify-only', action='store_true', help='Only verify database setup')
    
    args = parser.parse_args()
    
    # Create Flask app
    app = create_app()
    
    try:
        if args.verify_only:
            # Initialize database connection only
            from database import init_database
            init_database(app)
            verify_database_setup(app)
            return
        
        print("Initializing Smart Complaint Management System Database...")
        print(f"Environment: {os.environ.get('FLASK_ENV', 'development')}")
        
        if args.reset:
            reset_database(app)
            # Don't call initialize_database again after reset
            if args.seed_data:
                seed_sample_data(app)
        else:
            # Initialize database with proper configuration
            initialize_database(app)
            
            if args.seed_data:
                seed_sample_data(app)
        
        # Verify setup
        if verify_database_setup(app):
            print("\nDatabase is ready for use!")
            if not args.seed_data:
                print("\nTo add sample data, run: python init_db.py --seed-data")
        else:
            sys.exit(1)
            
    except Exception as e:
        print(f"ERROR: Database initialization failed: {e}")
        sys.exit(1)

if __name__ == '__main__':
    main()