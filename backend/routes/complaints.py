# Complaint routes
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity, get_jwt
from models.complaint import Complaint
from models.audit_log import AuditLog
from database import db
from utils.decorators import validate_json
from datetime import datetime

complaints_bp = Blueprint('complaints', __name__)


@complaints_bp.route('/stats', methods=['GET'])
@jwt_required()
def get_complaint_stats():
    """Get complaint count statistics for the current user (for dashboard)"""
    try:
        from sqlalchemy import func
        user_id = int(get_jwt_identity())
        total = Complaint.query.filter_by(user_id=user_id).count()
        by_status = dict(
            db.session.query(Complaint.status, func.count(Complaint.id))
            .filter_by(user_id=user_id)
            .group_by(Complaint.status)
            .all()
        )
        return jsonify({
            'success': True,
            'stats': {
                'total': total,
                'pending': by_status.get('pending', 0),
                'in_progress': by_status.get('in_progress', 0),
                'resolved': by_status.get('resolved', 0),
                'closed': by_status.get('closed', 0)
            }
        }), 200
    except Exception as e:
        return jsonify({
            'success': False,
            'error': {
                'code': 'SERVER_ERROR',
                'message': 'Failed to retrieve complaint statistics'
            }
        }), 500


@complaints_bp.route('', methods=['GET'])
@jwt_required()
def get_complaints():
    """Get user's complaints with optional filtering and pagination"""
    try:
        user_id = int(get_jwt_identity())
        
        # Build query
        query = Complaint.query.filter_by(user_id=user_id)
        
        # Apply filters
        status = request.args.get('status')
        category = request.args.get('category')
        
        if status:
            query = query.filter_by(status=status)
        if category:
            query = query.filter_by(category=category)
        
        # Pagination
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 10, type=int)
        per_page = min(per_page, 100)  # Limit to 100 items per page
        
        # Order by creation date (newest first) and paginate
        complaints_paginated = query.order_by(Complaint.created_at.desc()).paginate(
            page=page, per_page=per_page, error_out=False
        )
        
        complaints = [complaint.to_dict() for complaint in complaints_paginated.items]
        
        return jsonify({
            'success': True,
            'complaints': complaints,
            'pagination': {
                'page': page,
                'per_page': per_page,
                'total': complaints_paginated.total,
                'total_pages': complaints_paginated.pages,
                'has_next': complaints_paginated.has_next,
                'has_prev': complaints_paginated.has_prev
            }
        }), 200
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': {
                'code': 'SERVER_ERROR',
                'message': 'Failed to retrieve complaints'
            }
        }), 500

@complaints_bp.route('', methods=['POST'])
@jwt_required()
@validate_json(['title', 'description', 'category'])
def create_complaint():
    """Create a new complaint"""
    try:
        user_id = int(get_jwt_identity())
        data = request.get_json()
        
        # Validate category
        valid_categories = ['technical', 'billing', 'service', 'product', 'support', 'other']
        if data['category'] not in valid_categories:
            return jsonify({
                'success': False,
                'error': {
                    'code': 'VALIDATION_ERROR',
                    'message': f'Category must be one of: {", ".join(valid_categories)}'
                }
            }), 400
        
        # Validate priority if provided
        priority = data.get('priority', 'medium')
        valid_priorities = ['low', 'medium', 'high']
        if priority not in valid_priorities:
            return jsonify({
                'success': False,
                'error': {
                    'code': 'VALIDATION_ERROR',
                    'message': f'Priority must be one of: {", ".join(valid_priorities)}'
                }
            }), 400
        
        # Create complaint
        complaint = Complaint(
            user_id=user_id,
            title=data['title'].strip(),
            description=data['description'].strip(),
            category=data['category'],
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
        
        return jsonify({
            'success': True,
            'complaint': complaint.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'success': False,
            'error': {
                'code': 'SERVER_ERROR',
                'message': 'Failed to create complaint'
            }
        }), 500

@complaints_bp.route('/<int:complaint_id>', methods=['GET'])
@jwt_required()
def get_complaint(complaint_id):
    """Get a specific complaint"""
    try:
        user_id = int(get_jwt_identity())
        
        complaint = Complaint.query.filter_by(id=complaint_id, user_id=user_id).first()
        
        if not complaint:
            return jsonify({
                'success': False,
                'error': {
                    'code': 'COMPLAINT_NOT_FOUND',
                    'message': 'Complaint not found'
                }
            }), 404
        
        return jsonify({
            'success': True,
            'complaint': complaint.to_dict()
        }), 200
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': {
                'code': 'SERVER_ERROR',
                'message': 'Failed to retrieve complaint'
            }
        }), 500

@complaints_bp.route('/<int:complaint_id>', methods=['PUT'])
@jwt_required()
@validate_json(['title', 'description', 'category'])
def update_complaint(complaint_id):
    """Update a complaint"""
    try:
        user_id = int(get_jwt_identity())
        data = request.get_json()
        
        complaint = Complaint.query.filter_by(id=complaint_id, user_id=user_id).first()
        
        if not complaint:
            return jsonify({
                'success': False,
                'error': {
                    'code': 'COMPLAINT_NOT_FOUND',
                    'message': 'Complaint not found'
                }
            }), 404
        
        # Store old values for audit
        old_values = complaint.to_dict()
        
        # Update complaint
        complaint.title = data['title'].strip()
        complaint.description = data['description'].strip()
        complaint.category = data['category']
        if 'priority' in data:
            complaint.priority = data['priority']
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
        
        return jsonify({
            'success': True,
            'complaint': complaint.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'success': False,
            'error': {
                'code': 'SERVER_ERROR',
                'message': 'Failed to update complaint'
            }
        }), 500

@complaints_bp.route('/<int:complaint_id>', methods=['DELETE'])
@jwt_required()
def delete_complaint(complaint_id):
    """Delete a complaint"""
    try:
        user_id = int(get_jwt_identity())
        
        complaint = Complaint.query.filter_by(id=complaint_id, user_id=user_id).first()
        
        if not complaint:
            return jsonify({
                'success': False,
                'error': {
                    'code': 'COMPLAINT_NOT_FOUND',
                    'message': 'Complaint not found'
                }
            }), 404
        
        # Log deletion before deleting
        AuditLog.log_action(
            complaint_id=complaint.id,
            user_id=user_id,
            action='DELETE',
            old_values=complaint.to_dict()
        )
        
        db.session.delete(complaint)
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Complaint deleted successfully'
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'success': False,
            'error': {
                'code': 'SERVER_ERROR',
                'message': 'Failed to delete complaint'
            }
        }), 500