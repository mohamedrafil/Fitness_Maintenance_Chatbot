# FitCoach - AI-Powered Fitness Coaching Platform

FitCoach is a comprehensive fitness maintenance and coaching application that combines artificial intelligence with user-friendly interfaces to provide personalized fitness guidance. Built with Flask backend and vanilla JavaScript frontend, the platform leverages Ollama Llama 3.2 LLM to deliver intelligent fitness recommendations, progress tracking, and interactive coaching conversations.

## Project Overview

FitCoach enables users to:
- Track daily fitness metrics including steps, water intake, calories burned, and sleep hours
- Chat with an AI fitness coach for personalized workout and nutrition advice
- Monitor progress through visual analytics and weekly summaries
- Manage personal fitness goals and preferences
- Store conversation history for reference and continuity

The application is designed for fitness enthusiasts and individuals seeking consistent, AI-powered guidance toward their health and fitness objectives.

## Quick Start 

To get the application running quickly:

1. **Activate virtual environment** (see [Setup and Installation](#setup-and-installation) for OS-specific commands)
2. **Install dependencies:** `pip install -r requirements.txt`
3. **Start Ollama** in a new terminal: `ollama serve`
4. **Run backend:** `cd backend` then `python app.py`
5. **Visit:** http://localhost:5000

For detailed setup instructions, see [Setup and Installation](#setup-and-installation) section below.

---

## Table of Contents

1. [Features](#features)
2. [Project Structure](#project-structure)
3. [Setup & Installation](#setup--installation)
4. [API Reference](#api-reference)
5. [Database Schema](#database-schema)
6. [Testing](#testing)
7. [Troubleshooting](#troubleshooting)

---

## Features

### Frontend Capabilities
- Home Page with hero section and feature overview
- User registration with comprehensive fitness profile setup
- Secure login with email and password authentication
- Dashboard displaying key fitness metrics and BMI calculations
- Interactive chat interface for AI fitness coaching
- Progress tracking with daily metric logging and visual charts
- Responsive design optimized for desktop, tablet, and mobile devices
- Edit profile functionality with updatable user preferences

### Backend Capabilities
- User authentication and session management
- LLM integration with Ollama for intelligent fitness recommendations
- Personalized coaching based on user fitness goals and history
- Chat history management with persistent conversation storage
- Progress analytics with daily and weekly summarization
- RESTful API with 15+ endpoints for frontend integration
- Database-backed user profiles and progress tracking

### Technical Stack
- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Backend**: Flask 3.0, SQLAlchemy ORM
- **Database**: SQLite with persistent storage
- **AI/LLM**: Ollama integration with Llama 3.2
- **Authentication**: Flask Sessions
- **API Management**: Flask-CORS for cross-origin requests

---

## Project Structure

```
fitness_maintenance_chatbot/
├── README.md                 (This file)
├── requirements.txt          (Python dependencies)
├── health_check.py          (Diagnostic script)
│
├── backend/
│   ├── app.py               (Flask initialization)
│   ├── models/
│   │   ├── db.py           (Database setup)
│   │   ├── user.py         (User model)
│   │   ├── chat.py         (Chat history)
│   │   └── progress.py     (Progress tracking)
│   ├── routes/
│   │   ├── auth_routes.py     (Registration/Login)
│   │   ├── fitness_routes.py  (LLM chat)
│   │   ├── user_routes.py     (Profile)
│   │   └── progress_routes.py (Progress)
│   └── services/
│       ├── llm_service.py     (Ollama integration)
│       └── prompt_builder.py  (Prompt generation)
│
├── frontend/
│   ├── index.html           (Home page)
│   ├── register.html        (Registration)
│   ├── login.html           (Login)
│   ├── dashboard.html       (Dashboard with Edit Profile modal)
│   ├── chat.html            (Chat interface with conversation history)
│   ├── progress.html        (Progress tracking with metrics)
│   ├── settings.html        (Settings with archived chats and account management)
│   ├── README.md            (Frontend documentation)
│   ├── assets/              (Images and static assets)
│   ├── css/
│   │   ├── style.css        (Global styles)
│   │   ├── dashboard.css    (Dashboard and modal styles)
│   │   ├── chat.css         (Chat interface styles)
│   │   ├── progress.css     (Progress tracking styles)
│   │   └── settings.css     (Settings page styles)
│   └── js/
│       ├── auth.js          (Authentication logic)
│       ├── dashboard.js     (Dashboard and profile management)
│       ├── chat.js          (Chat logic with local storage)
│       ├── progress.js      (Progress tracking logic)
│       └── settings.js      (Settings page logic)
│
└── venv/                    (Virtual environment)
```

---

## Setup and Installation

### Step 1: Activate Virtual Environment

**Windows PowerShell:**
```powershell
.\venv\Scripts\Activate.ps1
```

**Windows CMD:**
```cmd
venv\Scripts\activate.bat
```

**macOS/Linux:**
```bash
source venv/bin/activate
```

### Step 2: Install Dependencies

```bash
pip install -r requirements.txt
```

**Installed packages:**
- Flask 3.0.0
- Flask-SQLAlchemy 3.1.1
- Flask-CORS 4.0.0
- requests 2.31.0
- Werkzeug 3.0.1

### Step 3: Start Ollama

**In a new terminal:**
```bash
ollama serve
```

Verify Llama 3.2 is installed:
```bash
ollama list
```

If not installed:
```bash
ollama pull llama3.2
```

### Step 4: Run Backend

```bash
cd backend
python app.py
```

Expected output:
```
* Running on http://127.0.0.1:5000
* Debug mode: on
```

### Step 5: Open in Browser

Visit: **http://localhost:5000**

---

## API Reference (15 Endpoints)

### Authentication (4 endpoints)

#### POST /auth/register
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "age": 30,
  "weight": 80,
  "height": 180,
  "gender": "Male",
  "goal": "Build muscle",
  "diet_preference": "High protein"
}
```
**Response:** `201 Created` with user profile

#### POST /auth/login
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```
**Response:** `200 OK` with user profile

#### POST /auth/logout
**Response:** `200 OK`

#### GET /auth/current-user
**Response:** `200 OK` with current user profile

---

### Fitness & LLM (4 endpoints)

#### POST /fitness/chat
```json
{
  "message": "Give me a 30-day muscle building plan"
}
```
**Response:** `200 OK` with AI response

#### POST /fitness/diet-plan
```json
{
  "query": "Create a high-protein diet plan"
}
```
**Response:** `200 OK` with diet plan

#### POST /fitness/workout-plan
```json
{
  "query": "Give me a 5-day gym routine"
}
```
**Response:** `200 OK` with workout plan

#### GET /fitness/chat-history
**Query Params:** `limit=50&offset=0`
**Response:** `200 OK` with chat history array

---

### User Profile (3 endpoints)

#### GET /user/<user_id>
**Response:** `200 OK` with user profile

#### GET /user/profile
**Response:** `200 OK` with current user profile

#### POST /user/profile/update
```json
{
  "weight": 82,
  "goal": "Lose weight"
}
```
**Response:** `200 OK` with updated profile

---

### Progress Tracking (4 endpoints)

#### POST /progress/add
```json
{
  "date": "2025-12-10",
  "steps": 8500,
  "sleep_hours": 7.5,
  "calories_burned": 2200,
  "water_intake": 2.5,
  "progress_note": "Great workout day"
}
```
**Response:** `201 Created` with progress record

#### GET /progress/<user_id>
**Query Params:** `limit=30`
**Response:** `200 OK` with progress records

#### GET /progress/<user_id>/current-week
**Response:** `200 OK` with weekly summary (totals, averages)

#### GET /progress/<user_id>/week/<week_number>
**Response:** `200 OK` with specific week's summary

---

## Database Schema

### users table
```sql
id (Integer, PK)
name (String, NOT NULL)
email (String, UNIQUE, NOT NULL)
password (String, NOT NULL) - hashed
age (Integer)
weight (Float)
height (Float)
gender (String)
goal (String)
diet_preference (String)
created_at (DateTime)
updated_at (DateTime)
```

### chats table
```sql
id (Integer, PK)
user_id (Integer, FK)
user_message (Text)
ai_response (Text)
created_at (DateTime)
```

### progress table
```sql
id (Integer, PK)
user_id (Integer, FK)
date (Date)
steps (Integer)
sleep_hours (Float)
calories_burned (Integer)
water_intake (Float)
progress_note (Text)
created_at (DateTime)
```

---

## Testing

### Using cURL

**Register:**
```bash
curl -X POST http://localhost:5000/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"John","email":"john@test.com","password":"pass123","age":30,"weight":80,"height":180,"gender":"Male","goal":"Build muscle","diet_preference":"High protein"}' \
  -c cookies.txt
```

**Chat:**
```bash
curl -X POST http://localhost:5000/fitness/chat \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{"message":"Give me a workout"}'
```

### Using JavaScript

```javascript
// Register
fetch('http://localhost:5000/auth/register', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  credentials: 'include',
  body: JSON.stringify({
    name: 'John',
    email: 'john@test.com',
    password: 'password123',
    age: 30,
    weight: 80,
    height: 180,
    gender: 'Male',
    goal: 'Build muscle',
    diet_preference: 'High protein'
  })
})
.then(r => r.json())
.then(d => console.log(d));

// Chat
fetch('http://localhost:5000/fitness/chat', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  credentials: 'include',
  body: JSON.stringify({ message: 'Give me a workout' })
})
.then(r => r.json())
.then(d => console.log(d));
```

---

## Troubleshooting

### "Not authenticated" Error
**Cause:** Session not being created
**Solution:**
1. Ensure backend is running: `python app.py`
2. Check that `credentials: 'include'` is in fetch requests
3. Verify database file exists: `backend/fitness.db`

### "Failed to get response" Error
**Cause:** Ollama not running or LLM error
**Solution:**
```bash
# Start Ollama
ollama serve

# Verify connection
curl http://localhost:11434/api/tags
```

### "Port 5000 already in use"
**Solution:**
```bash
# Find process
netstat -ano | findstr :5000

# Kill process
taskkill /PID <PID> /F

# Or change port in backend/app.py
app.run(port=5001)
```

### "Module not found" Error
**Solution:**
```bash
pip install -r requirements.txt
```

### "Database is locked"
**Solution:**
```bash
rm backend/fitness.db
python app.py
```

---

## Complete API Documentation

For detailed endpoint specifications, request/response examples, and error codes, see `backend/DOCUMENTATION.md` and `backend/QUICK_REFERENCE.md`.

---

## Frontend and Backend Connection

- **Frontend** served from `http://localhost:5000`
- **API** endpoints at `http://localhost:5000/auth/*`, `/fitness/*`, `/user/*`, `/progress/*`
- **Session-based auth** - all requests use `credentials: 'include'`
- **CORS** enabled for localhost

---

## Running the Application

### Quick Start Script (Optional)
Create `start.ps1` (PowerShell):
```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope Process
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
cd backend
python app.py
```

Run:
```powershell
.\start.ps1
```

---

## Environment Setup

### Optional: Set Environment Variables

Create `.env` file in project root:
```
SECRET_KEY=your-secret-key-here
FLASK_ENV=development
OLLAMA_URL=http://localhost:11434
```

---

## User Flow

1. **Register** → User creates account with fitness profile
2. **Login** → Session is created, stored in browser cookies
3. **Dashboard** → View profile, stats, quick actions
4. **Chat** → Ask AI fitness coach questions
5. **Progress** → Track daily metrics, view weekly summaries
6. **Profile Update** → Modify fitness goals and preferences

---

## Development Notes

- **Database:** Auto-created `backend/fitness.db` on first run
- **Sessions:** Stored as secure HTTP-only cookies
- **LLM:** Ollama Llama 3.2 via `http://localhost:11434`
- **Prompts:** Personalized using user profile context
- **Frontend:** Single-page app with 6 HTML files

---

## Project Statistics

- **Backend:** ~800 lines of Python code
- **Frontend:** ~400 lines of JavaScript + HTML/CSS
- **API Endpoints:** 15 (fully documented)
- **Database Tables:** 3 (users, chats, progress)
- **Models:** 4 (User, Chat, Progress, db)
- **Routes:** 4 blueprints (auth, fitness, user, progress)

---

## Security Features

- ✅ Password hashing (werkzeug)
- ✅ HTTP-only session cookies
- ✅ SameSite cookie protection
- ✅ CORS restricted to localhost
- ✅ Session-based authentication
- ✅ Input validation on all endpoints

---

## Dependencies

See `requirements.txt`:
- Flask 3.0.0
- Flask-SQLAlchemy 3.1.1
- Flask-CORS 4.0.0
- requests 2.31.0
- Werkzeug 3.0.1

---

## Learning Resources

- Flask: https://flask.palletsprojects.com/
- SQLAlchemy: https://www.sqlalchemy.org/
- Ollama: https://ollama.ai/
- Llama 3.2: https://llama.meta.com/

---

## Support

For issues:
1. Check the [Troubleshooting](#troubleshooting) section
2. Run `python health_check.py` to diagnose problems
3. Review backend logs for detailed error messages
4. Check browser console (F12) for frontend errors

---

## Verification Checklist

- [ ] Python venv activated
- [ ] Dependencies installed (`pip install -r requirements.txt`)
- [ ] Ollama running (`ollama serve`)
- [ ] Backend started (`python app.py` from backend folder)
- [ ] Browser shows home page at `http://localhost:5000`
- [ ] Can register and login
- [ ] Chat interface responds with AI messages
- [ ] Progress tracking saves data

---

**Status:** Ready for Development & Testing


