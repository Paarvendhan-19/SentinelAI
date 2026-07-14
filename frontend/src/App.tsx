import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import ReactFlow, { Background, Controls, MiniMap, useNodesState, useEdgesState, MarkerType } from 'reactflow';
import type { Node, Edge } from 'reactflow';
import 'reactflow/dist/style.css';

// Components
import { Sidebar } from './components/layout/Sidebar';
import { Header } from './components/layout/Header';
import { KPIWidgets } from './components/dashboard/KPIWidgets';
import { SimulationControls } from './components/dashboard/SimulationControls';
import { CompliancePanel } from './components/dashboard/CompliancePanel';
import { ThreatTimeline } from './components/dashboard/ThreatTimeline';
import { ThreatChart } from './components/dashboard/ThreatChart';
import { CustomNode } from './components/topology/CustomNode';
import { AuditLog } from './components/topology/AuditLog';

// Types
import type { TopologyNode, TopologyEdge, AuditLog as AuditLogType, SimulationResult } from './types';

// Constants
const nodeTypes = { custom: CustomNode };

const getPositionForNode = (id: string) => {
  const layouts: Record<string, { x: number; y: number }> = {
    "Internet": { x: 50, y: 150 },
    "Outer_Gateway": { x: 300, y: 150 },
    "CBSE_Exam_Portal": { x: 550, y: 50 },
    "Core_Subnet_Router": { x: 550, y: 250 },
    "Citizen_Identity_Service": { x: 800, y: 350 },
    "PostgreSQL_DB": { x: 850, y: 100 },
  };
  return layouts[id] || { x: Math.random() * 400 + 100, y: Math.random() * 300 + 100 };
};

export default function App() {
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [loading, setLoading] = useState<boolean>(false);

  const [entryPoint] = useState<string>('Internet');
  const [targetAsset, setTargetAsset] = useState<string>('PostgreSQL_DB');
  const [exploitability, setExploitability] = useState<number>(85);

  const [simResult, setSimResult] = useState<SimulationResult | null>(null);
  const [runningSim, setRunningSim] = useState<boolean>(false);

  const [auditLogs, setAuditLogs] = useState<AuditLogType[]>([]);

  const addLog = (message: string, type: AuditLogType['type']) => {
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

      const formattedNodes: Node[] = data.nodes.map((node: TopologyNode) => ({
        id: node.id,
        type: 'custom',
        position: getPositionForNode(node.id),
        data: {
          type: node.type,
          criticality: node.criticality,
          isCompromised: false
        }
      }));

      const formattedEdges: Edge[] = data.edges.map((edge: TopologyEdge, index: number) => ({
        id: `e-${index}`,
        source: edge.source,
        target: edge.target,
        animated: true,
        style: { stroke: '#1e293b', strokeWidth: 2 },
        markerEnd: { type: MarkerType.ArrowClosed, color: '#1e293b' }
      }));

      setNodes(formattedNodes);
      setEdges(formattedEdges);
      setSimResult(null); // Reset sim result on topology refresh
      addLog(`Synchronized ${data.nodes.length} nodes and ${data.edges.length} edges successfully.`, "success");
    } catch (err) {
      console.error(err);
      addLog("Failed to synchronize infrastructure topology.", "critical");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchTopology();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const runSimulation = async (e: FormEvent) => {
    e.preventDefault();
    try {
      setRunningSim(true);
      setAuditLogs([]); // Clear logs for new sim run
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

      // Update node/edge styling based on attack path
      if (data.attack_path) {
        setNodes((nds) => nds.map((n) => {
          const isCompromised = data.attack_path.includes(n.id);
          return {
            ...n,
            data: { ...n.data, isCompromised }
          };
        }));
        setEdges((eds) => eds.map((e) => {
          const sourceIdx = data.attack_path.indexOf(e.source);
          const targetIdx = data.attack_path.indexOf(e.target);
          const isPathActive = sourceIdx !== -1 && targetIdx !== -1 && targetIdx === sourceIdx + 1;
          return {
            ...e,
            animated: isPathActive,
            style: { 
              stroke: isPathActive ? '#ff3366' : '#1e293b', 
              strokeWidth: isPathActive ? 3 : 2,
              filter: isPathActive ? 'drop-shadow(0 0 5px rgba(255, 51, 102, 0.8))' : 'none'
            },
            markerEnd: { type: MarkerType.ArrowClosed, color: isPathActive ? '#ff3366' : '#1e293b' }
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

  return (
    <div className="h-screen w-full flex cyber-grid relative overflow-hidden">
      <Sidebar />

      <main className="flex-1 flex flex-col h-full relative z-10 overflow-y-auto custom-scrollbar">
        <Header onSync={fetchTopology} loading={loading} />

        <div className="px-8 pb-8 flex flex-col gap-6">
          <KPIWidgets simResult={simResult} nodesCount={nodes.length} />

          <div className="grid grid-cols-1 xl:grid-cols-4 gap-6 shrink-0">
            <div className="xl:col-span-1 flex flex-col gap-6">
              <SimulationControls 
                targetAsset={targetAsset}
                setTargetAsset={setTargetAsset}
                exploitability={exploitability}
                setExploitability={setExploitability}
                runningSim={runningSim}
                runSimulation={runSimulation}
              />
              <ThreatChart simResult={simResult} />
            </div>
            
            <div className="xl:col-span-3 flex flex-col gap-6">
              <CompliancePanel simResult={simResult} />
              <ThreatTimeline simResult={simResult} />
            </div>
          </div>

          <div className="flex flex-col lg:flex-row gap-6 h-[600px] shrink-0">
            <div className="flex-1 glass-panel rounded-xl relative overflow-hidden border-b-4 border-b-cyber-blue shadow-[0_10px_30px_rgba(0,0,0,0.5)]">
              {/* Optional glowing effect behind the map */}
              <div className="absolute inset-0 bg-radial-gradient from-cyber-blue/5 to-transparent pointer-events-none" />
              <ReactFlow 
                nodes={nodes} 
                edges={edges} 
                onNodesChange={onNodesChange} 
                onEdgesChange={onEdgesChange} 
                nodeTypes={nodeTypes} 
                fitView
                className="bg-cyber-darker"
              >
                <Background color="#1e293b" gap={20} size={1} />
                <Controls className="!bg-slate-900 !border-slate-800 !fill-slate-300" />
                <MiniMap className="!bg-slate-950 !border-slate-800" maskColor="rgba(2, 6, 13, 0.7)" nodeColor="#00d4ff" />
              </ReactFlow>
            </div>

            <AuditLog logs={auditLogs} />
          </div>
        </div>
      </main>
    </div>
  );
}