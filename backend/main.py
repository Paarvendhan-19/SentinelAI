from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
import asyncio
import json
from mock_data import TOPOLOGY, KEV_FEED
from agents import sentinel_ai_orchestrator

app = FastAPI(title="SentinelAI API", description="Proactive Risk Prioritizer & Compliance Engine")

# Configure CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class AnalyzeRequest(BaseModel):
    entry_point: str
    target_asset: str
    exploitability: int

@app.get("/api/v1/topology")
async def get_topology():
    """Returns the static asset map for ReactFlow."""
    return TOPOLOGY

@app.get("/api/v1/threats")
async def get_threats():
    """Returns the curated Threat Feed (KEVs)."""
    return KEV_FEED

@app.post("/api/v1/analyze")
async def trigger_analysis(request: AnalyzeRequest):
    """Triggers the LangGraph risk assessment."""
    active_kev = next((kev for kev in KEV_FEED if kev["affected_node"] == request.target_asset), KEV_FEED[0])
    
    initial_state = {
        "topology": TOPOLOGY,
        "active_kev": active_kev,
        "flagged_asset_id": request.target_asset,
        "gmis_score": 0.0,
        "risk_tier": "UNKNOWN",
        "patch_window_status": "UNKNOWN",
        "lateral_attack_path": "",
        "compliance_reports": {}
    }
    
    # Execute LangGraph workflow synchronously
    final_state = sentinel_ai_orchestrator.invoke(initial_state)
    
    return final_state

async def log_generator(target_asset: str):
    """Simulates a live audit log stream (SSE)."""
    active_kev = next((kev for kev in KEV_FEED if kev["affected_node"] == target_asset), KEV_FEED[0])
    cve_id = active_kev.get("cve_id", "Unknown CVE")
    
    logs = [
        {"type": "info", "message": "Initiating proactive risk assessment..."},
        {"type": "warning", "message": f"Agent 1: Scanning asset map for unpatched KEVs targeting {target_asset}..."},
        {"type": "critical", "message": f"Agent 1: Identified unpatched {cve_id} on {target_asset}! Regulatory patching window logic triggered."},
        {"type": "info", "message": "Agent 2: Modeling potential attack path and calculating GMIS score..."},
        {"type": "success", "message": "Agent 3: Auto-drafting CERT-In, DPBI, and Consumer compliance notifications."}
    ]
    for log in logs:
        yield f"data: {json.dumps(log)}\n\n"
        await asyncio.sleep(1.2)

@app.get("/api/v1/stream-logs")
async def stream_logs(asset: str = "Public_Gateway"):
    """Handles Server-Sent Events (SSE) for the live audit log."""
    return StreamingResponse(log_generator(asset), media_type="text/event-stream")
