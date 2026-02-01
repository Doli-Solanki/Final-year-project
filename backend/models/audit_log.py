# Audit Log model
from database import db
from datetime import datetime
import json

class AuditLog(db.Model):
    __tablename__ = 'audit_logs'
    
    id = db.Column(db.Integer, primary_key=True)
    complaint_id = db.Column(db.Integer, db.ForeignKey('complaints.id'), nullable=False, index=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False, index=True)
    action = db.Column(db.String(50), nullable=False, index=True)
    old_values = db.Column(db.JSON, nullable=True)
    new_values = db.Column(db.JSON, nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        """Convert audit log to dictionary for JSON serialization"""
        return {
            'id': self.id,
            'complaint_id': self.complaint_id,
            'user_id': self.user_id,
            'action': self.action,
            'old_values': self.old_values,
            'new_values': self.new_values,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }
    
    @staticmethod
    def log_action(complaint_id, user_id, action, old_values=None, new_values=None):
        """Create an audit log entry"""
        audit_log = AuditLog(
            complaint_id=complaint_id,
            user_id=user_id,
            action=action,
            old_values=old_values,
            new_values=new_values
        )
        db.session.add(audit_log)
        return audit_log
    
    @staticmethod
    def log_complaint_update(complaint, user_id, old_data, new_data):
        """Convenience method to log complaint updates with proper data formatting"""
        return AuditLog.log_action(
            complaint_id=complaint.id,
            user_id=user_id,
            action='update',
            old_values=old_data,
            new_values=new_data
        )
    
    @staticmethod
    def log_status_change(complaint, user_id, old_status, new_status):
        """Convenience method to log status changes"""
        return AuditLog.log_action(
            complaint_id=complaint.id,
            user_id=user_id,
            action='status_change',
            old_values={'status': old_status},
            new_values={'status': new_status}
        )
    
    def __repr__(self):
        return f'<AuditLog {self.id}: {self.action} on complaint {self.complaint_id}>'