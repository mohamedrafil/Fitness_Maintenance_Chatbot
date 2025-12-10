from .db import db
from datetime import datetime

class Progress(db.Model):
    __tablename__ = 'progress'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False, index=True)
    date = db.Column(db.Date, nullable=False, index=True)
    steps = db.Column(db.Integer, default=0)
    sleep_hours = db.Column(db.Float, default=0)
    calories_burned = db.Column(db.Integer, default=0)
    water_intake = db.Column(db.Float, default=0)
    progress_note = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'date': self.date.isoformat(),
            'steps': self.steps,
            'sleep_hours': self.sleep_hours,
            'calories_burned': self.calories_burned,
            'water_intake': self.water_intake,
            'progress_note': self.progress_note,
            'created_at': self.created_at.isoformat()
        }
