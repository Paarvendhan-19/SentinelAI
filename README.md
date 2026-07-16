# SentinelAI

**National Security Cyber Resilience Engine**

SentinelAI is a proactive risk prioritization and compliance generation tool. It analyzes simulated infrastructure vulnerabilities (using LangGraph and a mock KEV feed) and utilizes Llama 3.1 via Groq to autonomously draft regulatory compliance reports (CERT-In, DPBI, and Consumer Advisories).

## Prerequisites

1. **Python 3.8+**
2. **Node.js & npm**
3. **Groq API Key** (Get one at [console.groq.com](https://console.groq.com/))

## Setup Instructions

### 1. Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install the required Python dependencies:
   ```bash
   pip install fastapi uvicorn pydantic langgraph groq python-dotenv
   ```
3. Set up your API key:
   Open the `backend/.env` file and replace the placeholder with your actual Groq API key:
   ```env
   GROQ_API_KEY=your_groq_api_key_here
   ```

### 2. Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install the required Node dependencies:
   ```bash
   npm install
   ```

## How to Run

### Method 1: Using the provided batch script (Windows)
Double-click the `run.bat` file in the root directory. It will automatically start both the FastAPI backend and the Vite frontend in separate command prompt windows.

### Method 2: Manual Start (Terminal)

**Terminal 1 (Backend):**
```bash
cd backend
uvicorn main:app --reload --port 8000
```

**Terminal 2 (Frontend):**
```bash
cd frontend
npm run dev
```

Once both servers are running, open your browser and navigate to:
**http://localhost:5173**
