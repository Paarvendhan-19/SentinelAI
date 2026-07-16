@echo off
echo Starting SentinelAI Backend...
start cmd /k "cd backend && uvicorn main:app --reload --port 8000"

echo Starting SentinelAI Frontend...
start cmd /k "cd frontend && npm run dev"

echo Both servers are starting up!
echo The frontend will be available at http://localhost:5173
echo The backend API will be running at http://localhost:8000
