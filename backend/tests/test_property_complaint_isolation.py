#!/usr/bin/env python3
"""
Property-Based Tests for Complaint Data Isolation
Feature: smart-complaint-management-system
Property 4: Complaint Data Isolation
Validates: Requirements 3.1, 3.2, 3.3, 3.4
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
complaint_priorities = st.sampled_from(['low', 'medium', 'high'])

class TestComplaintDataIsolation:
    """Property 4: Complaint Data Isolation
    
    For any user's complaint operations (create, read, update, delete), 
    the system should only allow access to complaints owned by that user, 
    maintaining strict data isolation.
    """
    
    @given(
        user1_data=st.tuples(valid_names, valid_emails, valid_passwords),
        user2_data=st.tuples(valid_names, valid_emails, valid_passwords),
        complaint_data=st.tuples(complaint_titles, complaint_descriptions, complaint_categories, complaint_priorities)
    )
    @settings(max_examples=20, deadline=10000)
    def test_complaint_data_isolation_property(self, app, client, user1_data, user2_data, complaint_data):
        """Feature: smart-complaint-management-system, Property 4: Complaint Data Isolation"""
        with app.app_context():
            name1, email1, password1 = user1_data
            name2, email2, password2 = user2_data
            assume(email1 != email2)  # Ensure different users
            
            # Create two users
            user1 = User(name=name1, email=email1, role='user')
            user1.set_password(password1)
            user2 = User(name=name2, email=email2, role='user')
            user2.set_password(password2)
            
            db.session.add(user1)
            db.session.add(user2)
            db.session.commit()
            
            # Login both users to get tokens
            login1_response = client.post('/api/auth/login',
                                        data=json.dumps({'email': email1, 'password': password1}),
                                        content_type='application/json')
            token1 = json.loads(login1_response.data)['token']
            
            login2_response = client.post('/api/auth/login',
                                        data=json.dumps({'email': email2, 'password': password2}),
                                        content_type='application/json')
            token2 = json.loads(login2_response.data)['token']
            
            # Create complaint for user1
            title, description, category, priority = complaint_data
            complaint_data_json = {
                'title': title,
                'description': description,
                'category': category,
                'priority': priority
            }
            
            headers1 = {'Authorization': f'Bearer {token1}'}
            create_response = client.post('/api/complaints',
                                        data=json.dumps(complaint_data_json),
                                        content_type='application/json',
                                        headers=headers1)
            
            assert create_response.status_code == 201
            complaint_id = json.loads(create_response.data)['complaint']['id']
            
            # Property: User1 should be able to access their own complaint
            get_response = client.get('/api/complaints', headers=headers1)
            assert get_response.status_code == 200
            user1_complaints = json.loads(get_response.data)['complaints']
            assert len(user1_complaints) == 1
            assert user1_complaints[0]['id'] == complaint_id
            
            # Property: User2 should NOT see user1's complaint
            headers2 = {'Authorization': f'Bearer {token2}'}
            get_response2 = client.get('/api/complaints', headers=headers2)
            assert get_response2.status_code == 200
            user2_complaints = json.loads(get_response2.data)['complaints']
            assert len(user2_complaints) == 0  # Should be empty
            
            # Property: User2 should NOT be able to access user1's specific complaint
            specific_get_response = client.get(f'/api/complaints/{complaint_id}', headers=headers2)
            assert specific_get_response.status_code == 404
            
            # Property: User2 should NOT be able to update user1's complaint
            update_data = {
                'title': 'Updated by User2',
                'description': 'This should not work',
                'category': 'other'
            }
            update_response = client.put(f'/api/complaints/{complaint_id}',
                                       data=json.dumps(update_data),
                                       content_type='application/json',
                                       headers=headers2)
            assert update_response.status_code == 404
            
            # Property: User2 should NOT be able to delete user1's complaint
            delete_response = client.delete(f'/api/complaints/{complaint_id}', headers=headers2)
            assert delete_response.status_code == 404
            
            # Property: User1 should still be able to access and modify their complaint
            user1_get_response = client.get(f'/api/complaints/{complaint_id}', headers=headers1)
            assert user1_get_response.status_code == 200
            
            # Verify complaint data hasn't been modified by user2's attempts
            complaint_data_response = json.loads(user1_get_response.data)['complaint']
            assert complaint_data_response['title'] == title  # Original title, not updated
            assert complaint_data_response['description'] == description

    @given(
        users_data=st.lists(
            st.tuples(valid_names, valid_emails, valid_passwords),
            min_size=3, max_size=5, unique_by=lambda x: x[1]  # Unique by email
        ),
        complaints_per_user=st.integers(min_value=1, max_value=3)
    )
    @settings(max_examples=10, deadline=15000)
    def test_multi_user_complaint_isolation(self, app, client, users_data, complaints_per_user):
        """Test complaint isolation with multiple users and complaints"""
        with app.app_context():
            users = []
            tokens = []
            
            # Create users and get tokens
            for name, email, password in users_data:
                user = User(name=name, email=email, role='user')
                user.set_password(password)
                db.session.add(user)
                users.append(user)
            
            db.session.commit()
            
            # Get tokens for all users
            for user, (name, email, password) in zip(users, users_data):
                login_response = client.post('/api/auth/login',
                                           data=json.dumps({'email': email, 'password': password}),
                                           content_type='application/json')
                token = json.loads(login_response.data)['token']
                tokens.append(token)
            
            # Create complaints for each user
            user_complaints = {}
            for i, (user, token) in enumerate(zip(users, tokens)):
                user_complaints[user.id] = []
                headers = {'Authorization': f'Bearer {token}'}
                
                for j in range(complaints_per_user):
                    complaint_data = {
                        'title': f'Complaint {j+1} by User {i+1}',
                        'description': f'Description for complaint {j+1} by user {i+1}',
                        'category': 'technical',
                        'priority': 'medium'
                    }
                    
                    response = client.post('/api/complaints',
                                         data=json.dumps(complaint_data),
                                         content_type='application/json',
                                         headers=headers)
                    
                    assert response.status_code == 201
                    complaint_id = json.loads(response.data)['complaint']['id']
                    user_complaints[user.id].append(complaint_id)
            
            # Property: Each user should only see their own complaints
            for i, (user, token) in enumerate(zip(users, tokens)):
                headers = {'Authorization': f'Bearer {token}'}
                response = client.get('/api/complaints', headers=headers)
                
                assert response.status_code == 200
                complaints = json.loads(response.data)['complaints']
                
                # Should have exactly the number of complaints created for this user
                assert len(complaints) == complaints_per_user
                
                # All complaints should belong to this user
                for complaint in complaints:
                    assert complaint['id'] in user_complaints[user.id]
                    assert complaint['title'].endswith(f'User {i+1}')
            
            # Property: Users should not be able to access other users' complaints
            for i, user_i in enumerate(users):
                headers_i = {'Authorization': f'Bearer {tokens[i]}'}
                
                for j, user_j in enumerate(users):
                    if i != j:  # Different users
                        # Try to access each of user_j's complaints
                        for complaint_id in user_complaints[user_j.id]:
                            response = client.get(f'/api/complaints/{complaint_id}', headers=headers_i)
                            assert response.status_code == 404

    @given(
        user_data=st.tuples(valid_names, valid_emails, valid_passwords),
        complaint_updates=st.lists(
            st.tuples(complaint_titles, complaint_descriptions, complaint_categories),
            min_size=2, max_size=4
        )
    )
    @settings(max_examples=15, deadline=10000)
    def test_complaint_update_isolation(self, app, client, user_data, complaint_updates):
        """Test that complaint updates maintain data isolation"""
        with app.app_context():
            name, email, password = user_data
            
            # Create user
            user = User(name=name, email=email, role='user')
            user.set_password(password)
            db.session.add(user)
            db.session.commit()
            
            # Get token
            login_response = client.post('/api/auth/login',
                                       data=json.dumps({'email': email, 'password': password}),
                                       content_type='application/json')
            token = json.loads(login_response.data)['token']
            headers = {'Authorization': f'Bearer {token}'}
            
            # Create initial complaint
            initial_title, initial_description, initial_category = complaint_updates[0]
            complaint_data = {
                'title': initial_title,
                'description': initial_description,
                'category': initial_category,
                'priority': 'medium'
            }
            
            create_response = client.post('/api/complaints',
                                        data=json.dumps(complaint_data),
                                        content_type='application/json',
                                        headers=headers)
            
            complaint_id = json.loads(create_response.data)['complaint']['id']
            
            # Apply updates sequentially
            for title, description, category in complaint_updates[1:]:
                update_data = {
                    'title': title,
                    'description': description,
                    'category': category
                }
                
                update_response = client.put(f'/api/complaints/{complaint_id}',
                                           data=json.dumps(update_data),
                                           content_type='application/json',
                                           headers=headers)
                
                assert update_response.status_code == 200
                
                # Property: Updated complaint should still belong to the same user
                updated_complaint = json.loads(update_response.data)['complaint']
                assert updated_complaint['id'] == complaint_id
                assert updated_complaint['title'] == title
                assert updated_complaint['description'] == description
                assert updated_complaint['category'] == category
                
                # Property: Complaint should still be accessible only by the owner
                get_response = client.get(f'/api/complaints/{complaint_id}', headers=headers)
                assert get_response.status_code == 200
                
                retrieved_complaint = json.loads(get_response.data)['complaint']
                assert retrieved_complaint['id'] == complaint_id
                assert retrieved_complaint['title'] == title

    @given(
        user_data=st.tuples(valid_names, valid_emails, valid_passwords),
        complaint_data=st.tuples(complaint_titles, complaint_descriptions, complaint_categories)
    )
    @settings(max_examples=20, deadline=8000)
    def test_complaint_deletion_isolation(self, app, client, user_data, complaint_data):
        """Test that complaint deletion maintains data isolation"""
        with app.app_context():
            name, email, password = user_data
            title, description, category = complaint_data
            
            # Create user
            user = User(name=name, email=email, role='user')
            user.set_password(password)
            db.session.add(user)
            db.session.commit()
            
            # Get token
            login_response = client.post('/api/auth/login',
                                       data=json.dumps({'email': email, 'password': password}),
                                       content_type='application/json')
            token = json.loads(login_response.data)['token']
            headers = {'Authorization': f'Bearer {token}'}
            
            # Create complaint
            complaint_data_json = {
                'title': title,
                'description': description,
                'category': category,
                'priority': 'medium'
            }
            
            create_response = client.post('/api/complaints',
                                        data=json.dumps(complaint_data_json),
                                        content_type='application/json',
                                        headers=headers)
            
            complaint_id = json.loads(create_response.data)['complaint']['id']
            
            # Property: User should be able to delete their own complaint
            delete_response = client.delete(f'/api/complaints/{complaint_id}', headers=headers)
            assert delete_response.status_code == 200
            
            # Property: Complaint should no longer be accessible
            get_response = client.get(f'/api/complaints/{complaint_id}', headers=headers)
            assert get_response.status_code == 404
            
            # Property: Complaint should not appear in user's complaint list
            list_response = client.get('/api/complaints', headers=headers)
            assert list_response.status_code == 200
            complaints = json.loads(list_response.data)['complaints']
            
            complaint_ids = [c['id'] for c in complaints]
            assert complaint_id not in complaint_ids

if __name__ == '__main__':
    print("🔒 Property-Based Tests for Complaint Data Isolation")
    print("=" * 50)
    print("✅ Property 4: Complaint Data Isolation")
    print("✅ Tests validate user can only access own complaints")
    print("✅ Tests validate cross-user access prevention")
    print("✅ Tests validate CRUD operation isolation")
    print("✅ Tests validate multi-user scenarios")
    print("=" * 50)
    print("Run with: pytest backend/tests/test_property_complaint_isolation.py -v")