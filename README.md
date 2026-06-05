# CareCall

An AI-powered patient scheduling agent that handles appointment booking through natural conversation.

## What it does
- Patients describe what they need in plain language
- CareCall finds an available slot and confirms the booking
- Agent memory remembers patient preferences across sessions
- Live analytics dashboard tracks resolution rate, top doctors, and busiest days

## Tech stack
- Backend: Python, FastAPI
- Frontend: React
- AI: Groq LLM, swappable to Claude in one config line
- Database: TinyDB

## How to run

### Backend
cd backend
python3 -m venv venv
source venv/bin/activate
pip install fastapi uvicorn groq python-dotenv tinydb
echo 'GROQ_API_KEY=your_key_here' > .env
uvicorn main:app --reload

### Frontend
cd frontend
npm install
npm start

Open http://localhost:3000 for the chat and http://localhost:3000/dashboard for analytics.

## Built by
Nethra Murugan - Product and AI
