# Admin service
from models.complaint import Complaint
from models.user import User
from models.audit_log import AuditLog
from database import db
from datetime import datetime, timedelta
from sqlalchemy import func

class AdminService:
    @staticmethod
    def get_all_complaints(filters=None, pagination=None):
        """Get all complaints with optional filtering and pagination"""
        query = Complaint.query
        
        # Apply filters
        if filters:
            if 'status' in filters:
                query = query.filter_by(status=filters['status'])
            if 'category' in filters:
                query = query.filter_by(category=filters['category'])
            if 'user_id' in filters:
                query = query.filter_by(user_id=filters['user_id'])
        
        # Order by creation date (newest first)
        query = query.order_by(Complaint.created_at.desc())
        
        # Apply pagination if provided
        if pagination:
            page = pagination.get('page', 1)
            per_page = min(pagination.get('per_page', 10), 100)  # Limit to 100 items per page
            return query.paginate(page=page, per_page=per_page, error_out=False)
        
        return query.all()
    
    @staticmethod
    def update_complaint_status(complaint_id, status, admin_id):
        """Update complaint status (admin only)"""
        complaint = Complaint.query.get(complaint_id)
        
        if not complaint:
            raise ValueError("Complaint not found")
        
        # Validate status
        valid_statuses = ['pending', 'in_progress', 'resolved', 'closed']
        if status not in valid_statuses:
            raise ValueError(f"Status must be one of: {', '.join(valid_statuses)}")
        
        # Store old status for audit
        old_status = complaint.status
        
        # Update status
        complaint.status = status
        complaint.updated_at = datetime.utcnow()
        
        # Set resolved_at if status is resolved or closed
        if status in ['resolved', 'closed'] and old_status not in ['resolved', 'closed']:
            complaint.resolved_at = datetime.utcnow()
        elif status not in ['resolved', 'closed']:
            complaint.resolved_at = None
        
        db.session.commit()
        
        # Log status change
        AuditLog.log_action(
            complaint_id=complaint.id,
            user_id=admin_id,
            action='STATUS_UPDATE',
            old_values={'status': old_status},
            new_values={'status': status}
        )
        db.session.commit()
        
        return complaint
    
    @staticmethod
    def get_complaint_statistics():
        """Generate dashboard statistics"""
        # Total counts
        total_complaints = Complaint.query.count()
        total_users = User.query.filter_by(role='user').count()
        
        # Status distribution
        status_stats = db.session.query(
            Complaint.status,
            func.count(Complaint.id).label('count')
        ).group_by(Complaint.status).all()
        
        # Category distribution
        category_stats = db.session.query(
            Complaint.category,
            func.count(Complaint.id).label('count')
        ).group_by(Complaint.category).all()
        
        # Priority distribution
        priority_stats = db.session.query(
            Complaint.priority,
            func.count(Complaint.id).label('count')
        ).group_by(Complaint.priority).all()
        
        # Recent activity (last 7 days)
        week_ago = datetime.utcnow() - timedelta(days=7)
        recent_complaints = Complaint.query.filter(
            Complaint.created_at >= week_ago
        ).count()
        
        return {
            'totals': {
                'complaints': total_complaints,
                'users': total_users,
                'recent_complaints': recent_complaints
            },
            'status_distribution': {status: count for status, count in status_stats},
            'category_distribution': {category: count for category, count in category_stats},
            'priority_distribution': {priority: count for priority, count in priority_stats}
        }
    
    @staticmethod
    def get_all_users():
        """Get all users"""
        return User.query.all()