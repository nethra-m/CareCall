cat > README.md << 'EOF'
# CareCall 🏥

An AI-powered patient scheduling agent that handles appointment booking through natural conversation.

## What it does
- Patients describe what they need in plain language
- CareCall finds an available slot and confirms the booking
- Agent memory remembers patient preferences across sessions
- Live analytics dashboard tracks resolution rate, top doctors, and busiest days

## Tech stack
- **Backend:** Python, FastAPI
- **Frontend:** React
- **AI:** Groq (LLM), swappable to Claude in one config line
- **Database:** TinyDB (JSON)

## Key features
- Natural language appointment booking
- Agent memory — returning patients don't repeat themselves
- Structured booking confirmation with green confirmation card
- Analytics dashboard with KPIs: resolution rate, bookings by day, bookings by doctor

## How to run

### Backend
```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install fastapi uvicorn groq python-dotenv tinydb
echo 'GROQ_API_KEY=your_key_here' > .env
uvicorn main:app --reload
```

### Frontend
```bash
cd frontend
npm install
npm start
```

Then open http://localhost:3000 for the chat and http://localhost:3000/dashboard for analytics.

## Built by
Nethra Murugan — Product & AI
EOF
