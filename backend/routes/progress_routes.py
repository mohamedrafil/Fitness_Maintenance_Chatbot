from flask import Blueprint, request, jsonify, session
from models.db import db
from models.progress import Progress
from models.user import User
from datetime import datetime, timedelta
import calendar

progress_bp = Blueprint('progress', __name__, url_prefix='/progress')

@progress_bp.route('/add', methods=['POST'])
def add_progress():
    # Use a default user ID (no authentication required)
    user_id = 1
    
    data = request.get_json()
    
    try:
        date = datetime.strptime(data.get('date'), '%Y-%m-%d').date() if data.get('date') else datetime.utcnow().date()
    except ValueError as e:
        return jsonify({'error': 'Invalid date format'}), 400
    
    existing = Progress.query.filter_by(user_id=user_id, date=date).first()
    
    if existing:
        existing.steps = data.get('steps', existing.steps)
        existing.sleep_hours = data.get('sleep_hours', existing.sleep_hours)
        existing.calories_burned = data.get('calories_burned', existing.calories_burned)
        existing.water_intake = data.get('water_intake', existing.water_intake)
        existing.progress_note = data.get('progress_note', existing.progress_note)
        db.session.commit()
        return jsonify({'message': 'Progress updated', 'progress': existing.to_dict()}), 200
    
    progress = Progress(
        user_id=user_id,
        date=date,
        steps=data.get('steps', 0),
        sleep_hours=data.get('sleep_hours', 0),
        calories_burned=data.get('calories_burned', 0),
        water_intake=data.get('water_intake', 0),
        progress_note=data.get('progress_note')
    )
    
    db.session.add(progress)
    db.session.commit()
    
    return jsonify({'message': 'Progress recorded', 'progress': progress.to_dict()}), 201

@progress_bp.route('/<int:user_id>', methods=['GET'])
def get_user_progress(user_id):
    user_id = 1  # Use default user (no authentication)
    
    user = User.query.get(user_id)
    if not user:
        return jsonify({'error': 'User not found'}), 404
    
    limit = request.args.get('limit', 30, type=int)
    
    progress = Progress.query.filter_by(user_id=user_id).order_by(Progress.date.desc()).limit(limit).all()
    
    return jsonify({
        'count': len(progress),
        'progress': [p.to_dict() for p in progress]
    }), 200

@progress_bp.route('/<int:user_id>/week/<int:week_number>', methods=['GET'])
def get_weekly_progress(user_id, week_number):
    user_id = 1  # Use default user (no authentication)
    
    user = User.query.get(user_id)
    if not user:
        return jsonify({'error': 'User not found'}), 404
    
    today = datetime.utcnow().date()
    year, week, _ = today.isocalendar()
    
    if week_number > 0:
        target_year = year if week_number <= week else year - 1
    else:
        target_year = year + week_number // 52
        week_number = week_number % 52
    
    jan_4 = datetime(target_year, 1, 4).date()
    week_1_monday = jan_4 - timedelta(days=jan_4.weekday())
    week_monday = week_1_monday + timedelta(weeks=week_number - 1)
    week_sunday = week_monday + timedelta(days=6)
    
    progress = Progress.query.filter_by(user_id=user_id).filter(
        Progress.date >= week_monday,
        Progress.date <= week_sunday
    ).order_by(Progress.date.asc()).all()
    
    total_steps = sum(p.steps for p in progress)
    total_sleep = sum(p.sleep_hours for p in progress)
    total_calories = sum(p.calories_burned for p in progress)
    total_water = sum(p.water_intake for p in progress)
    
    return jsonify({
        'week': week_number,
        'year': target_year,
        'week_start': week_monday.isoformat(),
        'week_end': week_sunday.isoformat(),
        'daily_progress': [p.to_dict() for p in progress],
        'summary': {
            'total_steps': total_steps,
            'total_sleep': total_sleep,
            'total_calories': total_calories,
            'total_water': total_water,
            'avg_steps': total_steps // 7 if total_steps > 0 else 0,
            'avg_sleep': round(total_sleep / 7, 1) if total_sleep > 0 else 0
        }
    }), 200

@progress_bp.route('/<int:user_id>/current-week', methods=['GET'])
def get_current_week_progress(user_id):
    user_id = 1  # Use default user (no authentication)
    
    user = User.query.get(user_id)
    if not user:
        return jsonify({'error': 'User not found'}), 404
    
    today = datetime.utcnow().date()
    week_start = today - timedelta(days=today.weekday())
    week_end = week_start + timedelta(days=6)
    
    progress = Progress.query.filter_by(user_id=user_id).filter(
        Progress.date >= week_start,
        Progress.date <= week_end
    ).order_by(Progress.date.asc()).all()
    
    total_steps = sum(p.steps for p in progress)
    total_sleep = sum(p.sleep_hours for p in progress)
    total_calories = sum(p.calories_burned for p in progress)
    total_water = sum(p.water_intake for p in progress)
    
    return jsonify({
        'week_start': week_start.isoformat(),
        'week_end': week_end.isoformat(),
        'metrics': [p.to_dict() for p in progress],
        'summary': {
            'total_steps': total_steps,
            'total_sleep': total_sleep,
            'total_calories': total_calories,
            'total_water': total_water,
            'avg_steps': total_steps // 7 if total_steps > 0 else 0,
            'avg_sleep': round(total_sleep / 7, 1) if total_sleep > 0 else 0
        }
    }), 200
