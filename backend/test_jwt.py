#!/usr/bin/env python3
"""
Test JWT token generation and validation
"""

from app import create_app
from database import db
from models.user import User
from flask_jwt_extended import create_access_token, decode_token
import json

def test_jwt():
    """Test JWT token generation"""
    app = create_app()
    
    with app.app_context():
        # Get test user
        user = User.query.filter_by(email='user@example.com').first()
        if not user:
            print("❌ Test user not found")
            return
        
        # Generate token
        access_token = create_access_token(
            identity=str(user.id),
            additional_claims={'role': user.role}
        )
        
        print(f"✅ Generated token: {access_token[:50]}...")
        
        # Decode token to check contents
        try:
            decoded = decode_token(access_token)
            print(f"✅ Token decoded successfully:")
            print(f"   User ID: {decoded['sub']}")
            print(f"   Role: {decoded.get('role', 'Not set')}")
            print(f"   Expires: {decoded['exp']}")
        except Exception as e:
            print(f"❌ Token decode error: {e}")

if __name__ == '__main__':
    test_jwt()