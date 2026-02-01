# Database configuration and initialization
from flask_sqlalchemy import SQLAlchemy
from flask_jwt_extended import JWTManager
from flask_cors import CORS
from flask_bcrypt import Bcrypt
import os
from sqlalchemy import create_engine
from sqlalchemy.pool import QueuePool

# Initialize extensions
db = SQLAlchemy()
jwt = JWTManager()
cors = CORS()
bcrypt = Bcrypt()

class DatabaseConfig:
    """Database configuration with connection pooling support"""
    
    @staticmethod
    def get_database_uri():
        """Get database URI based on environment configuration"""
        database_url = os.environ.get('DATABASE_URL')
        
        if database_url:
            return database_url
        
        # Build MySQL URI if individual components are provided and DATABASE_URL is not set
        db_host = os.environ.get('DB_HOST')
        db_port = os.environ.get('DB_PORT')
        db_name = os.environ.get('DB_NAME')
        db_user = os.environ.get('DB_USER')
        db_password = os.environ.get('DB_PASSWORD')
        
        # Only build MySQL URI if all components are provided
        if all([db_host, db_port, db_name, db_user]):
            # Return MySQL URI with connection pooling parameters
            return f"mysql+pymysql://{db_user}:{db_password}@{db_host}:{db_port}/{db_name}?charset=utf8mb4"
        
        # Default to SQLite for development
        return 'sqlite:///complaint_management.db'
    
    @staticmethod
    def get_engine_options():
        """Get SQLAlchemy engine options with connection pooling"""
        database_url = DatabaseConfig.get_database_uri()
        
        if 'sqlite' in database_url.lower():
            # SQLite configuration (development)
            return {
                'pool_pre_ping': True,
                'pool_recycle': 300,
            }
        else:
            # MySQL configuration with connection pooling (production)
            return {
                'poolclass': QueuePool,
                'pool_size': 10,  # Number of connections to maintain in pool
                'max_overflow': 20,  # Additional connections beyond pool_size
                'pool_pre_ping': True,  # Validate connections before use
                'pool_recycle': 3600,  # Recycle connections after 1 hour
                'pool_timeout': 30,  # Timeout for getting connection from pool
                'echo': os.environ.get('SQLALCHEMY_ECHO', 'False').lower() == 'true'
            }

def init_database(app):
    """Initialize database with proper configuration"""
    # Set database URI
    app.config['SQLALCHEMY_DATABASE_URI'] = DatabaseConfig.get_database_uri()
    app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
    
    # Set engine options for connection pooling
    app.config['SQLALCHEMY_ENGINE_OPTIONS'] = DatabaseConfig.get_engine_options()
    
    # Initialize SQLAlchemy with app
    db.init_app(app)
    
    return db

def create_tables(app):
    """Create database tables if they don't exist"""
    with app.app_context():
        db.create_all()
        print("Database tables created successfully")

def seed_admin_user(app):
    """Seed initial admin user if not exists"""
    with app.app_context():
        from models.user import User
        
        # Check if admin user already exists
        admin_user = User.query.filter_by(email='admin@complaint-system.com').first()
        
        if not admin_user:
            # Create admin user with hashed password
            admin_user = User(
                name='System Administrator',
                email='admin@complaint-system.com',
                role='admin'
            )
            admin_user.set_password('admin123')  # Default password - change in production
            
            db.session.add(admin_user)
            db.session.commit()
            print("Admin user created successfully")
            print("Email: admin@complaint-system.com")
            print("Password: admin123 (CHANGE THIS IN PRODUCTION)")
        else:
            print("Admin user already exists")

def initialize_database(app):
    """Complete database initialization process"""
    init_database(app)
    create_tables(app)
    seed_admin_user(app)