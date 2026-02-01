# Complaint model
from database import db
from datetime import datetime
from sqlalchemy import event

class Complaint(db.Model):
    __tablename__ = 'complaints'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False, index=True)
    title = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text, nullable=False)
    category = db.Column(db.Enum('technical', 'billing', 'service', 'product', 'support', 'other', name='complaint_categories'), 
                        nullable=False, index=True)
    status = db.Column(db.Enum('pending', 'in_progress', 'resolved', 'closed', name='complaint_status'), 
                      default='pending', index=True)
    priority = db.Column(db.Enum('low', 'medium', 'high', name='complaint_priority'), default='medium')
    created_at = db.Column(db.DateTime, default=datetime.utcnow, index=True)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    resolved_at = db.Column(db.DateTime, nullable=True)
    
    # Relationships
    audit_logs = db.relationship('AuditLog', backref='complaint', lazy=True, cascade='all, delete-orphan')
    
    def to_dict(self, include_user=False):
        """Convert complaint to dictionary for JSON serialization"""
        result = {
            'id': self.id,
            'user_id': self.user_id,
            'title': self.title,
            'description': self.description,
            'category': self.category,
            'status': self.status,
            'priority': self.priority,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None,
            'resolved_at': self.resolved_at.isoformat() if self.resolved_at else None
        }
        
        if include_user:
            try:
                if hasattr(self, 'user') and self.user:
                    result['user_name'] = self.user.name
                    result['user_email'] = self.user.email
                else:
                    # Fallback: query the user separately if relationship not loaded
                    from models.user import User
                    user = User.query.get(self.user_id)
                    if user:
                        result['user_name'] = user.name
                        result['user_email'] = user.email
                    else:
                        result['user_name'] = 'Unknown User'
                        result['user_email'] = 'unknown@example.com'
            except Exception:
                result['user_name'] = 'Unknown User'
                result['user_email'] = 'unknown@example.com'
        
        return result
    
    def is_resolved(self):
        """Check if complaint is resolved or closed"""
        return self.status in ['resolved', 'closed']
    
    def can_be_edited_by_user(self):
        """Check if complaint can still be edited by user (not resolved/closed)"""
        return self.status in ['pending', 'in_progress']
    
    def mark_resolved(self):
        """Mark complaint as resolved and set resolved_at timestamp"""
        self.status = 'resolved'
        self.resolved_at = datetime.utcnow()
    
    def __repr__(self):
        return f'<Complaint {self.id}: {self.title}>'


# Event listener to automatically update the updated_at timestamp
@event.listens_for(Complaint, 'before_update')
def receive_before_update(mapper, connection, target):
    """Automatically update the updated_at timestamp before update"""
    target.updated_at = datetime.utcnow()
    
    # Automatically set resolved_at when status changes to resolved or closed
    if target.status in ['resolved', 'closed'] and not target.resolved_at:
        target.resolved_at = datetime.utcnow()