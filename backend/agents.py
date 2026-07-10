import os
from typing import TypedDict, List
from langgraph.graph import StateGraph, END
from groq import Groq
from dotenv import load_dotenv

# Automatically load environment variables from the backend/.env file
load_dotenv()

# Safely retrieve the API key from the system environment
GROQ_API_KEY = os.getenv("GROQ_API_KEY")

# Initialize the Groq Client safely if the key exists
client = None
if GROQ_API_KEY:
    client = Groq(api_key=GROQ_API_KEY)
else:
    print("[WARN] GROQ_API_KEY not found in environment variables. Running in deterministic fallback mode.")

# ---------------------------------------------------------
# 1. Define the Shared Memory State
# ---------------------------------------------------------
class AgentState(TypedDict):
    asset_name: str
    gmis_score: float
    risk_tier: str
    attack_path: List[str]
    cert_in_report: dict
    dpdp_status: str

# ---------------------------------------------------------
# 2. Define the Agents (Nodes)
# ---------------------------------------------------------
def compliance_agent(state: AgentState):
    """
    Calculates the deterministic risk tiers and default compliance data.
    """
    score = state.get("gmis_score", 0)
    
    if score >= 85:
        report = {
            "severity": "CRITICAL BREACH",
            "action_required": "Mandatory CERT-In Notification within 6 Hours. Deploy autonomous containment playbooks immediately.",
            "legal_directive": "Initiate DPDP Data Fiduciary protocols. High probability of citizen data exposure. Prepare public disclosure."
        }
        status = "BREACH PROTOCOL INITIATED"
    elif score >= 60:
        report = {
            "severity": "HIGH RISK",
            "action_required": "Prepare preliminary incident report. 24-Hour resolution window.",
            "legal_directive": "Monitor for lateral movement toward citizen databases. Enforce strict access logging."
        }
        status = "ELEVATED MONITORING"
    else:
        report = {
            "severity": "MODERATE",
            "action_required": "Standard 72-Hour Patch Cycle",
            "legal_directive": "Minimal risk to citizen PII. Normal operations."
        }
        status = "SECURE"
        
    return {"cert_in_report": report, "dpdp_status": status}

def executive_summary_agent(state: AgentState):
    """
    The Generative AI Brain. Uses Groq (Llama 3) via the environment key
    to dynamically rewrite the CERT-In directive based on the attack path.
    """
    # Force a fallback if the environment key was never loaded
    if not client:
        return state

    path_string = " ➔ ".join(state['attack_path'])
    prompt = f"""
    You are an elite Cybersecurity Incident Commander for the Government of India.
    We just simulated a cyberattack. The target was {state['asset_name']}.
    The attacker traversed this exact path: {path_string}.
    The Government Mission Impact Score (GMIS) is {state['gmis_score']}/100.
    
    Write a strict, professional, 2-sentence incident response directive. 
    Do not use introductory phrases like "Here is the directive". Just output the 2 sentences.
    """

    try:
        # Call the Llama 3 model on Groq
        chat_completion = client.chat.completions.create(
            messages=[{"role": "user", "content": prompt}],
            model="llama-3.1-8b-instant",
            temperature=0.2,
            max_tokens=150
        )
        
        # Extract the AI's response
        ai_directive = chat_completion.choices[0].message.content.strip()
        
        # Dynamically overwrite the default text with the true AI generation
        state["cert_in_report"]["action_required"] = f"[GenAI OVERRIDE] {ai_directive}"
        
    except Exception as e:
        # If the API limits out or network connectivity breaks, fallback safely
        print(f"[ERROR] Groq API execution failed, falling back safely: {e}")
        pass

    return state

# ---------------------------------------------------------
# 3. Build the LangGraph Orchestrator
# ---------------------------------------------------------
workflow = StateGraph(AgentState)

# Add the agents to the graph
workflow.add_node("compliance_officer", compliance_agent)
workflow.add_node("executive_brief", executive_summary_agent)

# Define the flow sequence (Entry -> Compliance -> GenAI -> End)
workflow.set_entry_point("compliance_officer")
workflow.add_edge("compliance_officer", "executive_brief")
workflow.add_edge("executive_brief", END)

# Compile the engine into an executable application imported by main.py
sentinel_ai_orchestrator = workflow.compile()