from flask import Blueprint, request, jsonify, session
from models.db import db
from models.user import User
from models.chat import Chat
from services.llm_service import LLMService
from services.prompt_builder import PromptBuilder

fitness_bp = Blueprint('fitness', __name__, url_prefix='/fitness')

@fitness_bp.route('/chat', methods=['POST'])
def chat():
    user_id = 1  # Use default user (no authentication)
    
    user = User.query.get(user_id)
    if not user:
        return jsonify({'error': 'User not found'}), 404
    
    data = request.get_json()
    user_message = data.get('message', '').strip()
    
    if not user_message:
        return jsonify({'error': 'Message cannot be empty'}), 400
    
    user_profile = user.to_dict()
    
    prompt = PromptBuilder.build_fitness_prompt(user_profile, user_message)
    
    try:
        ai_response = LLMService.generate_response(prompt)
    except Exception as e:
        return jsonify({'error': f'LLM service error: {str(e)}'}), 500
    
    chat_record = Chat(
        user_id=user_id,
        user_message=user_message,
        ai_response=ai_response
    )
    db.session.add(chat_record)
    db.session.commit()
    
    return jsonify({
        'chat_id': chat_record.id,
        'user_message': user_message,
        'ai_response': ai_response,
        'timestamp': chat_record.created_at.isoformat()
    }), 200

@fitness_bp.route('/diet-plan', methods=['POST'])
def diet_plan():
    user_id = 1  # Use default user (no authentication)
    
    user = User.query.get(user_id)
    if not user:
        return jsonify({'error': 'User not found'}), 404
    
    data = request.get_json()
    diet_query = data.get('query', '').strip()
    
    if not diet_query:
        return jsonify({'error': 'Query cannot be empty'}), 400
    
    user_profile = user.to_dict()
    prompt = PromptBuilder.build_diet_prompt(user_profile, diet_query)
    
    try:
        ai_response = LLMService.generate_response(prompt)
    except Exception as e:
        return jsonify({'error': f'LLM service error: {str(e)}'}), 500
    
    chat_record = Chat(
        user_id=user_id,
        user_message=f"Diet Plan: {diet_query}",
        ai_response=ai_response
    )
    db.session.add(chat_record)
    db.session.commit()
    
    return jsonify({
        'diet_plan': ai_response,
        'timestamp': chat_record.created_at.isoformat()
    }), 200

@fitness_bp.route('/workout-plan', methods=['POST'])
def workout_plan():
    user_id = 1  # Use default user (no authentication)
    
    user = User.query.get(user_id)
    if not user:
        return jsonify({'error': 'User not found'}), 404
    
    data = request.get_json()
    workout_query = data.get('query', '').strip()
    
    if not workout_query:
        return jsonify({'error': 'Query cannot be empty'}), 400
    
    user_profile = user.to_dict()
    prompt = PromptBuilder.build_workout_prompt(user_profile, workout_query)
    
    try:
        ai_response = LLMService.generate_response(prompt)
    except Exception as e:
        return jsonify({'error': f'LLM service error: {str(e)}'}), 500
    
    chat_record = Chat(
        user_id=user_id,
        user_message=f"Workout Plan: {workout_query}",
        ai_response=ai_response
    )
    db.session.add(chat_record)
    db.session.commit()
    
    return jsonify({
        'workout_plan': ai_response,
        'timestamp': chat_record.created_at.isoformat()
    }), 200

@fitness_bp.route('/chat-history', methods=['GET'])
def chat_history():
    user_id = 1  # Use default user (no authentication)
    
    limit = request.args.get('limit', 50, type=int)
    offset = request.args.get('offset', 0, type=int)
    
    chats = Chat.query.filter_by(user_id=user_id).order_by(Chat.created_at.desc()).offset(offset).limit(limit).all()
    
    return jsonify({
        'count': len(chats),
        'chats': [chat.to_dict() for chat in chats]
    }), 200
