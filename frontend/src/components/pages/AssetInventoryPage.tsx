import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Database, Server, Globe, Network, Shield, Search,
  Filter, ChevronDown, ChevronUp, X, Activity, Cpu,
  HardDrive, Eye, AlertTriangle, CheckCircle2, Clock
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

// Mock asset data
const allAssets = [
  { id: 'AST-001', name: 'Outer Gateway Firewall', type: 'Firewall', criticality: 50, status: 'Secure', lastScanned: '2026-07-14 08:30', ip: '10.0.1.1', os: 'Fortinet FortiOS 7.4', vulnerabilities: 2, connections: ['Internet', 'CBSE_Exam_Portal', 'Core_Subnet_Router'] },
  { id: 'AST-002', name: 'CBSE National Exam Portal', type: 'Web App', criticality: 90, status: 'At Risk', lastScanned: '2026-07-14 08:15', ip: '10.0.2.10', os: 'Ubuntu 24.04 / Nginx', vulnerabilities: 5, connections: ['Outer_Gateway', 'PostgreSQL_DB'] },
  { id: 'AST-003', name: 'Core Subnet Router', type: 'Router', criticality: 80, status: 'Secure', lastScanned: '2026-07-14 08:45', ip: '10.0.3.1', os: 'Cisco IOS XE 17.12', vulnerabilities: 1, connections: ['Outer_Gateway', 'Citizen_Identity_Service', 'PostgreSQL_DB'] },
  { id: 'AST-004', name: 'Citizen Identity Service', type: 'Microservice', criticality: 95, status: 'At Risk', lastScanned: '2026-07-14 07:50', ip: '10.0.4.20', os: 'Alpine Linux / Docker', vulnerabilities: 8, connections: ['Core_Subnet_Router', 'PostgreSQL_DB'] },
  { id: 'AST-005', name: 'PostgreSQL Central DB', type: 'Database', criticality: 100, status: 'Secure', lastScanned: '2026-07-14 09:00', ip: '10.0.5.50', os: 'PostgreSQL 16.3 / RHEL 9', vulnerabilities: 3, connections: ['Core_Subnet_Router', 'Citizen_Identity_Service', 'CBSE_Exam_Portal'] },
  { id: 'AST-006', name: 'DNS Resolver Cluster', type: 'Server', criticality: 65, status: 'Secure', lastScanned: '2026-07-14 08:00', ip: '10.0.1.53', os: 'BIND 9.18 / Ubuntu', vulnerabilities: 0, connections: ['Outer_Gateway'] },
  { id: 'AST-007', name: 'API Gateway (Kong)', type: 'Gateway', criticality: 85, status: 'Secure', lastScanned: '2026-07-14 08:20', ip: '10.0.2.1', os: 'Kong 3.7 / Alpine', vulnerabilities: 1, connections: ['Outer_Gateway', 'Citizen_Identity_Service'] },
  { id: 'AST-008', name: 'Redis Cache Cluster', type: 'Database', criticality: 70, status: 'Secure', lastScanned: '2026-07-14 08:10', ip: '10.0.4.30', os: 'Redis 7.4 / Debian', vulnerabilities: 0, connections: ['Citizen_Identity_Service', 'CBSE_Exam_Portal'] },
  { id: 'AST-009', name: 'Log Aggregator (ELK)', type: 'Server', criticality: 60, status: 'Secure', lastScanned: '2026-07-14 07:45', ip: '10.0.6.10', os: 'Elasticsearch 8.14 / Ubuntu', vulnerabilities: 2, connections: ['All Nodes'] },
  { id: 'AST-010', name: 'Backup Storage (S3)', type: 'Server', criticality: 75, status: 'Secure', lastScanned: '2026-07-14 06:00', ip: '10.0.7.1', os: 'MinIO / Kubernetes', vulnerabilities: 1, connections: ['PostgreSQL_DB', 'CBSE_Exam_Portal'] },
  { id: 'AST-011', name: 'Internal Mail Server', type: 'Server', criticality: 55, status: 'At Risk', lastScanned: '2026-07-13 23:00', ip: '10.0.8.25', os: 'Postfix / CentOS 9', vulnerabilities: 6, connections: ['Core_Subnet_Router'] },
  { id: 'AST-012', name: 'VPN Gateway', type: 'Gateway', criticality: 88, status: 'Secure', lastScanned: '2026-07-14 09:10', ip: '10.0.1.100', os: 'WireGuard / Ubuntu', vulnerabilities: 0, connections: ['Internet', 'Core_Subnet_Router'] },
];

const typeIcons: Record<string, React.ReactNode> = {
  'Firewall': <Shield size={14} />,
  'Web App': <Globe size={14} />,
  'Router': <Network size={14} />,
  'Microservice': <Cpu size={14} />,
  'Database': <Database size={14} />,
  'Server': <Server size={14} />,
  'Gateway': <HardDrive size={14} />,
};

const riskDistData = [
  { range: 'Low (0-40)', count: 0, color: '#00ff9d' },
  { range: 'Medium (41-60)', count: 0, color: '#00d4ff' },
  { range: 'High (61-80)', count: 0, color: '#ff9933' },
  { range: 'Critical (81-100)', count: 0, color: '#ff3366' },
];

// Compute risk distribution
allAssets.forEach(a => {
  if (a.criticality <= 40) riskDistData[0].count++;
  else if (a.criticality <= 60) riskDistData[1].count++;
  else if (a.criticality <= 80) riskDistData[2].count++;
  else riskDistData[3].count++;
});

export const AssetInventoryPage = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<string>('All');
  const [filterStatus, setFilterStatus] = useState<string>('All');
  const [sortField, setSortField] = useState<'criticality' | 'name'>('criticality');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [expandedAsset, setExpandedAsset] = useState<string | null>(null);

  const uniqueTypes = ['All', ...new Set(allAssets.map(a => a.type))];
  const uniqueStatuses = ['All', 'Secure', 'At Risk', 'Compromised'];

  const filteredAssets = useMemo(() => {
    let result = [...allAssets];
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(a =>
        a.name.toLowerCase().includes(q) ||
        a.id.toLowerCase().includes(q) ||
        a.ip.includes(q) ||
        a.type.toLowerCase().includes(q)
      );
    }
    if (filterType !== 'All') result = result.filter(a => a.type === filterType);
    if (filterStatus !== 'All') result = result.filter(a => a.status === filterStatus);
    result.sort((a, b) => {
      const valA = sortField === 'criticality' ? a.criticality : a.name.toLowerCase();
      const valB = sortField === 'criticality' ? b.criticality : b.name.toLowerCase();
      if (valA < valB) return sortDir === 'asc' ? -1 : 1;
      if (valA > valB) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });
    return result;
  }, [searchQuery, filterType, filterStatus, sortField, sortDir]);

  const totalAssets = allAssets.length;
  const criticalAssets = allAssets.filter(a => a.criticality >= 85).length;
  const atRiskAssets = allAssets.filter(a => a.status === 'At Risk').length;
  const totalVulns = allAssets.reduce((sum, a) => sum + a.vulnerabilities, 0);

  const container = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.08 } }
  };
  const item = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } };

  const toggleSort = (field: 'criticality' | 'name') => {
    if (sortField === field) {
      setSortDir(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDir('desc');
    }
  };

  const getStatusIndicator = (status: string) => {
    switch (status) {
      case 'Secure': return <CheckCircle2 size={12} className="text-cyber-emerald" />;
      case 'At Risk': return <AlertTriangle size={12} className="text-cyber-orange" />;
      case 'Compromised': return <X size={12} className="text-cyber-red" />;
      default: return null;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Secure': return 'text-cyber-emerald bg-cyber-emerald/10 border-cyber-emerald/30';
      case 'At Risk': return 'text-cyber-orange bg-cyber-orange/10 border-cyber-orange/30';
      case 'Compromised': return 'text-cyber-red bg-cyber-red/10 border-cyber-red/30';
      default: return '';
    }
  };

  const getCritColor = (crit: number) => {
    if (crit >= 85) return 'text-cyber-red';
    if (crit >= 60) return 'text-cyber-orange';
    return 'text-cyber-blue';
  };

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="flex flex-col gap-6">
      {/* KPI Row */}
      <motion.div variants={item} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-panel p-5 rounded-2xl relative overflow-hidden group">
          <div className="absolute -right-4 -top-4 w-24 h-24 bg-cyber-blue/10 rounded-full blur-2xl group-hover:bg-cyber-blue/20 transition-all" />
          <div className="flex justify-between items-start mb-3">
            <div>
              <div className="text-[10px] text-slate-500 font-mono uppercase tracking-widest mb-1">Total Assets</div>
              <div className="text-3xl font-bold text-slate-100">{totalAssets}</div>
            </div>
            <div className="p-2 bg-cyber-blue/20 rounded-lg border border-cyber-blue/30 text-cyber-blue"><Server size={18} /></div>
          </div>
          <div className="text-xs text-slate-500">Across all network segments</div>
        </div>
        <div className="glass-panel p-5 rounded-2xl relative overflow-hidden group">
          <div className="absolute -right-4 -top-4 w-24 h-24 bg-cyber-red/10 rounded-full blur-2xl group-hover:bg-cyber-red/20 transition-all" />
          <div className="flex justify-between items-start mb-3">
            <div>
              <div className="text-[10px] text-slate-500 font-mono uppercase tracking-widest mb-1">Critical Assets</div>
              <div className="text-3xl font-bold text-cyber-red">{criticalAssets}</div>
            </div>
            <div className="p-2 bg-cyber-red/20 rounded-lg border border-cyber-red/30 text-cyber-red"><AlertTriangle size={18} /></div>
          </div>
          <div className="text-xs text-slate-500">Criticality score ≥ 85</div>
        </div>
        <div className="glass-panel p-5 rounded-2xl relative overflow-hidden group">
          <div className="absolute -right-4 -top-4 w-24 h-24 bg-cyber-orange/10 rounded-full blur-2xl group-hover:bg-cyber-orange/20 transition-all" />
          <div className="flex justify-between items-start mb-3">
            <div>
              <div className="text-[10px] text-slate-500 font-mono uppercase tracking-widest mb-1">At Risk</div>
              <div className="text-3xl font-bold text-cyber-orange">{atRiskAssets}</div>
            </div>
            <div className="p-2 bg-cyber-orange/20 rounded-lg border border-cyber-orange/30 text-cyber-orange"><Eye size={18} /></div>
          </div>
          <div className="text-xs text-slate-500">Require immediate attention</div>
        </div>
        <div className="glass-panel p-5 rounded-2xl relative overflow-hidden group">
          <div className="absolute -right-4 -top-4 w-24 h-24 bg-cyber-purple/10 rounded-full blur-2xl group-hover:bg-cyber-purple/20 transition-all" />
          <div className="flex justify-between items-start mb-3">
            <div>
              <div className="text-[10px] text-slate-500 font-mono uppercase tracking-widest mb-1">Open Vulnerabilities</div>
              <div className="text-3xl font-bold text-cyber-purple">{totalVulns}</div>
            </div>
            <div className="p-2 bg-cyber-purple/20 rounded-lg border border-cyber-purple/30 text-cyber-purple"><Activity size={18} /></div>
          </div>
          <div className="text-xs text-slate-500">Across all monitored assets</div>
        </div>
      </motion.div>

      {/* Risk Distribution Chart */}
      <motion.div variants={item} className="glass-panel p-6 rounded-2xl relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-cyber-emerald via-cyber-orange to-cyber-red" />
        <h3 className="font-semibold text-sm text-slate-200 flex items-center gap-2 border-b border-slate-800/50 pb-3 mb-4">
          <Activity size={16} className="text-cyber-orange" />
          <span className="uppercase tracking-widest">Risk Distribution by Criticality</span>
        </h3>
        <div className="h-[180px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={riskDistData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
              <XAxis dataKey="range" stroke="#475569" fontSize={10} tickLine={false} axisLine={false} />
              <YAxis stroke="#475569" fontSize={10} tickLine={false} axisLine={false} allowDecimals={false} />
              <Tooltip
                contentStyle={{ backgroundColor: '#0a1122', border: '1px solid #1e293b', borderRadius: '8px', color: '#f8fafc', fontSize: '12px', fontFamily: 'monospace' }}
              />
              <Bar dataKey="count" radius={[6, 6, 0, 0]} name="Assets">
                {riskDistData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} fillOpacity={0.7} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </motion.div>

      {/* Search & Filter Bar + Asset Table */}
      <motion.div variants={item} className="glass-panel p-6 rounded-2xl relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-cyber-blue via-cyber-purple to-cyber-blue" />
        <h3 className="font-semibold text-sm text-slate-200 flex items-center gap-2 border-b border-slate-800/50 pb-3 mb-4">
          <Database size={16} className="text-cyber-blue" />
          <span className="uppercase tracking-widest">Asset Registry</span>
          <span className="ml-auto text-[10px] text-slate-500 font-mono">{filteredAssets.length} / {totalAssets} assets</span>
        </h3>

        {/* Filters */}
        <div className="flex flex-wrap gap-3 mb-4">
          <div className="relative flex-1 min-w-[200px]">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search assets by name, ID, IP, or type..."
              className="w-full bg-slate-900/80 border border-slate-700/50 p-2.5 pl-9 rounded-xl text-xs text-slate-200 outline-none focus:border-cyber-blue transition-all placeholder:text-slate-600 font-mono"
            />
          </div>
          <div className="relative">
            <Filter size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="bg-slate-900/80 border border-slate-700/50 p-2.5 pl-9 pr-8 rounded-xl text-xs text-slate-200 outline-none focus:border-cyber-blue transition-all appearance-none font-mono"
            >
              {uniqueTypes.map(t => <option key={t} value={t}>{t === 'All' ? 'All Types' : t}</option>)}
            </select>
          </div>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="bg-slate-900/80 border border-slate-700/50 p-2.5 px-4 rounded-xl text-xs text-slate-200 outline-none focus:border-cyber-blue transition-all appearance-none font-mono"
          >
            {uniqueStatuses.map(s => <option key={s} value={s}>{s === 'All' ? 'All Statuses' : s}</option>)}
          </select>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-[10px] text-slate-500 font-mono uppercase tracking-widest">
                <th className="text-left pb-3 pr-3">ID</th>
                <th className="text-left pb-3 pr-3">Asset Name</th>
                <th className="text-left pb-3 pr-3">Type</th>
                <th className="text-left pb-3 pr-3 cursor-pointer select-none" onClick={() => toggleSort('criticality')}>
                  <span className="flex items-center gap-1">
                    Criticality
                    {sortField === 'criticality' && (sortDir === 'desc' ? <ChevronDown size={12} /> : <ChevronUp size={12} />)}
                  </span>
                </th>
                <th className="text-left pb-3 pr-3">Status</th>
                <th className="text-left pb-3 pr-3">Vulns</th>
                <th className="text-left pb-3 pr-3">IP Address</th>
                <th className="text-left pb-3 pr-3">Last Scanned</th>
                <th className="text-right pb-3"></th>
              </tr>
            </thead>
            <tbody>
              {filteredAssets.map((asset) => (
                <>
                  <tr
                    key={asset.id}
                    className={`border-t border-slate-800/50 hover:bg-slate-800/20 transition-colors cursor-pointer ${expandedAsset === asset.id ? 'bg-slate-800/20' : ''}`}
                    onClick={() => setExpandedAsset(expandedAsset === asset.id ? null : asset.id)}
                  >
                    <td className="py-3 pr-3 font-mono text-cyber-blue text-xs">{asset.id}</td>
                    <td className="py-3 pr-3 text-xs text-slate-200 font-medium">{asset.name}</td>
                    <td className="py-3 pr-3">
                      <span className="flex items-center gap-1.5 text-xs text-slate-400">
                        {typeIcons[asset.type] || <Server size={14} />}
                        {asset.type}
                      </span>
                    </td>
                    <td className="py-3 pr-3">
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${asset.criticality >= 85 ? 'bg-cyber-red' : asset.criticality >= 60 ? 'bg-cyber-orange' : 'bg-cyber-blue'}`}
                            style={{ width: `${asset.criticality}%` }}
                          />
                        </div>
                        <span className={`font-mono font-bold text-xs ${getCritColor(asset.criticality)}`}>{asset.criticality}</span>
                      </div>
                    </td>
                    <td className="py-3 pr-3">
                      <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border flex items-center gap-1 w-fit ${getStatusBadge(asset.status)}`}>
                        {getStatusIndicator(asset.status)}
                        {asset.status}
                      </span>
                    </td>
                    <td className="py-3 pr-3">
                      <span className={`font-mono text-xs ${asset.vulnerabilities > 0 ? 'text-cyber-orange' : 'text-cyber-emerald'}`}>
                        {asset.vulnerabilities}
                      </span>
                    </td>
                    <td className="py-3 pr-3 font-mono text-xs text-slate-400">{asset.ip}</td>
                    <td className="py-3 pr-3 text-xs text-slate-500 flex items-center gap-1">
                      <Clock size={10} /> {asset.lastScanned}
                    </td>
                    <td className="py-3 text-right">
                      {expandedAsset === asset.id ? <ChevronUp size={14} className="text-slate-500" /> : <ChevronDown size={14} className="text-slate-500" />}
                    </td>
                  </tr>
                  <AnimatePresence>
                    {expandedAsset === asset.id && (
                      <tr key={`${asset.id}-detail`}>
                        <td colSpan={9}>
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.3 }}
                            className="overflow-hidden"
                          >
                            <div className="p-4 bg-slate-900/40 rounded-lg border border-slate-800/30 m-1 mb-2 grid grid-cols-1 md:grid-cols-3 gap-4">
                              <div>
                                <div className="text-[10px] text-slate-500 font-mono uppercase tracking-widest mb-2">Platform / OS</div>
                                <div className="text-sm text-slate-300 font-mono">{asset.os}</div>
                              </div>
                              <div>
                                <div className="text-[10px] text-slate-500 font-mono uppercase tracking-widest mb-2">Connected Nodes</div>
                                <div className="flex flex-wrap gap-1.5">
                                  {asset.connections.map((c, i) => (
                                    <span key={i} className="text-[10px] font-mono bg-slate-800 text-slate-300 px-2 py-0.5 rounded border border-slate-700">
                                      {c.replace(/_/g, ' ')}
                                    </span>
                                  ))}
                                </div>
                              </div>
                              <div>
                                <div className="text-[10px] text-slate-500 font-mono uppercase tracking-widest mb-2">Vulnerability Summary</div>
                                <div className="text-sm text-slate-300">
                                  {asset.vulnerabilities === 0 ? (
                                    <span className="text-cyber-emerald font-mono">✓ No known vulnerabilities</span>
                                  ) : (
                                    <span className="text-cyber-orange font-mono">{asset.vulnerabilities} open vulnerabilities — remediation recommended</span>
                                  )}
                                </div>
                              </div>
                            </div>
                          </motion.div>
                        </td>
                      </tr>
                    )}
                  </AnimatePresence>
                </>
              ))}
            </tbody>
          </table>
        </div>
        {filteredAssets.length === 0 && (
          <div className="text-center py-8 text-slate-500 font-mono text-sm">
            No assets match your search criteria
          </div>
        )}
      </motion.div>
    </motion.div>
  );
};
