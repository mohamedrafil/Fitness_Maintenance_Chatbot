from flask import Flask, send_from_directory, session
from flask_cors import CORS
import os
import sys
from datetime import timedelta

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from models.db import init_db
from routes.auth_routes import auth_bp
from routes.fitness_routes import fitness_bp
from routes.user_routes import user_bp
from routes.progress_routes import progress_bp

frontend_path = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'frontend')

app = Flask(__name__, static_folder=frontend_path, static_url_path='')

app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///fitness.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['SECRET_KEY'] = os.environ.get('SECRET_KEY', 'fitness-coach-dev-secret-key-2025')
app.config['SESSION_COOKIE_HTTPONLY'] = True
app.config['SESSION_COOKIE_SECURE'] = False
app.config['SESSION_COOKIE_SAMESITE'] = 'Lax'
app.config['PERMANENT_SESSION_LIFETIME'] = timedelta(days=1)
app.config['SESSION_REFRESH_EACH_REQUEST'] = True

@app.before_request
def make_session_permanent():
    session.permanent = True

CORS(app, origins=['http://localhost:5000', 'http://127.0.0.1:5000', 'http://localhost', 'http://127.0.0.1'], supports_credentials=True)

init_db(app)

app.register_blueprint(auth_bp)
app.register_blueprint(fitness_bp)
app.register_blueprint(user_bp)
app.register_blueprint(progress_bp)

@app.route('/', methods=['GET'])
def index():
    return send_from_directory(frontend_path, 'index.html')

@app.route('/<path:path>', methods=['GET'])
def serve_files(path):
    file_path = os.path.join(frontend_path, path)
    if os.path.isfile(file_path):
        return send_from_directory(frontend_path, path)
    return send_from_directory(frontend_path, 'index.html')

@app.route('/health', methods=['GET'])
def health():
    return {'status': 'healthy'}, 200

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)
