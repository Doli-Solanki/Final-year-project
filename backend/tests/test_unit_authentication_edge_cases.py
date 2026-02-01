#!/usr/bin/env python3
"""
Unit Tests for Authentication Edge Cases
Validates: Requirements 1.4, 8.2
Tests invalid credentials, expired tokens, malformed tokens, password hashing and verification
"""

import pytest
import json
import tempfile
import os
import time
from datetime import datetime, timedelta
from unittest.mock import patch, MagicMock
from flask_jwt_extended import create_access_token, decode_token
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
    app.config['JWT_ACCESS_TOKEN_EXPIRES'] = timedelta(seconds=1)  # Short expiry for testing
    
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

@pytest.fixture
def test_user(app):
    """Create a test user"""
    with app.app_context():
        user = User(name="Test User", email="test@example.com", role='user')
        user.set_password("testpassword123")
        db.session.add(user)
        db.session.commit()
        return user

class TestInvalidCredentials:
    """Test various invalid credential scenarios"""
    
    def test_login_with_nonexistent_email(self, client, app):
        """Test login with email that doesn't exist"""
        login_data = {
            'email': 'nonexistent@example.com',
            'password': 'anypassword'
        }
        
        response = client.post('/api/auth/login',
                             data=json.dumps(login_data),
                             content_type='application/json')
        
        assert response.status_code == 401
        response_data = json.loads(response.data)
        assert response_data['success'] is False
        assert 'Invalid email or password' in response_data['error']['message']
    
    def test_login_with_wrong_password(self, client, test_user):
        """Test login with correct email but wrong password"""
        login_data = {
            'email': test_user.email,
            'password': 'wrongpassword'
        }
        
        response = client.post('/api/auth/login',
                             data=json.dumps(login_data),
                             content_type='application/json')
        
        assert response.status_code == 401
        response_data = json.loads(response.data)
        assert response_data['success'] is False
        assert 'Invalid email or password' in response_data['error']['message']
    
    def test_login_with_empty_email(self, client):
        """Test login with empty email"""
        login_data = {
            'email': '',
            'password': 'testpassword123'
        }
        
        response = client.post('/api/auth/login',
                             data=json.dumps(login_data),
                             content_type='application/json')
        
        assert response.status_code == 400
        response_data = json.loads(response.data)
        assert response_data['success'] is False
    
    def test_login_with_empty_password(self, client, test_user):
        """Test login with empty password"""
        login_data = {
            'email': test_user.email,
            'password': ''
        }
        
        response = client.post('/api/auth/login',
                             data=json.dumps(login_data),
                             content_type='application/json')
        
        assert response.status_code == 400
        response_data = json.loads(response.data)
        assert response_data['success'] is False
    
    def test_login_with_missing_fields(self, client):
        """Test login with missing required fields"""
        # Missing password
        response = client.post('/api/auth/login',
                             data=json.dumps({'email': 'test@example.com'}),
                             content_type='application/json')
        assert response.status_code == 400
        
        # Missing email
        response = client.post('/api/auth/login',
                             data=json.dumps({'password': 'password123'}),
                             content_type='application/json')
        assert response.status_code == 400
        
        # Missing both
        response = client.post('/api/auth/login',
                             data=json.dumps({}),
                             content_type='application/json')
        assert response.status_code == 400
    
    def test_login_with_invalid_json(self, client):
        """Test login with malformed JSON"""
        response = client.post('/api/auth/login',
                             data='invalid json',
                             content_type='application/json')
        
        assert response.status_code == 400
    
    def test_login_without_content_type(self, client, test_user):
        """Test login without proper content type"""
        login_data = {
            'email': test_user.email,
            'password': 'testpassword123'
        }
        
        response = client.post('/api/auth/login',
                             data=json.dumps(login_data))
        
        assert response.status_code == 400

class TestExpiredTokens:
    """Test expired token scenarios"""
    
    def test_expired_token_access(self, client, test_user, app):
        """Test access with expired token"""
        with app.app_context():
            # Create token with very short expiry
            expired_token = create_access_token(
                identity=str(test_user.id),
                additional_claims={'role': test_user.role},
                expires_delta=timedelta(seconds=-1)  # Already expired
            )
            
            headers = {'Authorization': f'Bearer {expired_token}'}
            response = client.get('/api/complaints', headers=headers)
            
            assert response.status_code == 401
            response_data = json.loads(response.data)
            assert response_data['success'] is False
            assert 'expired' in response_data['error']['message'].lower()
    
    def test_token_expiry_timing(self, client, test_user, app):
        """Test that tokens expire at the correct time"""
        with app.app_context():
            # Login to get a token with short expiry
            login_data = {
                'email': test_user.email,
                'password': 'testpassword123'
            }
            
            response = client.post('/api/auth/login',
                                 data=json.dumps(login_data),
                                 content_type='application/json')
            
            token = json.loads(response.data)['token']
            headers = {'Authorization': f'Bearer {token}'}
            
            # Token should work immediately
            response = client.get('/api/complaints', headers=headers)
            assert response.status_code == 200
            
            # Wait for token to expire (configured for 1 second)
            time.sleep(2)
            
            # Token should now be expired
            response = client.get('/api/complaints', headers=headers)
            assert response.status_code == 401

class TestMalformedTokens:
    """Test various malformed token scenarios"""
    
    def test_invalid_token_format(self, client):
        """Test with completely invalid token format"""
        invalid_tokens = [
            'invalid_token',
            'Bearer',
            'Bearer ',
            'Bearer invalid.token.format',
            'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.invalid',
            'NotBearer validtoken',
            'Bearer ' + 'a' * 500,  # Very long invalid token
        ]
        
        for invalid_token in invalid_tokens:
            headers = {'Authorization': invalid_token}
            response = client.get('/api/complaints', headers=headers)
            assert response.status_code == 401
    
    def test_token_with_wrong_signature(self, client, test_user, app):
        """Test token with wrong signature"""
        with app.app_context():
            # Create token with different secret
            with patch('app.create_app') as mock_create_app:
                mock_app = MagicMock()
                mock_app.config = {'JWT_SECRET_KEY': 'different_secret'}
                mock_create_app.return_value = mock_app
                
                # This would create a token with wrong signature
                # For testing, we'll use a manually crafted invalid token
                invalid_token = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxIiwicm9sZSI6InVzZXIifQ.wrong_signature'
                
                headers = {'Authorization': f'Bearer {invalid_token}'}
                response = client.get('/api/complaints', headers=headers)
                assert response.status_code == 401
    
    def test_token_with_missing_claims(self, client, app):
        """Test token with missing required claims"""
        with app.app_context():
            # Create token without role claim
            token_without_role = create_access_token(identity="1")
            
            headers = {'Authorization': f'Bearer {token_without_role}'}
            response = client.get('/api/admin/complaints', headers=headers)
            
            # Should fail admin access due to missing role claim
            assert response.status_code == 403
    
    def test_token_with_invalid_user_id(self, client, app):
        """Test token with non-existent user ID"""
        with app.app_context():
            # Create token for non-existent user
            invalid_token = create_access_token(
                identity="99999",  # Non-existent user ID
                additional_claims={'role': 'user'}
            )
            
            headers = {'Authorization': f'Bearer {invalid_token}'}
            response = client.get('/api/auth/profile', headers=headers)
            
            assert response.status_code == 404

class TestPasswordHashingEdgeCases:
    """Test password hashing and verification edge cases"""
    
    def test_password_hashing_consistency(self, app):
        """Test that password hashing is consistent"""
        with app.app_context():
            user = User(name="Test", email="test@example.com", role='user')
            password = "testpassword123"
            
            user.set_password(password)
            
            # Hash should not be the original password
            assert user.password_hash != password
            
            # Hash should be bcrypt format
            assert user.password_hash.startswith('$2b$')
            assert len(user.password_hash) > 50
            
            # Verification should work
            assert user.check_password(password) is True
            assert user.check_password('wrong') is False
    
    def test_password_hashing_uniqueness(self, app):
        """Test that same password produces different hashes (salt)"""
        with app.app_context():
            password = "samepassword123"
            
            user1 = User(name="User1", email="user1@example.com", role='user')
            user1.set_password(password)
            
            user2 = User(name="User2", email="user2@example.com", role='user')
            user2.set_password(password)
            
            # Hashes should be different due to salt
            assert user1.password_hash != user2.password_hash
            
            # But both should verify the same password
            assert user1.check_password(password) is True
            assert user2.check_password(password) is True
    
    def test_password_edge_cases(self, app):
        """Test password verification with edge cases"""
        with app.app_context():
            user = User(name="Test", email="test@example.com", role='user')
            password = "testpassword123"
            user.set_password(password)
            
            # Test various wrong passwords
            wrong_passwords = [
                '',  # Empty password
                ' ',  # Space
                password + ' ',  # Extra space
                ' ' + password,  # Leading space
                password.upper(),  # Different case
                password[:-1],  # Missing last character
                'x' + password,  # Extra character
                password[::-1],  # Reversed
            ]
            
            for wrong_password in wrong_passwords:
                assert user.check_password(wrong_password) is False
    
    def test_password_with_special_characters(self, app):
        """Test password hashing with special characters"""
        with app.app_context():
            special_passwords = [
                "password!@#$%^&*()",
                "пароль123",  # Cyrillic
                "密码123",  # Chinese
                "🔒password🔑",  # Emojis
                "pass\nword",  # Newline
                "pass\tword",  # Tab
                "pass\"word'",  # Quotes
            ]
            
            for password in special_passwords:
                user = User(name="Test", email=f"test{len(password)}@example.com", role='user')
                user.set_password(password)
                
                assert user.check_password(password) is True
                assert user.check_password(password + 'x') is False

class TestRegistrationEdgeCases:
    """Test registration edge cases"""
    
    def test_registration_with_invalid_email_formats(self, client):
        """Test registration with various invalid email formats"""
        invalid_emails = [
            'notanemail',
            '@example.com',
            'user@',
            'user..user@example.com',
            'user@.com',
            'user@com',
            '',
            ' ',
            'user name@example.com',  # Space in email
        ]
        
        for invalid_email in invalid_emails:
            register_data = {
                'name': 'Test User',
                'email': invalid_email,
                'password': 'validpassword123',
                'role': 'user'
            }
            
            response = client.post('/api/auth/register',
                                 data=json.dumps(register_data),
                                 content_type='application/json')
            
            assert response.status_code == 400
    
    def test_registration_with_weak_passwords(self, client):
        """Test registration with weak passwords"""
        weak_passwords = [
            '',  # Empty
            '123',  # Too short
            'pass',  # Too short
            '1234567',  # 7 characters (minimum is 8)
        ]
        
        for weak_password in weak_passwords:
            register_data = {
                'name': 'Test User',
                'email': 'test@example.com',
                'password': weak_password,
                'role': 'user'
            }
            
            response = client.post('/api/auth/register',
                                 data=json.dumps(register_data),
                                 content_type='application/json')
            
            assert response.status_code == 400
    
    def test_registration_duplicate_email_case_insensitive(self, client, app):
        """Test that duplicate emails are rejected regardless of case"""
        with app.app_context():
            # Register first user
            register_data = {
                'name': 'Test User 1',
                'email': 'test@example.com',
                'password': 'password123',
                'role': 'user'
            }
            
            response = client.post('/api/auth/register',
                                 data=json.dumps(register_data),
                                 content_type='application/json')
            assert response.status_code == 201
            
            # Try to register with same email in different case
            duplicate_data = {
                'name': 'Test User 2',
                'email': 'TEST@EXAMPLE.COM',
                'password': 'password456',
                'role': 'user'
            }
            
            response = client.post('/api/auth/register',
                                 data=json.dumps(duplicate_data),
                                 content_type='application/json')
            assert response.status_code == 409

class TestConcurrencyEdgeCases:
    """Test edge cases related to concurrent access"""
    
    def test_concurrent_registration_same_email(self, client, app):
        """Test concurrent registration attempts with same email"""
        # This is a simplified test - in real scenarios you'd use threading
        with app.app_context():
            register_data = {
                'name': 'Test User',
                'email': 'concurrent@example.com',
                'password': 'password123',
                'role': 'user'
            }
            
            # First registration should succeed
            response1 = client.post('/api/auth/register',
                                  data=json.dumps(register_data),
                                  content_type='application/json')
            assert response1.status_code == 201
            
            # Second registration with same email should fail
            response2 = client.post('/api/auth/register',
                                  data=json.dumps(register_data),
                                  content_type='application/json')
            assert response2.status_code == 409

if __name__ == '__main__':
    print("🧪 Unit Tests for Authentication Edge Cases")
    print("=" * 50)
    print("✅ Tests invalid credentials scenarios")
    print("✅ Tests expired token handling")
    print("✅ Tests malformed token validation")
    print("✅ Tests password hashing edge cases")
    print("✅ Tests registration validation")
    print("✅ Tests concurrency scenarios")
    print("=" * 50)
    print("Run with: pytest backend/tests/test_unit_authentication_edge_cases.py -v")