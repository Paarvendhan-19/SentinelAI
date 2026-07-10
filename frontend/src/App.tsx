import React, { useEffect, useState, useRef, FormEvent } from 'react';
import ReactFlow, { Background, Controls, MiniMap, useNodesState, useEdgesState, MarkerType } from 'reactflow';
import type { Node, Edge } from 'reactflow'; // <-- The Fix: Exporting Node and Edge explicitly as Types
import 'reactflow/dist/style.css';
import {
  ShieldAlert, Network, RefreshCw, Radio, ShieldCheck, Terminal, ShieldX,
  Cpu, ServerCrash, CheckCircle2, AlertTriangle, Info, Clock, Zap, BarChart3
} from 'lucide-react';

// --- TypeScript Interfaces ---
interface TopologyNode {
  id: string;
  type: string;
  criticality: number;
}

interface TopologyEdge {
  source: string;
  target: string;
}

interface AuditLog {
  id: string;
  timestamp: string;
  message: string;
  type: 'info' | 'warning' | 'critical' | 'success';
}

interface MitreStep {
  node_id: string;
  tactic: string;
  technique_id: string;
  technique_name: string;
  next_predicted_target: string;
  containment_action: string;
}

interface SimulationResult {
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

// --- Helper Functions ---
const getPositionForNode = (id: string) => {
  const layouts: Record<string, { x: number; y: number }> = {
    "Internet": { x: 50, y: 150 },
    "Outer_Gateway": { x: 250, y: 150 },
    "CBSE_Exam_Portal": { x: 500, y: 50 },
    "Core_Subnet_Router": { x: 500, y: 250 },
    "Citizen_Identity_Service": { x: 750, y: 320 },
    "PostgreSQL_DB": { x: 800, y: 120 },
  };
  return layouts[id] || { x: Math.random() * 400, y: Math.random() * 300 };
};

const initialNodeTypes = {};
const initialEdgeTypes = {};

export default function App() {
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [loading, setLoading] = useState<boolean>(true);

  const [entryPoint, setEntryPoint] = useState<string>('Internet');
  const [targetAsset, setTargetAsset] = useState<string>('PostgreSQL_DB');
  const [exploitability, setExploitability] = useState<number>(85);

  const [simResult, setSimResult] = useState<SimulationResult | null>(null);
  const [runningSim, setRunningSim] = useState<boolean>(false);

  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const logEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [auditLogs]);

  const addLog = (message: string, type: AuditLog['type']) => {
    const now = new Date();
    const timeString = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}.${now.getMilliseconds().toString().padStart(3, '0')}`;
    setAuditLogs(prev => [...prev, { id: crypto.randomUUID(), timestamp: timeString, message, type }]);
  };

  const fetchTopology = async () => {
    try {
      setLoading(true);
      addLog("Initializing NetworkX topology sync...", "info");
      const res = await fetch('http://127.0.0.1:8000/api/v1/topology');
      if (!res.ok) throw new Error("Failed to fetch topology");

      const data = await res.json();

      const formattedNodes: Node[] = data.nodes.map((node: TopologyNode) => {
        const isCritical = node.criticality >= 90;
        return {
          id: node.id,
          position: getPositionForNode(node.id),
          data: {
            label: (
              <div className="p-1 font-sans text-center">
                <div className="font-bold text-xs tracking-wide text-slate-100">{node.id.replace(/_/g, ' ')}</div>
                <div className="text-[10px] uppercase font-mono mt-1 text-blue-400">{node.type}</div>
              </div>
            )
          },
          style: {
            background: '#0f172a',
            color: '#f8fafc',
            border: isCritical ? '2px solid #ef4444' : '1px solid #334155',
            borderRadius: '10px',
            width: 180,
          }
        };
      });

      const formattedEdges: Edge[] = data.edges.map((edge: TopologyEdge, index: number) => ({
        id: `e-${index}`,
        source: edge.source,
        target: edge.target,
        animated: true,
        style: { stroke: '#475569', strokeWidth: 2 },
        markerEnd: { type: MarkerType.ArrowClosed, color: '#475569' }
      }));

      setNodes(formattedNodes);
      setEdges(formattedEdges);
      addLog(`Synchronized ${data.nodes.length} nodes and ${data.edges.length} edges successfully.`, "success");
    } catch (err) {
      console.error(err);
      addLog("Failed to synchronize infrastructure topology.", "critical");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTopology();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const runSimulation = async (e: FormEvent) => {
    e.preventDefault();
    try {
      setRunningSim(true);
      setAuditLogs([]);
      addLog(`Initiating threat vector simulation targeting [${targetAsset}]...`, "info");
      addLog(`[Agent 1] Isolation Forest Anomaly Engine running on feature vectors...`, "warning");

      const res = await fetch('http://127.0.0.1:8000/api/v1/simulations/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          entry_point: entryPoint,
          target_asset: targetAsset,
          exploitability: Number(exploitability)
        })
      });

      const data: SimulationResult = await res.json();
      setSimResult(data);

      addLog(`[Agent 1] Evaluated Target Path. GMIS Score: ${data.gmis_score} (${data.risk_tier})`, data.gmis_score >= 85 ? "critical" : "warning");
      addLog(`[Agent 2] Markov Chain calculated probable next-hop vectors for ${data.nodes_compromised} nodes.`, "info");

      data.mitre_attack_timeline.forEach((step) => {
        addLog(`[SOAR Execution] ${step.node_id}: Automated action -> ${step.containment_action}`, "success");
      });

      addLog(`[Agent 3] Llama 3.1 Generated Directive: ${data.compliance_intelligence.severity}`, data.gmis_score >= 85 ? "critical" : "success");
      addLog(`[Agent 3] DPDP Protocol Enforced: ${data.dpdp_status}`, "success");

      if (data.attack_path) {
        setNodes((nds) => nds.map((n) => {
          const isCompromised = data.attack_path.includes(n.id);
          return {
            ...n,
            style: {
              ...n.style,
              border: isCompromised ? '2px solid #dc2626' : '1px solid #334155',
              background: isCompromised ? '#450a0a' : '#0f172a'
            }
          };
        }));
        setEdges((eds) => eds.map((e) => {
          const sourceIdx = data.attack_path.indexOf(e.source);
          const targetIdx = data.attack_path.indexOf(e.target);
          const isPathActive = sourceIdx !== -1 && targetIdx !== -1 && targetIdx === sourceIdx + 1;
          return {
            ...e,
            style: { stroke: isPathActive ? '#dc2626' : '#475569', strokeWidth: isPathActive ? 3 : 2 },
            markerEnd: { type: MarkerType.ArrowClosed, color: isPathActive ? '#dc2626' : '#475569' }
          };
        }));
      }
    } catch (err) {
      console.error(err);
      addLog("Multi-Agent Simulation loop encountered a fatal error.", "critical");
    } finally {
      setRunningSim(false);
    }
  };

  const LogIcon = ({ type }: { type: AuditLog['type'] }) => {
    switch (type) {
      case 'info': return <Info size={14} className="text-blue-400 mt-0.5 shrink-0" />;
      case 'warning': return <AlertTriangle size={14} className="text-yellow-500 mt-0.5 shrink-0" />;
      case 'critical': return <ServerCrash size={14} className="text-red-500 mt-0.5 shrink-0" />;
      case 'success': return <CheckCircle2 size={14} className="text-emerald-500 mt-0.5 shrink-0" />;
      default: return <Info size={14} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50 flex font-sans">
      <aside className="w-64 border-r border-slate-800 bg-slate-900 p-6 flex flex-col gap-8 shrink-0">
        <div className="flex items-center gap-3 text-blue-500 font-bold text-2xl">
          <ShieldAlert size={32} />
          <span>Sentinel<span className="text-white">AI</span></span>
        </div>
        <nav className="flex flex-col gap-2">
          <button className="flex items-center gap-3 text-slate-200 bg-slate-800 p-3 rounded-lg border border-slate-700 w-full text-left font-medium">
            <Network size={20} className="text-blue-500" /> Cyber Twin Model
          </button>
        </nav>
      </aside>

      <main className="flex-1 p-8 flex flex-col gap-6 h-screen overflow-y-auto">
        <header className="flex justify-between items-end border-b border-slate-800 pb-5 shrink-0">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">National Security Cyber Resilience Engine</h1>
            <p className="text-slate-400 text-sm mt-1">Multi-Agent LangGraph Architecture Dashboard</p>
          </div>
          <button onClick={fetchTopology} className="flex items-center gap-2 border border-slate-700 bg-slate-800 hover:bg-slate-700 px-4 py-2 rounded-lg text-sm transition-colors">
            <RefreshCw size={16} /> Sync Infrastructure Topology
          </button>
        </header>

        {/* 3-AGENT EXECUTION CONTROLS */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 shrink-0">
          <form onSubmit={runSimulation} className="bg-slate-900 border border-slate-800 p-5 rounded-xl flex flex-col gap-4">
            <h3 className="font-semibold text-sm text-slate-300 flex items-center gap-2 border-b border-slate-800 pb-2">
              <Radio size={16} className="text-red-500 animate-pulse" /> Agent Initialization Vectors
            </h3>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs text-slate-400 font-medium">Target National Asset</label>
              <select value={targetAsset} onChange={(e) => setTargetAsset(e.target.value)} className="w-full bg-slate-950 border border-slate-700 p-2.5 rounded-lg text-sm text-slate-200 outline-none focus:border-blue-500">
                <option value="PostgreSQL_DB">PostgreSQL Central Core Database</option>
                <option value="Citizen_Identity_Service">Citizen Identity Service Microservice</option>
                <option value="CBSE_Exam_Portal">CBSE National Exam Records Portal</option>
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs text-slate-400 font-medium">Exploitability Complexity Score: {exploitability}</label>
              <input type="range" min="10" max="100" value={exploitability} onChange={(e) => setExploitability(Number(e.target.value))} className="w-full accent-blue-500 bg-slate-950 h-2 rounded-lg cursor-pointer" />
            </div>

            <button type="submit" disabled={runningSim} className="w-full bg-blue-600 hover:bg-blue-500 text-white font-medium p-2.5 rounded-lg text-sm transition-colors mt-2 disabled:opacity-50">
              {runningSim ? "Running Multi-Agent Workflows..." : "Execute Agent Simulation"}
            </button>
          </form>

          {/* COMPLIANCE AGENT OUTPUTS */}
          <div className="xl:col-span-2 bg-slate-900 border border-slate-800 p-5 rounded-xl flex flex-col justify-between">
            <h3 className="font-semibold text-sm text-slate-300 flex items-center gap-2 border-b border-slate-800 pb-2">
              <ShieldCheck size={18} className="text-emerald-500" /> Agent 3: Regulatory Compliance Directives (Llama 3.1)
            </h3>
            {simResult ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 my-2">
                <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 flex flex-col justify-center items-center">
                  <div className="text-xs text-slate-400 font-semibold tracking-wider uppercase">GMIS Impact Rating</div>
                  <div className={`text-3xl font-extrabold mt-2 ${simResult.gmis_score >= 85 ? 'text-red-500' : 'text-orange-500'}`}>{simResult.gmis_score}</div>
                  <div className="text-[10px] text-slate-500 mt-1 uppercase tracking-widest font-mono">{simResult.risk_tier}</div>
                </div>
                <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 md:col-span-2 flex flex-col gap-2">
                  <div className="text-xs font-semibold text-orange-400 flex items-center gap-1.5">
                    <Terminal size={14} /> CERT-In Mandatory Incident Directive
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed font-mono">{simResult.compliance_intelligence?.action_required}</p>
                  <div className="border-t border-slate-900 pt-2 mt-1">
                    <span className="text-[10px] font-mono bg-emerald-950/50 text-emerald-400 border border-emerald-900/50 px-2 py-0.5 rounded">
                      DPDP Protocol: {simResult.dpdp_status}
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-slate-500 text-sm italic py-8 text-center flex flex-col items-center justify-center gap-2">
                <ShieldX size={24} className="text-slate-600" /> Awaiting live threat execution constraints to generate LangGraph agent outputs.
              </div>
            )}
          </div>
        </div>

        {/* MITRE MITIGATOR AGENT OUTPUTS */}
        {simResult && simResult.mitre_attack_timeline && (
          <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl flex flex-col gap-4 shrink-0">
            <h3 className="font-semibold text-sm text-slate-300 flex items-center gap-2 border-b border-slate-800 pb-2">
              <Cpu size={16} className="text-blue-400" /> Agent 2: Markov Prediction Timeline & SOAR Playbooks
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {simResult.mitre_attack_timeline.map((step, index) => (
                <div key={index} className="bg-slate-950 border border-slate-800 p-4 rounded-lg flex flex-col gap-2 shadow-lg">
                  <div className="flex justify-between items-center border-b border-slate-900 pb-1.5">
                    <span className="text-xs font-bold font-mono text-blue-400">{step.node_id.replace(/_/g, ' ')}</span>
                    <span className="text-[10px] font-mono bg-slate-800 text-slate-300 px-1.5 py-0.5 rounded">{step.technique_id}</span>
                  </div>
                  <div className="text-xs text-slate-300"><span className="text-slate-500 font-medium">Tactic:</span> {step.tactic}</div>
                  <div className="text-xs text-slate-300"><span className="text-slate-500 font-medium">Predicted TTP:</span> {step.technique_name}</div>
                  <div className="text-xs text-slate-300"><span className="text-slate-500 font-medium">Next Probable Target:</span> <span className="text-red-400 font-mono text-[11px]">{step.next_predicted_target}</span></div>
                  <div className="mt-2 pt-2 border-t border-slate-900 text-[11px] text-emerald-400 bg-emerald-950/20 p-2 rounded border border-emerald-900/30">
                    <span className="font-bold block text-[10px] uppercase tracking-wider text-emerald-500 mb-0.5">Autonomous Countermeasure</span>
                    {step.containment_action}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* DYNAMIC TOPOLOGY & AUDIT LOG */}
        <div className="flex flex-col lg:flex-row gap-6 min-h-[500px]">

          <div className="flex-1 bg-slate-900 border border-slate-800 rounded-xl relative overflow-hidden border-b-4 border-b-blue-600 shadow-xl">
            <ReactFlow nodes={nodes} edges={edges} onNodesChange={onNodesChange} onEdgesChange={onEdgesChange} nodeTypes={initialNodeTypes} edgeTypes={initialEdgeTypes} fitView>
              <Background color="#334155" gap={16} />
              <Controls className="!bg-slate-800 !border-slate-700 !fill-slate-200" />
              <MiniMap className="!bg-slate-950 !border-slate-800" />
            </ReactFlow>
          </div>

          <div className="w-full lg:w-1/3 bg-[#0a0a0a] border border-slate-800 rounded-xl flex flex-col font-mono text-xs overflow-hidden border-b-4 border-b-emerald-600 shadow-xl">
            <div className="bg-slate-900 border-b border-slate-800 p-3 flex justify-between items-center shrink-0">
              <span className="font-semibold text-slate-300 flex items-center gap-2 uppercase tracking-wider text-[10px]">
                <Terminal size={14} className="text-emerald-500" /> Agent Network Audit Log
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                <span className="text-[10px] text-slate-500 uppercase tracking-widest">Live</span>
              </span>
            </div>

            <div className="flex-1 p-4 overflow-y-auto flex flex-col gap-3">
              {auditLogs.length === 0 ? (
                <div className="text-slate-600 italic h-full flex items-center justify-center">System idle. Awaiting LangGraph execution...</div>
              ) : (
                auditLogs.map((log) => (
                  <div key={log.id} className="flex gap-3 leading-relaxed">
                    <span className="text-slate-600 shrink-0 select-none">[{log.timestamp}]</span>
                    <LogIcon type={log.type} />
                    <span className={`
                      ${log.type === 'info' ? 'text-slate-300' : ''}
                      ${log.type === 'warning' ? 'text-yellow-400' : ''}
                      ${log.type === 'critical' ? 'text-red-400 font-semibold' : ''}
                      ${log.type === 'success' ? 'text-emerald-400' : ''}
                    `}>
                      {log.message}
                    </span>
                  </div>
                ))
              )}
              <div ref={logEndRef} />
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}