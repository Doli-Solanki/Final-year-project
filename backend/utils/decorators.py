# Utility decorators
from functools import wraps
from flask import request, jsonify
from flask_jwt_extended import get_jwt, jwt_required, get_jwt_identity
from models.user import User

def validate_json(required_fields):
    """Decorator to validate JSON request data"""
    def decorator(f):
        @wraps(f)
        def decorated_function(*args, **kwargs):
            if not request.is_json:
                return jsonify({
                    'success': False,
                    'error': {
                        'code': 'INVALID_REQUEST',
                        'message': 'Request must be JSON'
                    }
                }), 400
            
            data = request.get_json()
            if not data:
                return jsonify({
                    'success': False,
                    'error': {
                        'code': 'INVALID_REQUEST',
                        'message': 'Request body cannot be empty'
                    }
                }), 400
            
            missing_fields = []
            for field in required_fields:
                if field not in data or not data[field]:
                    missing_fields.append(field)
            
            if missing_fields:
                return jsonify({
                    'success': False,
                    'error': {
                        'code': 'VALIDATION_ERROR',
                        'message': f'Missing required fields: {", ".join(missing_fields)}'
                    }
                }), 400
            
            return f(*args, **kwargs)
        return decorated_function
    return decorator

def require_role(allowed_roles):
    """Decorator to require specific roles for access"""
    def decorator(f):
        @wraps(f)
        @jwt_required()
        def decorated_function(*args, **kwargs):
            try:
                user_id = int(get_jwt_identity())
                user = User.query.get(user_id)
                
                if not user:
                    return jsonify({
                        'success': False,
                        'error': {
                            'code': 'USER_NOT_FOUND',
                            'message': 'User not found'
                        }
                    }), 404
                
                if user.role not in allowed_roles:
                    return jsonify({
                        'success': False,
                        'error': {
                            'code': 'ACCESS_DENIED',
                            'message': 'Insufficient permissions'
                        }
                    }), 403
                
                return f(*args, **kwargs)
            except Exception as e:
                return jsonify({
                    'success': False,
                    'error': {
                        'code': 'SERVER_ERROR',
                        'message': 'Authorization failed'
                    }
                }), 500
        return decorated_function
    return decorator

def admin_required(f):
    """Decorator to require admin role"""
    return require_role(['admin'])(f)

def staff_or_admin_required(f):
    """Decorator to require staff or admin role"""
    return require_role(['staff', 'admin'])(f)

def user_or_above_required(f):
    """Decorator to require user, staff, or admin role"""
    return require_role(['user', 'staff', 'admin'])(f)

# Legacy decorators for backward compatibility
def user_or_admin_required(f):
    """Decorator to require user or admin role (legacy)"""
    return require_role(['user', 'admin'])(f)