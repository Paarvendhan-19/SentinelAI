  import { useEffect, useState, useRef } from 'react';
  import type { FormEvent } from 'react';
  import ReactFlow, { Background, Controls, MiniMap, useNodesState, useEdgesState, MarkerType } from 'reactflow';
  import type { Node, Edge } from 'reactflow';
  import 'reactflow/dist/style.css';
  import {
    ShieldAlert, Network, RefreshCw, Radio, ShieldCheck, Terminal, ShieldX,
    ServerCrash, CheckCircle2, AlertTriangle, Info, Clock, Download
  } from 'lucide-react';
  import { jsPDF } from "jspdf";

  // --- TypeScript Interfaces ---
  interface TopologyNode {
    id: string;
    type: string;
    criticality: number;
    is_internet_facing: boolean;
    contains_pii: boolean;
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

  interface SimulationResult {
    flagged_asset_id?: string;
    gmis_score: number;
    risk_tier: string;
    patch_window_status?: string;
    lateral_attack_path?: string;
    compliance_reports?: {
      cert_in_report?: string;
      dpdp_board_notice?: string;
      consumer_advisory?: string;
      error?: string;
    };
  }

  // --- Helper Functions ---
  const getPositionForNode = (id: string) => {
    const layouts: Record<string, { x: number; y: number }> = {
      "Internet": { x: 50, y: 150 },
      "Public_Gateway": { x: 250, y: 150 },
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

    const [targetAsset, setTargetAsset] = useState<string>('Public_Gateway');
    const [exploitability, setExploitability] = useState<number>(85);

    const [simResult, setSimResult] = useState<SimulationResult | null>(null);
    const [runningSim, setRunningSim] = useState<boolean>(false);
    const [activeTab, setActiveTab] = useState<'cert_in' | 'dpbi' | 'consumer'>('cert_in');
    
    const [countdown, setCountdown] = useState<number | null>(null);

    const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
    const logEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
      logEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [auditLogs]);

    useEffect(() => {
      let timer: any;
      if (countdown !== null && countdown > 0) {
        timer = setInterval(() => setCountdown(prev => (prev !== null ? prev - 1 : null)), 1000);
      }
      return () => clearInterval(timer);
    }, [countdown]);

    const formatTime = (seconds: number) => {
      const h = Math.floor(seconds / 3600);
      const m = Math.floor((seconds % 3600) / 60);
      const s = seconds % 60;
      return `${h.toString().padStart(2, '0')}h ${m.toString().padStart(2, '0')}m ${s.toString().padStart(2, '0')}s`;
    };

    const addLog = (message: string, type: AuditLog['type']) => {
      const now = new Date();
      const timeString = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}.${now.getMilliseconds().toString().padStart(3, '0')}`;
      setAuditLogs(prev => [...prev, { id: crypto.randomUUID(), timestamp: timeString, message, type }]);
    };

    const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';

    const fetchTopology = async () => {
      try {
        addLog("Initializing NetworkX topology sync...", "info");
        const res = await fetch(`${API_BASE_URL}/api/v1/topology`);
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
                  <div className="font-bold text-xs tracking-wide text-slate-100 flex items-center justify-center gap-1">
                    {node.id.replace(/_/g, ' ')}
                    {node.contains_pii && <span className="text-pink-400" title="Contains PII">*</span>}
                  </div>
                  <div className="text-[10px] uppercase font-mono mt-1 text-blue-400">
                    {node.type}
                    {node.is_internet_facing && <span className="text-yellow-400 ml-1" title="Internet Facing">(Public)</span>}
                  </div>
                </div>
              )
            },
            style: {
              background: '#0f172a',
              color: '#f8fafc',
              border: isCritical ? '2px solid #ef4444' : '1px solid #334155',
              borderRadius: '10px',
              width: 180,
              transition: 'all 0.3s ease'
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
        setCountdown(null);
        setSimResult(null);
        addLog(`Synchronized ${data.nodes.length} nodes and ${data.edges.length} edges successfully.`, "success");
      } catch (err) {
        console.error(err);
        addLog("Failed to synchronize infrastructure topology.", "critical");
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
        setSimResult(null);
        setActiveTab('cert_in');
        setCountdown(null);
        
        // Immediately reset all nodes' glowing styles
        setNodes((nds) => nds.map((n) => {
          const resetStyle = { ...n.style };
          delete resetStyle.border;
          delete resetStyle.boxShadow;
          return { ...n, className: "", style: resetStyle };
        }));
        
        // Start SSE for live logs
        const eventSource = new EventSource(`${API_BASE_URL}/api/v1/stream-logs?asset=${targetAsset}`);
        eventSource.onmessage = (event) => {
          try {
            const log = JSON.parse(event.data);
            addLog(log.message, log.type);
          } catch (e) {
            console.error("Failed to parse log", e);
          }
        };
        
        // Trigger API Post to run LangGraph logic
        const res = await fetch(`${API_BASE_URL}/api/v1/analyze`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            entry_point: 'Internet',
            target_asset: targetAsset,
            exploitability: Number(exploitability)
          })
        });

        const data: SimulationResult = await res.json();
        setSimResult(data);
        
        if (data.patch_window_status?.includes("12-hour")) {
          setCountdown(12 * 3600); // 12 hours
        } else if (data.patch_window_status?.includes("72-hour")) {
          setCountdown(72 * 3600); // 72 hours
        }

        if (data.flagged_asset_id) {
          setNodes((nds) => nds.map((n) => {
            if (n.id === data.flagged_asset_id) {
              return {
                ...n,
                className: "animate-pulse",
                style: {
                  ...n.style,
                  border: '2px solid #ef4444',
                  boxShadow: '0 0 20px rgba(239, 68, 68, 0.8)'
                }
              };
            }
            return {
              ...n,
              className: "",
              style: {
                ...n.style,
                border: '1px solid #334155',
                boxShadow: 'none'
              }
            };
          }));
        }

        // Close EventSource when complete
        setTimeout(() => eventSource.close(), 6000); 

      } catch (err) {
        console.error(err);
        addLog("LangGraph Agent Execution failed.", "critical");
      } finally {
        setRunningSim(false);
      }
    };

    const downloadPDF = () => {
      if (!simResult || !simResult.compliance_reports) return;
      const doc = new jsPDF();
      
      doc.setFont("helvetica", "bold");
      doc.setFontSize(22);
      doc.setTextColor(220, 38, 38); // Red title
      doc.text("SentinelAI Regulatory Auto-Drafts", 20, 20);
      
      doc.setFont("helvetica", "normal");
      doc.setTextColor(0, 0, 0);
      doc.setFontSize(14);
      doc.text("CERT-In 6-Hour Preliminary Report:", 20, 35);
      doc.setFontSize(10);
      const certText = doc.splitTextToSize(simResult.compliance_reports.cert_in_report || "N/A", 170);
      doc.text(certText, 20, 45);
      
      doc.addPage();
      doc.setFont("helvetica", "bold");
      doc.setFontSize(14);
      doc.text("DPBI 72-Hour Notice (Data Protection Board):", 20, 20);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      const dpbiText = doc.splitTextToSize(simResult.compliance_reports.dpdp_board_notice || "N/A", 170);
      doc.text(dpbiText, 20, 30);
      
      doc.addPage();
      doc.setFont("helvetica", "bold");
      doc.setFontSize(14);
      doc.text("Consumer Advisory Notice:", 20, 20);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      const consumerText = doc.splitTextToSize(simResult.compliance_reports.consumer_advisory || "N/A", 170);
      doc.text(consumerText, 20, 30);
      
      doc.save("SentinelAI_Compliance_Artifacts.pdf");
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
              <Network size={20} className="text-blue-500" /> Risk Prioritization Engine
            </button>
          </nav>
        </aside>

        <main className="flex-1 p-8 flex flex-col gap-6 h-screen overflow-y-auto">
          <header className="flex justify-between items-end border-b border-slate-800 pb-5 shrink-0">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">National Security Cyber Resilience Engine</h1>
              <p className="text-slate-400 text-sm mt-1">Cost of Inaction & Compliance Simulator</p>
            </div>
            <button onClick={fetchTopology} className="flex items-center gap-2 border border-slate-700 bg-slate-800 hover:bg-slate-700 px-4 py-2 rounded-lg text-sm transition-colors">
              <RefreshCw size={16} /> Sync Infrastructure Topology
            </button>
          </header>

          {/* 3-AGENT EXECUTION CONTROLS */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 shrink-0">
            <form onSubmit={runSimulation} className="bg-slate-900 border border-slate-800 p-5 rounded-xl flex flex-col gap-4">
              <h3 className="font-semibold text-sm text-slate-300 flex items-center gap-2 border-b border-slate-800 pb-2">
                <Radio size={16} className="text-red-500 animate-pulse" /> Threat Intelligence Feeds
              </h3>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs text-slate-400 font-medium">Target National Asset</label>
                <select value={targetAsset} onChange={(e) => setTargetAsset(e.target.value)} className="w-full bg-slate-950 border border-slate-700 p-2.5 rounded-lg text-sm text-slate-200 outline-none focus:border-blue-500">
                  <option value="Public_Gateway">Public Gateway (Internet Facing)</option>
                  <option value="PostgreSQL_DB">PostgreSQL Central Core Database</option>
                  <option value="Citizen_Identity_Service">Citizen Identity Service Microservice</option>
                  <option value="CBSE_Exam_Portal">CBSE National Exam Records Portal</option>
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs text-slate-400 font-medium">Exploitability Score: {exploitability}</label>
                <input type="range" min="10" max="100" value={exploitability} onChange={(e) => setExploitability(Number(e.target.value))} className="w-full accent-blue-500 bg-slate-950 h-2 rounded-lg cursor-pointer" />
              </div>

              <button type="submit" disabled={runningSim} className="w-full bg-blue-600 hover:bg-blue-500 text-white font-medium p-2.5 rounded-lg text-sm transition-colors mt-2 disabled:opacity-50">
                {runningSim ? "Running Multi-Agent Workflows..." : "Execute Risk Assessment"}
              </button>
            </form>

            {/* RISK & MITIGATION OUTPUTS */}
            <div className="xl:col-span-2 bg-slate-900 border border-slate-800 p-5 rounded-xl flex flex-col justify-between">
              <h3 className="font-semibold text-sm text-slate-300 flex items-center gap-2 border-b border-slate-800 pb-2">
                <ShieldCheck size={18} className="text-emerald-500" /> Agent Evaluated Risk & Remediation Status
              </h3>
              {simResult ? (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 my-2">
                  <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 flex flex-col justify-center items-center">
                    <div className="text-xs text-slate-400 font-semibold tracking-wider uppercase">GMIS Impact Rating</div>
                    <div className={`text-3xl font-extrabold mt-2 ${simResult.gmis_score >= 85 ? 'text-red-500' : 'text-orange-500'}`}>{simResult.gmis_score}</div>
                    <div className="text-[10px] text-slate-500 mt-1 uppercase tracking-widest font-mono">{simResult.risk_tier}</div>
                  </div>
                  <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 md:col-span-2 flex flex-col gap-2 relative overflow-hidden">
                    <div className="text-xs font-semibold text-orange-400 flex items-center gap-1.5">
                      <Clock size={14} /> Active Mitigation Window
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed font-mono">{simResult.patch_window_status}</p>
                    
                    {countdown !== null && (
                      <div className="absolute right-4 top-4 font-mono font-bold text-red-500 animate-pulse text-xl">
                        {formatTime(countdown)}
                      </div>
                    )}

                    <div className="border-t border-slate-900 pt-2 mt-1">
                      <div className="text-[10px] font-mono text-emerald-400 font-bold mb-1">
                        Predicted Lateral Attack Path:
                      </div>
                      <span className="text-[10px] text-slate-400 bg-slate-900 border border-slate-800 px-2 py-1 block rounded">
                        {simResult.lateral_attack_path}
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

          {/* COMPLIANCE TABS */}
          {simResult && simResult.compliance_reports && (
            <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl flex flex-col gap-4 shrink-0">
              <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                <h3 className="font-semibold text-sm text-slate-300 flex items-center gap-2">
                  <ShieldCheck size={18} className="text-emerald-500" /> Compliance Auto-Drafts (Llama 3.1 JSON Mode)
                </h3>
                <button onClick={downloadPDF} className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs px-3 py-1.5 rounded transition-colors">
                  <Download size={14} /> Generate Compliance Artifacts
                </button>
              </div>
              
              <div className="flex gap-4 border-b border-slate-800">
                <button 
                  onClick={() => setActiveTab('cert_in')} 
                  className={`py-2 px-4 text-sm font-medium border-b-2 transition-colors ${activeTab === 'cert_in' ? 'border-blue-500 text-blue-400' : 'border-transparent text-slate-400 hover:text-slate-200'}`}
                >
                  CERT-In 6-Hour Report
                </button>
                <button 
                  onClick={() => setActiveTab('dpbi')} 
                  className={`py-2 px-4 text-sm font-medium border-b-2 transition-colors ${activeTab === 'dpbi' ? 'border-blue-500 text-blue-400' : 'border-transparent text-slate-400 hover:text-slate-200'}`}
                >
                  DPBI 72-Hour Notice
                </button>
                <button 
                  onClick={() => setActiveTab('consumer')} 
                  className={`py-2 px-4 text-sm font-medium border-b-2 transition-colors ${activeTab === 'consumer' ? 'border-blue-500 text-blue-400' : 'border-transparent text-slate-400 hover:text-slate-200'}`}
                >
                  Consumer Advisory
                </button>
              </div>

              <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 h-64 overflow-y-auto relative">
                {activeTab === 'cert_in' && (
                  <pre className="text-xs text-slate-300 font-mono whitespace-pre-wrap">{simResult.compliance_reports.cert_in_report}</pre>
                )}
                {activeTab === 'dpbi' && (
                  <pre className="text-xs text-slate-300 font-mono whitespace-pre-wrap">{simResult.compliance_reports.dpdp_board_notice}</pre>
                )}
                {activeTab === 'consumer' && (
                  <pre className="text-xs text-slate-300 font-mono whitespace-pre-wrap">{simResult.compliance_reports.consumer_advisory}</pre>
                )}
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