# User model
from database import db, bcrypt
from datetime import datetime
from sqlalchemy import event

class User(db.Model):
    __tablename__ = 'users'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(100), unique=True, nullable=False, index=True)
    password_hash = db.Column(db.String(255), nullable=False)
    role = db.Column(db.Enum('user', 'staff', 'admin', name='user_roles'), default='user', index=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    complaints = db.relationship('Complaint', backref='user', lazy=True, cascade='all, delete-orphan')
    audit_logs = db.relationship('AuditLog', backref='user', lazy=True, cascade='all, delete-orphan')
    
    def set_password(self, password):
        """Hash and set password using app's bcrypt instance"""
        pw_hash = bcrypt.generate_password_hash(password)
        self.password_hash = pw_hash.decode('utf-8') if isinstance(pw_hash, bytes) else pw_hash
    
    def check_password(self, password):
        """Check if provided password matches hash"""
        return bcrypt.check_password_hash(self.password_hash, password)
    
    def to_dict(self):
        """Convert user to dictionary for JSON serialization"""
        return {
            'id': self.id,
            'name': self.name,
            'email': self.email,
            'role': self.role,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }
    
    def is_admin(self):
        """Check if user has admin role"""
        return self.role == 'admin'
    
    def is_staff(self):
        """Check if user has staff role"""
        return self.role == 'staff'
    
    def is_user(self):
        """Check if user has user role"""
        return self.role == 'user'
    
    def can_manage_users(self):
        """Check if user can manage other users"""
        return self.role == 'admin'
    
    def can_view_all_complaints(self):
        """Check if user can view all complaints"""
        return self.role in ['staff', 'admin']
    
    def can_update_complaint_status(self):
        """Check if user can update complaint status"""
        return self.role in ['staff', 'admin']
    
    def can_delete_complaints(self):
        """Check if user can delete complaints"""
        return self.role == 'admin'
    
    def __repr__(self):
        return f'<User {self.email}>'


# Event listener to automatically update the updated_at timestamp
@event.listens_for(User, 'before_update')
def receive_before_update(mapper, connection, target):
    """Automatically update the updated_at timestamp before update"""
    target.updated_at = datetime.utcnow()