# Admin routes
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity, get_jwt
from models.complaint import Complaint
from models.user import User
from models.audit_log import AuditLog
from database import db
from utils.decorators import admin_required, staff_or_admin_required, validate_json
from utils.validators import validate_email, validate_password
from datetime import datetime
from sqlalchemy import func

admin_bp = Blueprint('admin', __name__)

@admin_bp.route('/complaints', methods=['GET'])
@staff_or_admin_required
def get_all_complaints():
    """Get all complaints with optional filtering and pagination (Staff & Admin)"""
    try:
        # Build query
        query = Complaint.query
        
        # Apply filters
        status = request.args.get('status')
        category = request.args.get('category')
        user_id = request.args.get('user_id')
        
        if status:
            query = query.filter_by(status=status)
        if category:
            query = query.filter_by(category=category)
        if user_id:
            query = query.filter_by(user_id=user_id)
        
        # Pagination
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 10, type=int)
        per_page = min(per_page, 100)  # Limit to 100 items per page
        
        # Order by creation date (newest first)
        complaints_paginated = query.join(User).order_by(Complaint.created_at.desc()).paginate(
            page=page, per_page=per_page, error_out=False
        )
        
        complaints = [complaint.to_dict(include_user=True) for complaint in complaints_paginated.items]
        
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

@admin_bp.route('/complaints/<int:complaint_id>', methods=['PUT'])
@staff_or_admin_required
@validate_json(['status'])
def update_complaint_status(complaint_id):
    """Update complaint status (Staff & Admin)"""
    try:
        user_id = int(get_jwt_identity())
        data = request.get_json()
        
        complaint = Complaint.query.get(complaint_id)
        
        if not complaint:
            return jsonify({
                'success': False,
                'error': {
                    'code': 'COMPLAINT_NOT_FOUND',
                    'message': 'Complaint not found'
                }
            }), 404
        
        # Validate status
        valid_statuses = ['pending', 'in_progress', 'resolved', 'closed']
        if data['status'] not in valid_statuses:
            return jsonify({
                'success': False,
                'error': {
                    'code': 'VALIDATION_ERROR',
                    'message': f'Status must be one of: {", ".join(valid_statuses)}'
                }
            }), 400
        
        # Store old values for audit
        old_values = complaint.to_dict()
        old_status = complaint.status
        
        # Update status
        complaint.status = data['status']
        complaint.updated_at = datetime.utcnow()
        
        # Set resolved_at if status is resolved or closed
        if data['status'] in ['resolved', 'closed'] and old_status not in ['resolved', 'closed']:
            complaint.resolved_at = datetime.utcnow()
        elif data['status'] not in ['resolved', 'closed']:
            complaint.resolved_at = None
        
        db.session.commit()
        
        # Log status change
        AuditLog.log_action(
            complaint_id=complaint.id,
            user_id=user_id,
            action='STATUS_UPDATE',
            old_values={'status': old_status},
            new_values={'status': data['status']}
        )
        db.session.commit()
        
        return jsonify({
            'success': True,
            'complaint': complaint.to_dict(include_user=True)
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'success': False,
            'error': {
                'code': 'SERVER_ERROR',
                'message': 'Failed to update complaint status'
            }
        }), 500

@admin_bp.route('/statistics', methods=['GET'])
@staff_or_admin_required
def get_statistics():
    """Get dashboard statistics (Staff & Admin)"""
    try:
        # Total counts
        total_complaints = Complaint.query.count()
        total_users = User.query.filter_by(role='user').count()
        
        # Status distribution
        status_stats = db.session.query(
            Complaint.status,
            func.count(Complaint.id).label('count')
        ).group_by(Complaint.status).all()
        
        status_counts = {status: count for status, count in status_stats}
        
        # Category distribution
        category_stats = db.session.query(
            Complaint.category,
            func.count(Complaint.id).label('count')
        ).group_by(Complaint.category).all()
        
        category_counts = {category: count for category, count in category_stats}
        
        # Recent complaints (last 10)
        recent_complaints = Complaint.query.join(User).order_by(
            Complaint.created_at.desc()
        ).limit(10).all()
        
        return jsonify({
            'success': True,
            'statistics': {
                'total_complaints': total_complaints,
                'pending_complaints': status_counts.get('pending', 0),
                'in_progress_complaints': status_counts.get('in_progress', 0),
                'resolved_complaints': status_counts.get('resolved', 0),
                'closed_complaints': status_counts.get('closed', 0),
                'total_users': total_users,
                'complaints_by_category': category_counts,
                'recent_complaints': [complaint.to_dict(include_user=True) for complaint in recent_complaints]
            }
        }), 200
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': {
                'code': 'SERVER_ERROR',
                'message': 'Failed to retrieve statistics'
            }
        }), 500

@admin_bp.route('/users', methods=['GET'])
@admin_required
def get_all_users():
    """Get all users with pagination and optional role filter (Admin only)"""
    try:
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 10, type=int)
        per_page = min(per_page, 100)  # Limit to 100 items per page
        role = request.args.get('role')

        query = User.query
        if role and role in ('user', 'staff', 'admin'):
            query = query.filter_by(role=role)

        users_paginated = query.order_by(User.created_at.desc()).paginate(
            page=page, per_page=per_page, error_out=False
        )
        users = [user.to_dict() for user in users_paginated.items]

        return jsonify({
            'success': True,
            'users': users,
            'pagination': {
                'page': page,
                'per_page': per_page,
                'total': users_paginated.total,
                'total_pages': users_paginated.pages,
                'has_next': users_paginated.has_next,
                'has_prev': users_paginated.has_prev
            }
        }), 200

    except Exception as e:
        return jsonify({
            'success': False,
            'error': {
                'code': 'SERVER_ERROR',
                'message': 'Failed to retrieve users'
            }
        }), 500

@admin_bp.route('/users', methods=['POST'])
@admin_required
@validate_json(['name', 'email', 'password', 'role'])
def create_user():
    """Create a new user (Admin only)"""
    try:
        data = request.get_json()
        
        # Validate email format
        if not validate_email(data['email']):
            return jsonify({
                'success': False,
                'error': {
                    'code': 'VALIDATION_ERROR',
                    'message': 'Invalid email format'
                }
            }), 400
        
        # Validate password
        if not validate_password(data['password']):
            return jsonify({
                'success': False,
                'error': {
                    'code': 'VALIDATION_ERROR',
                    'message': 'Password must be at least 8 characters long'
                }
            }), 400
        
        # Validate role
        valid_roles = ['user', 'staff', 'admin']
        if data['role'] not in valid_roles:
            return jsonify({
                'success': False,
                'error': {
                    'code': 'VALIDATION_ERROR',
                    'message': f'Role must be one of: {", ".join(valid_roles)}'
                }
            }), 400
        
        # Check if user already exists
        if User.query.filter_by(email=data['email']).first():
            return jsonify({
                'success': False,
                'error': {
                    'code': 'DUPLICATE_EMAIL',
                    'message': 'Email already registered'
                }
            }), 409
        
        # Create new user
        user = User(
            name=data['name'].strip(),
            email=data['email'].lower().strip(),
            role=data['role']
        )
        user.set_password(data['password'])
        
        db.session.add(user)
        db.session.commit()
        
        return jsonify({
            'success': True,
            'user': user.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'success': False,
            'error': {
                'code': 'SERVER_ERROR',
                'message': 'Failed to create user'
            }
        }), 500

@admin_bp.route('/users/<int:user_id>', methods=['PUT'])
@admin_required
@validate_json(['name', 'email', 'role'])
def update_user(user_id):
    """Update a user (Admin only)"""
    try:
        data = request.get_json()
        
        user = User.query.get(user_id)
        if not user:
            return jsonify({
                'success': False,
                'error': {
                    'code': 'USER_NOT_FOUND',
                    'message': 'User not found'
                }
            }), 404
        
        # Validate email format
        if not validate_email(data['email']):
            return jsonify({
                'success': False,
                'error': {
                    'code': 'VALIDATION_ERROR',
                    'message': 'Invalid email format'
                }
            }), 400
        
        # Validate role
        valid_roles = ['user', 'staff', 'admin']
        if data['role'] not in valid_roles:
            return jsonify({
                'success': False,
                'error': {
                    'code': 'VALIDATION_ERROR',
                    'message': f'Role must be one of: {", ".join(valid_roles)}'
                }
            }), 400
        
        # Check if email is already taken by another user
        existing_user = User.query.filter_by(email=data['email']).first()
        if existing_user and existing_user.id != user_id:
            return jsonify({
                'success': False,
                'error': {
                    'code': 'DUPLICATE_EMAIL',
                    'message': 'Email already registered'
                }
            }), 409
        
        # Update user
        user.name = data['name'].strip()
        user.email = data['email'].lower().strip()
        user.role = data['role']
        
        db.session.commit()
        
        return jsonify({
            'success': True,
            'user': user.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'success': False,
            'error': {
                'code': 'SERVER_ERROR',
                'message': 'Failed to update user'
            }
        }), 500

@admin_bp.route('/users/<int:user_id>', methods=['DELETE'])
@admin_required
def delete_user(user_id):
    """Delete a user (Admin only)"""
    try:
        current_user_id = int(get_jwt_identity())
        
        # Prevent admin from deleting themselves
        if user_id == current_user_id:
            return jsonify({
                'success': False,
                'error': {
                    'code': 'VALIDATION_ERROR',
                    'message': 'You cannot delete your own account'
                }
            }), 400
        
        user = User.query.get(user_id)
        if not user:
            return jsonify({
                'success': False,
                'error': {
                    'code': 'USER_NOT_FOUND',
                    'message': 'User not found'
                }
            }), 404
        
        # Delete user (cascade will handle related complaints and audit logs)
        db.session.delete(user)
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'User deleted successfully'
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'success': False,
            'error': {
                'code': 'SERVER_ERROR',
                'message': 'Failed to delete user'
            }
        }), 500