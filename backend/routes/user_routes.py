from flask import Blueprint, request, jsonify, session
from models.db import db
from models.user import User

user_bp = Blueprint('user', __name__, url_prefix='/user')

@user_bp.route('/profile', methods=['GET'])
def get_profile():
    user_id = 1  # Default user (no authentication)
    
    user = User.query.get(user_id)
    
    if not user:
        return jsonify({'error': 'User not found'}), 404
    
    return jsonify(user.to_dict()), 200

@user_bp.route('/profile/update', methods=['POST'])
def update_profile():
    user_id = 1  # Default user (no authentication)
    
    user = User.query.get(user_id)
    
    if not user:
        return jsonify({'error': 'User not found'}), 404
    
    data = request.get_json()
    
    if 'name' in data:
        user.name = data['name']
    if 'age' in data:
        user.age = data['age']
    if 'weight' in data:
        user.weight = data['weight']
    if 'height' in data:
        user.height = data['height']
    if 'gender' in data:
        user.gender = data['gender']
    if 'goal' in data:
        user.goal = data['goal']
    if 'diet_preference' in data:
        user.diet_preference = data['diet_preference']
    
    db.session.commit()
    
    return jsonify({'message': 'Profile updated successfully', 'user': user.to_dict()}), 200

@user_bp.route('/<int:user_id>', methods=['GET'])
def get_user(user_id):
    user = User.query.get(user_id)
    
    if not user:
        return jsonify({'error': 'User not found'}), 404
    
    return jsonify(user.to_dict()), 200
