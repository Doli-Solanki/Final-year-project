# Complaint service
from models.complaint import Complaint
from models.audit_log import AuditLog
from database import db
from datetime import datetime

class ComplaintService:
    @staticmethod
    def create_complaint(user_id, title, description, category, priority='medium'):
        """Create a new complaint"""
        # Validate category
        valid_categories = ['technical', 'billing', 'service', 'other']
        if category not in valid_categories:
            raise ValueError(f"Category must be one of: {', '.join(valid_categories)}")
        
        # Validate priority
        valid_priorities = ['low', 'medium', 'high']
        if priority not in valid_priorities:
            raise ValueError(f"Priority must be one of: {', '.join(valid_priorities)}")
        
        complaint = Complaint(
            user_id=user_id,
            title=title.strip(),
            description=description.strip(),
            category=category,
            priority=priority
        )
        
        db.session.add(complaint)
        db.session.commit()
        
        # Log creation
        AuditLog.log_action(
            complaint_id=complaint.id,
            user_id=user_id,
            action='CREATE',
            new_values=complaint.to_dict()
        )
        db.session.commit()
        
        return complaint
    
    @staticmethod
    def get_user_complaints(user_id, filters=None):
        """Get complaints for a specific user with optional filtering"""
        query = Complaint.query.filter_by(user_id=user_id)
        
        if filters:
            if 'status' in filters:
                query = query.filter_by(status=filters['status'])
            if 'category' in filters:
                query = query.filter_by(category=filters['category'])
        
        return query.order_by(Complaint.created_at.desc()).all()
    
    @staticmethod
    def get_complaint_by_id(complaint_id, user_id=None):
        """Get a specific complaint, optionally filtered by user"""
        query = Complaint.query.filter_by(id=complaint_id)
        
        if user_id:
            query = query.filter_by(user_id=user_id)
        
        return query.first()
    
    @staticmethod
    def update_complaint(complaint_id, user_id, updates):
        """Update a complaint"""
        complaint = Complaint.query.filter_by(id=complaint_id, user_id=user_id).first()
        
        if not complaint:
            raise ValueError("Complaint not found")
        
        # Store old values for audit
        old_values = complaint.to_dict()
        
        # Update fields
        if 'title' in updates:
            complaint.title = updates['title'].strip()
        if 'description' in updates:
            complaint.description = updates['description'].strip()
        if 'category' in updates:
            complaint.category = updates['category']
        if 'priority' in updates:
            complaint.priority = updates['priority']
        
        complaint.updated_at = datetime.utcnow()
        
        db.session.commit()
        
        # Log update
        AuditLog.log_action(
            complaint_id=complaint.id,
            user_id=user_id,
            action='UPDATE',
            old_values=old_values,
            new_values=complaint.to_dict()
        )
        db.session.commit()
        
        return complaint
    
    @staticmethod
    def delete_complaint(complaint_id, user_id):
        """Delete a complaint"""
        complaint = Complaint.query.filter_by(id=complaint_id, user_id=user_id).first()
        
        if not complaint:
            raise ValueError("Complaint not found")
        
        # Log deletion before deleting
        AuditLog.log_action(
            complaint_id=complaint.id,
            user_id=user_id,
            action='DELETE',
            old_values=complaint.to_dict()
        )
        
        db.session.delete(complaint)
        db.session.commit()
        
        return True