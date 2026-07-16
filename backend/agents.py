import os
import json
from typing import TypedDict
from langgraph.graph import StateGraph, END
from groq import Groq
from dotenv import load_dotenv

load_dotenv()
GROQ_API_KEY = os.getenv("GROQ_API_KEY")

client = None
if GROQ_API_KEY:
    client = Groq(api_key=GROQ_API_KEY)

class AgentState(TypedDict):
    topology: dict
    active_kev: dict
    flagged_asset_id: str
    gmis_score: float
    risk_tier: str
    patch_window_status: str
    lateral_attack_path: str
    compliance_reports: dict

def prioritizer_agent(state: AgentState):
    """
    Agent 1 (Deterministic): Evaluates static topology against active KEV.
    """
    kev = state.get("active_kev", {})
    topology = state.get("topology", {})
    
    affected_node_id = kev.get("affected_node")
    affected_node = next((n for n in topology.get("nodes", []) if n["id"] == affected_node_id), None)
    
    if affected_node:
        criticality = affected_node.get("criticality", 0)
        is_internet = affected_node.get("is_internet_facing", False)
        
        if is_internet or criticality >= 85:
            state["flagged_asset_id"] = affected_node_id
            state["gmis_score"] = float(max(95, criticality))
            state["risk_tier"] = "CRITICAL"
            state["patch_window_status"] = "12-hour CERT-In mitigation window has started."
        else:
            state["flagged_asset_id"] = affected_node_id
            state["gmis_score"] = 40.0
            state["risk_tier"] = "MODERATE"
            state["patch_window_status"] = "Standard 72-hour patch window."
    else:
        state["flagged_asset_id"] = "Unknown"
        state["gmis_score"] = 0.0
        state["risk_tier"] = "UNKNOWN"
        state["patch_window_status"] = "UNKNOWN"
        
    return state

def modeler_agent(state: AgentState):
    """
    Agent 2 (LLM): Predicts the likely lateral attack path.
    """
    if state.get("gmis_score", 0) < 80:
        state["lateral_attack_path"] = "Minimal lateral movement expected due to low risk tier."
        return state
        
    if not client:
        # Fallback mock for demo if no API key is provided
        state["lateral_attack_path"] = f"The attacker will likely leverage the unauthenticated RCE on {state['flagged_asset_id']} to bypass edge security. From there, they are predicted to pivot internally toward the Core Database to exfiltrate sensitive citizen records."
        return state
        
    prompt = f"""
    You are an elite cyber threat modeler.
    An unauthenticated RCE vulnerability ({state['active_kev'].get('cve_id')}) has been identified on the {state['flagged_asset_id']}.
    The infrastructure topology contains these nodes: {[n['id'] for n in state['topology'].get('nodes', [])]}.
    Write a concise, 2-sentence prediction of the likely lateral attack path from the compromised node to a sensitive internal node (like a database or microservice).
    """
    
    try:
        completion = client.chat.completions.create(
            messages=[{"role": "user", "content": prompt}],
            model="llama-3.1-8b-instant",
            temperature=0.3,
            max_tokens=100
        )
        state["lateral_attack_path"] = completion.choices[0].message.content.strip()
    except Exception as e:
        state["lateral_attack_path"] = f"Prediction failed due to API error: {e}"
        
    return state

def compliance_agent(state: AgentState):
    """
    Agent 3 (LLM with JSON Schema): Generates exactly three compliance reports if PII is at risk.
    """
    topology = state.get("topology", {})
    has_pii_at_risk = any(n.get("contains_pii") for n in topology.get("nodes", []))
    
    if state.get("gmis_score", 0) < 80 or not has_pii_at_risk:
        state["compliance_reports"] = {
            "cert_in_report": "N/A - Risk below critical threshold or no PII at risk.",
            "dpdp_board_notice": "N/A - Risk below critical threshold or no PII at risk.",
            "consumer_advisory": "N/A - Risk below critical threshold or no PII at risk."
        }
        return state

    if not client:
        # Fallback mock for demo if no API key is provided
        state["compliance_reports"] = {
            "cert_in_report": f"**CERT-In Preliminary Report**\n\nIncident Type: Remote Code Execution\nAffected Asset: {state['flagged_asset_id']}\nSeverity: Critical (GMIS: {state['gmis_score']})\nContainment Action: Initiating 12-hour mandatory patch cycle and segmenting affected network zone.",
            "dpdp_board_notice": f"**DPBI 72-Hour Regulatory Notice (Section 8(6))**\n\nNature of Personal Data Breach: Potential unauthorized access to PII via compromised edge gateway.\nRoot Cause: Unpatched KEV on {state['flagged_asset_id']}.\nMitigation: Asset isolation and forensic audit initiated. Affected Data Principals are being notified.",
            "consumer_advisory": "Subject: Important Security Notice Regarding Your Account\n\nDear Citizen,\n\nWe are writing to inform you of a potential security incident involving our network. While we have no direct evidence that your personal data has been misused, we are taking precautionary measures.\n\nWe strongly advise you to enable Two-Factor Authentication (2FA) on your account and remain vigilant against phishing attempts.\n\nSincerely,\nSecurity Team"
        }
        return state

    prompt = f"""
    You are a Chief Compliance Officer for the Government of India.
    A critical risk (Score: {state['gmis_score']}) has been flagged due to {state['active_kev'].get('cve_id')} on {state['flagged_asset_id']}.
    The predicted lateral path is: {state['lateral_attack_path']}
    This path threatens systems containing PII data.
    
    Generate exactly three compliance documents as a JSON object with these exact keys:
    1. "cert_in_report": The CERT-In 6-Hour Report. Draft a preliminary notification formatted to mimic the official CERT-In Incident Reporting Form. Explicitly include the physical location, affected IP address, type of incident, and containment actions taken.
    2. "dpdp_board_notice": The DPDP Act 72-Hour Detailed Report. Draft the formal Data Protection Board of India (DPBI) notification under Section 8(6) and Rule 7. Include the root cause, mitigation measures, and a summary of how the affected individuals are being notified.
    3. "consumer_advisory": The Plain-Language Consumer Advisory. Draft an empathetic, jargon-free email template for affected Data Principals. In "concise, clear and plain language" (per DPDP Act), advise them on the breach, likely consequences, and protective steps (e.g., enabling 2FA).
    
    CRITICAL RULES FOR JSON OUTPUT:
    - Return ONLY a valid JSON object matching this EXACT schema:
    {{
      "cert_in_report": "Your full report text here...",
      "dpdp_board_notice": "Your full notice text here...",
      "consumer_advisory": "Your full email text here..."
    }}
    - The values MUST be flat strings. Do NOT create nested objects inside them.
    - Format the string values using Markdown and escape newlines (\\n) properly.
    """
    
    try:
        completion = client.chat.completions.create(
            messages=[{"role": "user", "content": prompt}],
            model="llama-3.1-8b-instant",
            temperature=0.2,
            response_format={"type": "json_object"}
        )
        response_json = json.loads(completion.choices[0].message.content)
        
        def safe_get(key):
            val = response_json.get(key)
            if isinstance(val, (dict, list)):
                return json.dumps(val, indent=2)
            if not val:
                return "Missing or empty report from LLM."
            return str(val)

        state["compliance_reports"] = {
            "cert_in_report": safe_get("cert_in_report"),
            "dpdp_board_notice": safe_get("dpdp_board_notice"),
            "consumer_advisory": safe_get("consumer_advisory")
        }
    except Exception as e:
        state["compliance_reports"] = {
            "error": f"Failed to generate reports: {e}",
            "cert_in_report": "N/A",
            "dpdp_board_notice": "N/A",
            "consumer_advisory": "N/A"
        }
        
    return state

# Orchestrate LangGraph
workflow = StateGraph(AgentState)

workflow.add_node("prioritizer_agent", prioritizer_agent)
workflow.add_node("modeler_agent", modeler_agent)
workflow.add_node("compliance_agent", compliance_agent)

workflow.set_entry_point("prioritizer_agent")
workflow.add_edge("prioritizer_agent", "modeler_agent")
workflow.add_edge("modeler_agent", "compliance_agent")
workflow.add_edge("compliance_agent", END)

sentinel_ai_orchestrator = workflow.compile()