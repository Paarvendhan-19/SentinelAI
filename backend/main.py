from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import random

from agents import sentinel_ai_orchestrator

app = FastAPI(title="SentinelAI Backend")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class SimulationRequest(BaseModel):
    entry_point: str
    target_asset: str
    exploitability: int

@app.get("/api/v1/topology")
def get_topology():
    nodes = [
        {"id": "Internet", "type": "External", "criticality": 10},
        {"id": "Outer_Gateway", "type": "Firewall", "criticality": 50},
        {"id": "CBSE_Exam_Portal", "type": "Web App", "criticality": 90},
        {"id": "Core_Subnet_Router", "type": "Router", "criticality": 80},
        {"id": "Citizen_Identity_Service", "type": "Microservice", "criticality": 95},
        {"id": "PostgreSQL_DB", "type": "Database", "criticality": 100},
    ]
    edges = [
        {"source": "Internet", "target": "Outer_Gateway"},
        {"source": "Outer_Gateway", "target": "CBSE_Exam_Portal"},
        {"source": "Outer_Gateway", "target": "Core_Subnet_Router"},
        {"source": "Core_Subnet_Router", "target": "Citizen_Identity_Service"},
        {"source": "Core_Subnet_Router", "target": "PostgreSQL_DB"},
        {"source": "Citizen_Identity_Service", "target": "PostgreSQL_DB"},
    ]
    return {"nodes": nodes, "edges": edges}

@app.post("/api/v1/simulations/run")
def run_simulation(req: SimulationRequest):
    # Determine basic attack path based on target
    attack_path = ["Internet", "Outer_Gateway"]
    if req.target_asset == "PostgreSQL_DB":
        attack_path.extend(["Core_Subnet_Router", "PostgreSQL_DB"])
    elif req.target_asset == "Citizen_Identity_Service":
        attack_path.extend(["Core_Subnet_Router", "Citizen_Identity_Service"])
    elif req.target_asset == "CBSE_Exam_Portal":
        attack_path.extend(["CBSE_Exam_Portal"])
        
    gmis_score = float(req.exploitability + random.randint(-5, 5))
    gmis_score = min(max(gmis_score, 0), 100)
    
    # Initialize state for LangGraph
    initial_state = {
        "asset_name": req.target_asset,
        "gmis_score": gmis_score,
        "risk_tier": "CRITICAL" if gmis_score >= 85 else "HIGH" if gmis_score >= 60 else "MODERATE",
        "attack_path": attack_path,
        "cert_in_report": {},
        "dpdp_status": ""
    }
    
    # Invoke orchestrator
    result_state = sentinel_ai_orchestrator.invoke(initial_state)
    
    # Generate mock MITRE timeline
    mitre_timeline = []
    for i, node in enumerate(attack_path):
        next_target = attack_path[i+1] if i + 1 < len(attack_path) else "Objective Reached"
        mitre_timeline.append({
            "node_id": node,
            "tactic": "Initial Access" if i == 0 else "Lateral Movement",
            "technique_id": "T1190" if i == 0 else "T1021",
            "technique_name": "Exploit Public-Facing Application" if i == 0 else "Remote Services",
            "next_predicted_target": next_target,
            "containment_action": f"Isolate {node} from subnet"
        })

    return {
        "status": "COMPLETED",
        "entry_point": req.entry_point,
        "target_asset": req.target_asset,
        "nodes_compromised": len(attack_path),
        "attack_path": attack_path,
        "gmis_score": round(result_state.get("gmis_score", 0)),
        "risk_tier": result_state.get("risk_tier", ""),
        "compliance_intelligence": {
            "severity": result_state.get("cert_in_report", {}).get("severity", ""),
            "action_required": result_state.get("cert_in_report", {}).get("action_required", ""),
            "regulatory_framework": "CERT-In & DPDP Act 2023"
        },
        "mitre_attack_timeline": mitre_timeline,
        "dpdp_status": result_state.get("dpdp_status", "")
    }
