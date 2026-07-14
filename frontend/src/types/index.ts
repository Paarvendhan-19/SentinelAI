export interface TopologyNode {
  id: string;
  type: string;
  criticality: number;
}

export interface TopologyEdge {
  source: string;
  target: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  message: string;
  type: 'info' | 'warning' | 'critical' | 'success';
}

export interface MitreStep {
  node_id: string;
  tactic: string;
  technique_id: string;
  technique_name: string;
  next_predicted_target: string;
  containment_action: string;
}

export interface SimulationResult {
  status: string;
  entry_point: string;
  target_asset: string;
  nodes_compromised: number;
  attack_path: string[];
  gmis_score: number;
  risk_tier: string;
  compliance_intelligence: {
    severity: string;
    action_required: string;
    regulatory_framework: string;
  };
  mitre_attack_timeline: MitreStep[];
  dpdp_status: string;
}
