#!/usr/bin/env python3
"""
Property-Based Tests for Admin Universal Access and Role-Based Access
Feature: smart-complaint-management-system
Property 3: Role-Based Access Enforcement
Property 5: Admin Universal Access
Validates: Requirements 2.1, 2.2, 2.3, 2.4, 4.1, 4.2, 4.3, 4.4
"""

import pytest
import json
import tempfile
import os
from hypothesis import given, strategies as st, settings, assume
from app import create_app
from database import db
from models.user import User
from models.complaint import Complaint

# Test configuration
@pytest.fixture(scope='function')
def app():
    """Create test app with temporary database"""
    db_fd, db_path = tempfile.mkstemp()
    
    app = create_app()
    app.config['TESTING'] = True
    app.config['SQLALCHEMY_DATABASE_URI'] = f'sqlite:///{db_path}'
    app.config['WTF_CSRF_ENABLED'] = False
    app.config['JWT_SECRET_KEY'] = 'test-jwt-secret-key'
    
    with app.app_context():
        db.create_all()
        yield app
        db.drop_all()
    
    os.close(db_fd)
    os.unlink(db_path)

@pytest.fixture
def client(app):
    """Create test client"""
    return app.test_client()

# Hypothesis strategies
valid_names = st.text(min_size=1, max_size=100).filter(lambda x: x.strip())
valid_emails = st.emails()
valid_passwords = st.text(min_size=8, max_size=50).filter(lambda x: len(x.strip()) >= 8)
complaint_titles = st.text(min_size=1, max_size=200).filter(lambda x: x.strip())
complaint_descriptions = st.text(min_size=10, max_size=1000).filter(lambda x: x.strip())
complaint_categories = st.sampled_from(['technical', 'billing', 'service', 'other'])
complaint_statuses = st.sampled_from(['pending', 'in_progress', 'resolved', 'closed'])

class TestAdminUniversalAccess:
    """Property 5: Admin Universal Access
    
    For any admin user, the system should provide access to all complaints 
    and administrative functions without user-based restrictions.
    """
    
    @given(
        admin_data=st.tuples(valid_names, valid_emails, valid_passwords),
        users_data=st.lists(
            st.tuples(valid_names, valid_emails, valid_passwords),
            min_size=2, max_size=4, unique_by=lambda x: x[1]
        ),
        complaints_per_user=st.integers(min_value=1, max_value=3)
    )
    @settings(max_examples=8, deadline=15000)
    def test_admin_universal_access_property(self, app, client, admin_data, users_data, complaints_per_user):
        """Feature: smart-complaint-management-system, Property 5: Admin Universal Access"""
        with app.app_context():
            admin_name, admin_email, admin_password = admin_data
            assume(admin_email not in [email for _, email, _ in users_data])
            
            # Create admin user
            admin = User(name=admin_name, email=admin_email, role='admin')
            admin.set_password(admin_password)
            db.session.add(admin)
            
            # Create regular users
            users = []
            for name, email, password in users_data:
                user = User(name=name, email=email, role='user')
                user.set_password(password)
                db.session.add(user)
                users.append(user)
            
            db.session.commit()
            
            # Get admin token
            admin_login = client.post('/api/auth/login',
                                    data=json.dumps({'email': admin_email, 'password': admin_password}),
                                    content_type='application/json')
            admin_token = json.loads(admin_login.data)['token']
            admin_headers = {'Authorization': f'Bearer {admin_token}'}
            
            # Create complaints for each user
            total_complaints = 0
            user_complaint_ids = {}
            
            for user in users:
                user_complaint_ids[user.id] = []
                for i in range(complaints_per_user):
                    complaint = Complaint(
                        user_id=user.id,
                        title=f'Complaint {i+1} by {user.name}',
                        description=f'Description for complaint {i+1}',
                        category='technical',
                        priority='medium'
                    )
                    db.session.add(complaint)
                    db.session.commit()
                    user_complaint_ids[user.id].append(complaint.id)
                    total_complaints += 1
            
            # Property: Admin should be able to access ALL complaints
            admin_complaints_response = client.get('/api/admin/complaints', headers=admin_headers)
            assert admin_complaints_response.status_code == 200
            
            admin_complaints_data = json.loads(admin_complaints_response.data)
            assert admin_complaints_data['success'] is True
            admin_complaints = admin_complaints_data['complaints']
            
            # Should see all complaints from all users
            assert len(admin_complaints) == total_complaints
            
            # Property: Admin should be able to access statistics
            stats_response = client.get('/api/admin/statistics', headers=admin_headers)
            assert stats_response.status_code == 200
            
            stats_data = json.loads(stats_response.data)
            assert stats_data['success'] is True
            assert stats_data['statistics']['totals']['complaints'] == total_complaints
            assert stats_data['statistics']['totals']['users'] == len(users)
            
            # Property: Admin should be able to update any complaint status
            for user_id, complaint_ids in user_complaint_ids.items():
                for complaint_id in complaint_ids:
                    update_data = {'status': 'in_progress'}
                    update_response = client.put(f'/api/admin/complaints/{complaint_id}',
                                               data=json.dumps(update_data),
                                               content_type='application/json',
                                               headers=admin_headers)
                    
                    assert update_response.status_code == 200
                    updated_complaint = json.loads(update_response.data)['complaint']
                    assert updated_complaint['status'] == 'in_progress'

class TestRoleBasedAccessEnforcement:
    """Property 3: Role-Based Access Enforcement
    
    For any user with a specific role, the system should grant access only 
    to resources and operations permitted for that role, denying access 
    to unauthorized endpoints.
    """
    
    @given(
        admin_data=st.tuples(valid_names, valid_emails, valid_passwords),
        user_data=st.tuples(valid_names, valid_emails, valid_passwords)
    )
    @settings(max_examples=15, deadline=8000)
    def test_role_based_access_enforcement_property(self, app, client, admin_data, user_data):
        """Feature: smart-complaint-management-system, Property 3: Role-Based Access Enforcement"""
        with app.app_context():
            admin_name, admin_email, admin_password = admin_data
            user_name, user_email, user_password = user_data
            assume(admin_email != user_email)
            
            # Create admin and regular user
            admin = User(name=admin_name, email=admin_email, role='admin')
            admin.set_password(admin_password)
            user = User(name=user_name, email=user_email, role='user')
            user.set_password(user_password)
            
            db.session.add(admin)
            db.session.add(user)
            db.session.commit()
            
            # Get tokens
            admin_login = client.post('/api/auth/login',
                                    data=json.dumps({'email': admin_email, 'password': admin_password}),
                                    content_type='application/json')
            admin_token = json.loads(admin_login.data)['token']
            
            user_login = client.post('/api/auth/login',
                                   data=json.dumps({'email': user_email, 'password': user_password}),
                                   content_type='application/json')
            user_token = json.loads(user_login.data)['token']
            
            admin_headers = {'Authorization': f'Bearer {admin_token}'}
            user_headers = {'Authorization': f'Bearer {user_token}'}
            
            # Create a complaint
            complaint = Complaint(
                user_id=user.id,
                title='Test Complaint',
                description='Test Description',
                category='technical'
            )
            db.session.add(complaint)
            db.session.commit()
            
            # Property: Admin should have access to admin endpoints
            admin_endpoints = [
                '/api/admin/complaints',
                '/api/admin/statistics',
                '/api/admin/users'
            ]
            
            for endpoint in admin_endpoints:
                response = client.get(endpoint, headers=admin_headers)
                assert response.status_code == 200, f"Admin should access {endpoint}"
            
            # Property: Regular user should be denied access to admin endpoints
            for endpoint in admin_endpoints:
                response = client.get(endpoint, headers=user_headers)
                assert response.status_code == 403, f"User should be denied access to {endpoint}"
            
            # Property: Admin should be able to update complaint status
            update_response = client.put(f'/api/admin/complaints/{complaint.id}',
                                       data=json.dumps({'status': 'resolved'}),
                                       content_type='application/json',
                                       headers=admin_headers)
            assert update_response.status_code == 200
            
            # Property: Regular user should not be able to use admin complaint update
            user_update_response = client.put(f'/api/admin/complaints/{complaint.id}',
                                            data=json.dumps({'status': 'closed'}),
                                            content_type='application/json',
                                            headers=user_headers)
            assert user_update_response.status_code == 403
            
            # Property: Both should have access to their own profile
            admin_profile = client.get('/api/auth/profile', headers=admin_headers)
            assert admin_profile.status_code == 200
            
            user_profile = client.get('/api/auth/profile', headers=user_headers)
            assert user_profile.status_code == 200
            
            # Property: Regular user should have access to user endpoints
            user_complaints = client.get('/api/complaints', headers=user_headers)
            assert user_complaints.status_code == 200

    @given(
        complaint_data=st.tuples(complaint_titles, complaint_descriptions, complaint_categories),
        new_status=complaint_statuses
    )
    @settings(max_examples=10, deadline=5000)
    def test_admin_complaint_status_update_authority(self, app, client, complaint_data, new_status):
        """Test that admin can update any complaint status"""
        with app.app_context():
            # Create admin and user
            admin = User(name="Admin", email="admin@test.com", role='admin')
            admin.set_password("adminpass123")
            user = User(name="User", email="user@test.com", role='user')
            user.set_password("userpass123")
            
            db.session.add(admin)
            db.session.add(user)
            db.session.commit()
            
            # Get admin token
            admin_login = client.post('/api/auth/login',
                                    data=json.dumps({'email': 'admin@test.com', 'password': 'adminpass123'}),
                                    content_type='application/json')
            admin_token = json.loads(admin_login.data)['token']
            admin_headers = {'Authorization': f'Bearer {admin_token}'}
            
            # Create complaint
            title, description, category = complaint_data
            complaint = Complaint(
                user_id=user.id,
                title=title,
                description=description,
                category=category
            )
            db.session.add(complaint)
            db.session.commit()
            
            # Property: Admin should be able to update complaint to any valid status
            update_data = {'status': new_status}
            response = client.put(f'/api/admin/complaints/{complaint.id}',
                                data=json.dumps(update_data),
                                content_type='application/json',
                                headers=admin_headers)
            
            assert response.status_code == 200
            updated_complaint = json.loads(response.data)['complaint']
            assert updated_complaint['status'] == new_status

    @given(
        users_count=st.integers(min_value=1, max_value=5)
    )
    @settings(max_examples=8, deadline=8000)
    def test_admin_user_management_access(self, app, client, users_count):
        """Test that admin can access all user management functions"""
        with app.app_context():
            # Create admin
            admin = User(name="Admin", email="admin@test.com", role='admin')
            admin.set_password("adminpass123")
            db.session.add(admin)
            
            # Create multiple users
            for i in range(users_count):
                user = User(name=f"User {i+1}", email=f"user{i+1}@test.com", role='user')
                user.set_password("userpass123")
                db.session.add(user)
            
            db.session.commit()
            
            # Get admin token
            admin_login = client.post('/api/auth/login',
                                    data=json.dumps({'email': 'admin@test.com', 'password': 'adminpass123'}),
                                    content_type='application/json')
            admin_token = json.loads(admin_login.data)['token']
            admin_headers = {'Authorization': f'Bearer {admin_token}'}
            
            # Property: Admin should be able to view all users
            users_response = client.get('/api/admin/users', headers=admin_headers)
            assert users_response.status_code == 200
            
            users_data = json.loads(users_response.data)
            assert users_data['success'] is True
            assert len(users_data['users']) == users_count + 1  # +1 for admin

if __name__ == '__main__':
    print("👑 Property-Based Tests for Admin Access and Role-Based Control")
    print("=" * 50)
    print("✅ Property 3: Role-Based Access Enforcement")
    print("✅ Property 5: Admin Universal Access")
    print("✅ Tests validate admin can access all complaints")
    print("✅ Tests validate role-based endpoint restrictions")
    print("✅ Tests validate admin status update authority")
    print("✅ Tests validate user management access")
    print("=" * 50)
    print("Run with: pytest backend/tests/test_property_admin_access.py -v")