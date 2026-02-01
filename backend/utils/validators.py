# Input validation utilities
import re
from email_validator import validate_email as email_validate, EmailNotValidError

def validate_email(email):
    """Validate email format"""
    try:
        # Use email-validator library for comprehensive validation
        valid = email_validate(email)
        return True
    except EmailNotValidError:
        # Fallback to regex for basic validation
        pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
        return re.match(pattern, email) is not None

def validate_password(password):
    """Validate password strength"""
    if not password or len(password) < 8:
        return False
    return True

def validate_name(name):
    """Validate name format"""
    if not name or len(name.strip()) < 2:
        return False
    return True

def sanitize_input(text):
    """Basic input sanitization"""
    if not text:
        return ""
    
    # Remove potential XSS characters
    dangerous_chars = ['<', '>', '"', "'", '&']
    sanitized = text
    
    for char in dangerous_chars:
        sanitized = sanitized.replace(char, '')
    
    return sanitized.strip()

def validate_complaint_data(data):
    """Validate complaint creation/update data"""
    errors = {}
    
    if not data.get('title') or len(data['title'].strip()) < 3:
        errors['title'] = 'Title must be at least 3 characters long'
    
    if not data.get('description') or len(data['description'].strip()) < 10:
        errors['description'] = 'Description must be at least 10 characters long'
    
    valid_categories = ['technical', 'billing', 'service', 'other']
    if not data.get('category') or data['category'] not in valid_categories:
        errors['category'] = f'Category must be one of: {", ".join(valid_categories)}'
    
    if 'priority' in data:
        valid_priorities = ['low', 'medium', 'high']
        if data['priority'] not in valid_priorities:
            errors['priority'] = f'Priority must be one of: {", ".join(valid_priorities)}'
    
    return errors