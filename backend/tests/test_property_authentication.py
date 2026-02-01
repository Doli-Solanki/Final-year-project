#!/usr/bin/env python3
"""
Property-Based Tests for Authentication System
Feature: smart-complaint-management-system
Property 2: Authentication Token Consistency
Validates: Requirements 1.3, 2.5
"""

import pytest
import json
import tempfile
import os
from hypothesis import given, strategies as st, settings, assume
from flask_jwt_extended import decode_token
from app import create_app
from database import db
from models.user import User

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
user_roles = st.sampled_from(['user', 'admin'])

class TestAuthenticationTokenConsistency:
    """Property 2: Authentication Token Consistency
    
    For any valid user credentials, successful authentication should return 
    a JWT token that contains accurate user information and role claims.
    """
    
    @given(
        name=valid_names,
        email=valid_emails,
        password=valid_passwords,
        role=user_roles
    )
    @settings(max_examples=30, deadline=5000)
    def test_authentication_token_consistency_property(self, app, client, name, email, password, role):
        """Feature: smart-complaint-management-system, Property 2: Authentication Token Consistency"""
        with app.app_context():
            # Create user for testing
            user = User(name=name, email=email, role=role)
            user.set_password(password)
            db.session.add(user)
            db.session.commit()
            
            # Test login with valid credentials
            login_data = {
                'email': email,
                'password': password
            }
            
            response = client.post('/api/auth/login', 
                                 data=json.dumps(login_data),
                                 content_type='application/json')
            
            # Property: Valid credentials should return successful response with token
            assert response.status_code == 200
            response_data = json.loads(response.data)
            assert response_data['success'] is True
            assert 'token' in response_data
            assert 'user' in response_data
            
            # Property: Token should contain accurate user information
            token = response_data['token']
            assert token is not None and len(token) > 50  # JWT tokens are long
            
            # Decode token and verify claims
            decoded_token = decode_token(token)
            assert decoded_token['sub'] == str(user.id)  # Subject should be user ID
            assert decoded_token['role'] == role  # Role claim should match
            
            # Property: User data in response should match database
            user_data = response_data['user']
            assert user_data['id'] == user.id
            assert user_data['name'] == name
            assert user_data['email'] == email
            assert user_data['role'] == role
            assert 'password_hash' not in user_data  # Password should not be exposed
            
            # Property: Invalid credentials should be rejected
            invalid_login_data = {
                'email': email,
                'password': password + 'wrong'
            }
            
            invalid_response = client.post('/api/auth/login',
                                         data=json.dumps(invalid_login_data),
                                         content_type='application/json')
            
            assert invalid_response.status_code == 401
            invalid_response_data = json.loads(invalid_response.data)
            assert invalid_response_data['success'] is False
            assert 'token' not in invalid_response_data

    @given(
        registration_data=st.tuples(valid_names, valid_emails, valid_passwords, user_roles)
    )
    @settings(max_examples=20, deadline=5000)
    def test_registration_token_consistency(self, app, client, registration_data):
        """Test that registration returns consistent tokens"""
        with app.app_context():
            name, email, password, role = registration_data
            
            # Test registration
            register_data = {
                'name': name,
                'email': email,
                'password': password,
                'role': role
            }
            
            response = client.post('/api/auth/register',
                                 data=json.dumps(register_data),
                                 content_type='application/json')
            
            # Property: Valid registration should return token
            assert response.status_code == 201
            response_data = json.loads(response.data)
            assert response_data['success'] is True
            assert 'token' in response_data
            
            # Property: Token should be valid and contain correct claims
            token = response_data['token']
            decoded_token = decode_token(token)
            
            # Find the created user
            user = User.query.filter_by(email=email).first()
            assert user is not None
            
            assert decoded_token['sub'] == str(user.id)
            assert decoded_token['role'] == role
            
            # Property: Duplicate registration should be rejected
            duplicate_response = client.post('/api/auth/register',
                                           data=json.dumps(register_data),
                                           content_type='application/json')
            
            assert duplicate_response.status_code == 409
            duplicate_data = json.loads(duplicate_response.data)
            assert duplicate_data['success'] is False

    @given(
        users_data=st.lists(
            st.tuples(valid_names, valid_emails, valid_passwords, user_roles),
            min_size=2, max_size=5, unique_by=lambda x: x[1]  # Unique by email
        )
    )
    @settings(max_examples=10, deadline=10000)
    def test_multiple_user_token_uniqueness(self, app, client, users_data):
        """Test that different users get different tokens"""
        with app.app_context():
            tokens = []
            
            for name, email, password, role in users_data:
                # Register user
                register_data = {
                    'name': name,
                    'email': email,
                    'password': password,
                    'role': role
                }
                
                response = client.post('/api/auth/register',
                                     data=json.dumps(register_data),
                                     content_type='application/json')
                
                assert response.status_code == 201
                response_data = json.loads(response.data)
                token = response_data['token']
                tokens.append(token)
                
                # Verify token uniqueness
                decoded_token = decode_token(token)
                user = User.query.filter_by(email=email).first()
                assert decoded_token['sub'] == str(user.id)
                assert decoded_token['role'] == role
            
            # Property: All tokens should be unique
            assert len(tokens) == len(set(tokens))

class TestTokenValidationProperties:
    """Test JWT token validation properties"""
    
    @given(
        user_data=st.tuples(valid_names, valid_emails, valid_passwords, user_roles)
    )
    @settings(max_examples=20, deadline=5000)
    def test_protected_endpoint_token_validation(self, app, client, user_data):
        """Test that protected endpoints properly validate tokens"""
        with app.app_context():
            name, email, password, role = user_data
            
            # Create and login user
            user = User(name=name, email=email, role=role)
            user.set_password(password)
            db.session.add(user)
            db.session.commit()
            
            login_data = {'email': email, 'password': password}
            login_response = client.post('/api/auth/login',
                                       data=json.dumps(login_data),
                                       content_type='application/json')
            
            assert login_response.status_code == 200
            token = json.loads(login_response.data)['token']
            
            # Property: Valid token should allow access to protected endpoints
            headers = {'Authorization': f'Bearer {token}'}
            protected_response = client.get('/api/complaints', headers=headers)
            assert protected_response.status_code == 200
            
            # Property: Invalid token should be rejected
            invalid_headers = {'Authorization': 'Bearer invalid_token'}
            invalid_response = client.get('/api/complaints', headers=invalid_headers)
            assert invalid_response.status_code == 401
            
            # Property: Missing token should be rejected
            no_token_response = client.get('/api/complaints')
            assert no_token_response.status_code == 401

    @given(
        admin_data=st.tuples(valid_names, valid_emails, valid_passwords),
        user_data=st.tuples(valid_names, valid_emails, valid_passwords)
    )
    @settings(max_examples=15, deadline=5000)
    def test_role_based_access_token_validation(self, app, client, admin_data, user_data):
        """Test that role claims in tokens are properly enforced"""
        with app.app_context():
            # Create admin user
            admin_name, admin_email, admin_password = admin_data
            assume(admin_email != user_data[1])  # Different emails
            
            admin = User(name=admin_name, email=admin_email, role='admin')
            admin.set_password(admin_password)
            db.session.add(admin)
            
            # Create regular user
            user_name, user_email, user_password = user_data
            user = User(name=user_name, email=user_email, role='user')
            user.set_password(user_password)
            db.session.add(user)
            
            db.session.commit()
            
            # Get admin token
            admin_login = {'email': admin_email, 'password': admin_password}
            admin_response = client.post('/api/auth/login',
                                       data=json.dumps(admin_login),
                                       content_type='application/json')
            admin_token = json.loads(admin_response.data)['token']
            
            # Get user token
            user_login = {'email': user_email, 'password': user_password}
            user_response = client.post('/api/auth/login',
                                      data=json.dumps(user_login),
                                      content_type='application/json')
            user_token = json.loads(user_response.data)['token']
            
            # Property: Admin token should allow access to admin endpoints
            admin_headers = {'Authorization': f'Bearer {admin_token}'}
            admin_endpoint_response = client.get('/api/admin/complaints', headers=admin_headers)
            assert admin_endpoint_response.status_code == 200
            
            # Property: User token should be rejected from admin endpoints
            user_headers = {'Authorization': f'Bearer {user_token}'}
            user_admin_response = client.get('/api/admin/complaints', headers=user_headers)
            assert user_admin_response.status_code == 403

class TestPasswordSecurityProperties:
    """Test password security properties"""
    
    @given(
        password=valid_passwords
    )
    @settings(max_examples=30, deadline=3000)
    def test_password_hashing_consistency(self, app, password):
        """Test that password hashing is consistent and secure"""
        with app.app_context():
            user = User(name="Test User", email="test@example.com", role='user')
            user.set_password(password)
            
            # Property: Password should be hashed, not stored in plain text
            assert user.password_hash != password
            assert len(user.password_hash) > 50
            assert user.password_hash.startswith('$2b$')  # bcrypt format
            
            # Property: Same password should verify correctly
            assert user.check_password(password) is True
            
            # Property: Wrong password should not verify
            assert user.check_password(password + 'wrong') is False
            assert user.check_password('completely_different') is False
            
            # Property: Multiple hashes of same password should be different (salt)
            user2 = User(name="Test User 2", email="test2@example.com", role='user')
            user2.set_password(password)
            
            assert user.password_hash != user2.password_hash  # Different due to salt
            assert user2.check_password(password) is True  # But both verify correctly

if __name__ == '__main__':
    print("🔐 Property-Based Tests for Authentication System")
    print("=" * 50)
    print("✅ Property 2: Authentication Token Consistency")
    print("✅ Tests validate JWT token generation and validation")
    print("✅ Tests cover role-based access control")
    print("✅ Tests cover password security and hashing")
    print("✅ Tests cover token uniqueness and validation")
    print("=" * 50)
    print("Run with: pytest backend/tests/test_property_authentication.py -v")