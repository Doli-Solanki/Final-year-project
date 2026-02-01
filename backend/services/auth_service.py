# Authentication service
from models.user import User
from database import db
from flask_jwt_extended import create_access_token
from utils.validators import validate_email, validate_password

class AuthService:
    @staticmethod
    def register_user(name, email, password, role='user'):
        """Register a new user"""
        # Validate input
        if not validate_email(email):
            raise ValueError("Invalid email format")
        
        if not validate_password(password):
            raise ValueError("Password must be at least 8 characters long")
        
        # Check if user already exists
        if User.query.filter_by(email=email.lower().strip()).first():
            raise ValueError("Email already registered")
        
        # Create new user
        user = User(
            name=name.strip(),
            email=email.lower().strip(),
            role=role
        )
        user.set_password(password)
        
        db.session.add(user)
        db.session.commit()
        
        # Generate JWT token
        access_token = create_access_token(
            identity=str(user.id),
            additional_claims={'role': user.role}
        )
        
        return user, access_token
    
    @staticmethod
    def authenticate_user(email, password):
        """Authenticate user and return token"""
        user = User.query.filter_by(email=email.lower().strip()).first()
        
        if not user or not user.check_password(password):
            raise ValueError("Invalid email or password")
        
        # Generate JWT token
        access_token = create_access_token(
            identity=str(user.id),
            additional_claims={'role': user.role}
        )
        
        return user, access_token
    
    @staticmethod
    def get_user_by_id(user_id):
        """Get user by ID"""
        return User.query.get(user_id)