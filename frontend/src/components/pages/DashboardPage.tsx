import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Shield, Activity, AlertTriangle, TrendingUp, Zap, Eye,
  ArrowUpRight, ArrowDownRight, Clock, Target, FileText, Play,
  ChevronRight, Cpu, Globe, Radio
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell
} from 'recharts';

interface DashboardPageProps {
  username: string;
  onNavigate: (page: string) => void;
}

// Mock data
const threatTrendData = [
  { day: 'Mon', score: 32, incidents: 2 },
  { day: 'Tue', score: 45, incidents: 5 },
  { day: 'Wed', score: 28, incidents: 1 },
  { day: 'Thu', score: 67, incidents: 8 },
  { day: 'Fri', score: 54, incidents: 4 },
  { day: 'Sat', score: 38, incidents: 3 },
  { day: 'Sun', score: 22, incidents: 1 },
];

const recentSimulations = [
  { id: 'SIM-0047', target: 'PostgreSQL_DB', score: 92, tier: 'CRITICAL', status: 'COMPLETED', time: '2 min ago' },
  { id: 'SIM-0046', target: 'Citizen_Identity_Service', score: 71, tier: 'HIGH', status: 'COMPLETED', time: '15 min ago' },
  { id: 'SIM-0045', target: 'CBSE_Exam_Portal', score: 45, tier: 'MODERATE', status: 'COMPLETED', time: '1 hr ago' },
  { id: 'SIM-0044', target: 'PostgreSQL_DB', score: 88, tier: 'CRITICAL', status: 'COMPLETED', time: '3 hrs ago' },
  { id: 'SIM-0043', target: 'Core_Subnet_Router', score: 33, tier: 'MODERATE', status: 'COMPLETED', time: '5 hrs ago' },
];

const posturePieData = [
  { name: 'Secure', value: 68 },
  { name: 'At Risk', value: 22 },
  { name: 'Critical', value: 10 },
];
const POSTURE_COLORS = ['#00ff9d', '#ff9933', '#ff3366'];

const liveFeed = [
  { type: 'info' as const, msg: '[SCAN] Port sweep detected on Outer_Gateway — Source: 203.45.xx.xx' },
  { type: 'warning' as const, msg: '[ALERT] Unusual outbound traffic from Citizen_Identity_Service (2.3GB/hr)' },
  { type: 'success' as const, msg: '[SOAR] Automated firewall rule deployed — Blocked IP range 185.xx.xx.0/24' },
  { type: 'critical' as const, msg: '[BREACH] SQL injection attempt on CBSE_Exam_Portal — Blocked by WAF' },
  { type: 'info' as const, msg: '[PATCH] CVE-2026-31245 hotfix applied to Core_Subnet_Router' },
  { type: 'success' as const, msg: '[AUDIT] Daily compliance check passed — DPDP Act 2023 controls verified' },
];

export const DashboardPage: React.FC<DashboardPageProps> = ({ username, onNavigate }) => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [feedIndex, setFeedIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const feedTimer = setInterval(() => {
      setFeedIndex(prev => (prev + 1) % liveFeed.length);
    }, 3000);
    return () => clearInterval(feedTimer);
  }, []);

  const container = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.08 } }
  };
  const item = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } };

  const getTierColor = (tier: string) => {
    switch (tier) {
      case 'CRITICAL': return 'text-cyber-red bg-cyber-red/10 border-cyber-red/30';
      case 'HIGH': return 'text-cyber-orange bg-cyber-orange/10 border-cyber-orange/30';
      default: return 'text-cyber-blue bg-cyber-blue/10 border-cyber-blue/30';
    }
  };

  const feedItem = liveFeed[feedIndex];
  const feedColor = feedItem.type === 'critical' ? 'text-cyber-red' : feedItem.type === 'warning' ? 'text-cyber-orange' : feedItem.type === 'success' ? 'text-cyber-emerald' : 'text-cyber-blue';

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="flex flex-col gap-6">
      {/* Welcome Banner */}
      <motion.div variants={item} className="glass-panel rounded-2xl p-6 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-cyber-blue via-cyber-emerald to-cyber-purple" />
        <div className="absolute -right-20 -top-20 w-64 h-64 bg-cyber-blue/5 rounded-full blur-3xl" />
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold text-slate-100">
              Welcome back, <span className="text-cyber-blue neon-text-blue">{username}</span>
            </h2>
            <p className="text-sm text-slate-400 mt-1 flex items-center gap-2">
              <Clock size={14} />
              {currentTime.toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
              <span className="text-slate-600">•</span>
              <span className="font-mono text-cyber-emerald">{currentTime.toLocaleTimeString('en-IN')}</span>
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 bg-cyber-emerald/10 border border-cyber-emerald/30 px-4 py-2 rounded-xl">
              <div className="w-2 h-2 rounded-full bg-cyber-emerald animate-pulse" />
              <span className="text-xs font-mono text-cyber-emerald uppercase tracking-widest">Systems Operational</span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Live Threat Feed Ticker */}
      <motion.div variants={item} className="glass-panel-accent rounded-xl px-5 py-3 flex items-center gap-4 overflow-hidden">
        <div className="flex items-center gap-2 shrink-0">
          <Radio size={14} className="text-cyber-red animate-pulse" />
          <span className="text-[10px] font-mono uppercase tracking-widest text-slate-400">Live Feed</span>
        </div>
        <div className="w-px h-4 bg-slate-700 shrink-0" />
        <motion.div
          key={feedIndex}
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -30 }}
          className={`text-xs font-mono ${feedColor} truncate`}
        >
          {feedItem.msg}
        </motion.div>
      </motion.div>

      {/* KPI Row */}
      <motion.div variants={item} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Assets */}
        <div className="glass-panel p-5 rounded-2xl relative overflow-hidden group">
          <div className="absolute -right-4 -top-4 w-24 h-24 bg-cyber-blue/10 rounded-full blur-2xl group-hover:bg-cyber-blue/20 transition-all" />
          <div className="flex justify-between items-start mb-3">
            <div>
              <div className="text-[10px] text-slate-500 font-mono uppercase tracking-widest mb-1">Total Assets</div>
              <div className="text-3xl font-bold text-slate-100">24</div>
            </div>
            <div className="p-2 bg-cyber-blue/20 rounded-lg border border-cyber-blue/30 text-cyber-blue">
              <Globe size={18} />
            </div>
          </div>
          <div className="text-xs text-slate-500 flex items-center gap-1.5">
            <ArrowUpRight size={12} className="text-cyber-emerald" />
            <span className="text-cyber-emerald">+3</span> this week
          </div>
        </div>

        {/* Active Threats */}
        <div className="glass-panel p-5 rounded-2xl relative overflow-hidden group">
          <div className="absolute -right-4 -top-4 w-24 h-24 bg-cyber-red/10 rounded-full blur-2xl group-hover:bg-cyber-red/20 transition-all" />
          <div className="flex justify-between items-start mb-3">
            <div>
              <div className="text-[10px] text-slate-500 font-mono uppercase tracking-widest mb-1">Active Threats</div>
              <div className="text-3xl font-bold text-cyber-red animate-pulse">7</div>
            </div>
            <div className="p-2 bg-cyber-red/20 rounded-lg border border-cyber-red/30 text-cyber-red">
              <AlertTriangle size={18} />
            </div>
          </div>
          <div className="text-xs text-slate-500 flex items-center gap-1.5">
            <ArrowDownRight size={12} className="text-cyber-emerald" />
            <span className="text-cyber-emerald">-2</span> from yesterday
          </div>
        </div>

        {/* Avg GMIS */}
        <div className="glass-panel p-5 rounded-2xl relative overflow-hidden group">
          <div className="absolute -right-4 -top-4 w-24 h-24 bg-cyber-orange/10 rounded-full blur-2xl group-hover:bg-cyber-orange/20 transition-all" />
          <div className="flex justify-between items-start mb-3">
            <div>
              <div className="text-[10px] text-slate-500 font-mono uppercase tracking-widest mb-1">Avg GMIS Score</div>
              <div className="text-3xl font-bold text-cyber-orange">56</div>
            </div>
            <div className="p-2 bg-cyber-orange/20 rounded-lg border border-cyber-orange/30 text-cyber-orange">
              <TrendingUp size={18} />
            </div>
          </div>
          <div className="text-xs text-slate-500 flex items-center gap-1.5">
            <span className="uppercase tracking-widest font-mono text-[10px] bg-slate-800 px-2 py-0.5 rounded">HIGH</span>
          </div>
        </div>

        {/* Compliance Score */}
        <div className="glass-panel p-5 rounded-2xl relative overflow-hidden group">
          <div className="absolute -right-4 -top-4 w-24 h-24 bg-cyber-emerald/10 rounded-full blur-2xl group-hover:bg-cyber-emerald/20 transition-all" />
          <div className="flex justify-between items-start mb-3">
            <div>
              <div className="text-[10px] text-slate-500 font-mono uppercase tracking-widest mb-1">Compliance</div>
              <div className="text-3xl font-bold text-cyber-emerald">87%</div>
            </div>
            <div className="p-2 bg-cyber-emerald/20 rounded-lg border border-cyber-emerald/30 text-cyber-emerald">
              <Shield size={18} />
            </div>
          </div>
          <div className="text-xs text-slate-500 flex items-center gap-1.5">
            <ArrowUpRight size={12} className="text-cyber-emerald" />
            <span className="text-cyber-emerald">+5%</span> this month
          </div>
        </div>
      </motion.div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Threat Trend Chart */}
        <motion.div variants={item} className="xl:col-span-2 glass-panel p-6 rounded-2xl relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-cyber-orange via-cyber-red to-cyber-orange" />
          <h3 className="font-semibold text-sm text-slate-200 flex items-center gap-2 border-b border-slate-800/50 pb-3 mb-4">
            <Activity size={16} className="text-cyber-orange" />
            <span className="uppercase tracking-widest">7-Day Threat Activity</span>
          </h3>
          <div className="h-[240px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={threatTrendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorThreat" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ff9933" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#ff9933" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorIncidents" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ff3366" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#ff3366" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="day" stroke="#475569" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#475569" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0a1122',
                    border: '1px solid #1e293b',
                    borderRadius: '8px',
                    color: '#f8fafc',
                    fontSize: '12px',
                    fontFamily: 'monospace'
                  }}
                />
                <Area type="monotone" dataKey="score" stroke="#ff9933" strokeWidth={2} fillOpacity={1} fill="url(#colorThreat)" name="GMIS Score" />
                <Area type="monotone" dataKey="incidents" stroke="#ff3366" strokeWidth={2} fillOpacity={1} fill="url(#colorIncidents)" name="Incidents" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Security Posture Pie */}
        <motion.div variants={item} className="glass-panel p-6 rounded-2xl relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-cyber-emerald via-cyber-blue to-cyber-emerald" />
          <h3 className="font-semibold text-sm text-slate-200 flex items-center gap-2 border-b border-slate-800/50 pb-3 mb-4">
            <Eye size={16} className="text-cyber-emerald" />
            <span className="uppercase tracking-widest">Security Posture</span>
          </h3>
          <div className="h-[180px] flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={posturePieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={80}
                  paddingAngle={3}
                  dataKey="value"
                  stroke="none"
                >
                  {posturePieData.map((_entry, index) => (
                    <Cell key={`cell-${index}`} fill={POSTURE_COLORS[index % POSTURE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0a1122',
                    border: '1px solid #1e293b',
                    borderRadius: '8px',
                    color: '#f8fafc',
                    fontSize: '12px',
                    fontFamily: 'monospace'
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-4 mt-2">
            {posturePieData.map((entry, i) => (
              <div key={i} className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: POSTURE_COLORS[i] }} />
                <span className="text-[10px] text-slate-400 font-mono uppercase tracking-wider">{entry.name} ({entry.value}%)</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Bottom Row: Recent Sims + Quick Actions */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Recent Simulations */}
        <motion.div variants={item} className="xl:col-span-2 glass-panel p-6 rounded-2xl relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-cyber-blue via-cyber-purple to-cyber-blue" />
          <h3 className="font-semibold text-sm text-slate-200 flex items-center gap-2 border-b border-slate-800/50 pb-3 mb-4">
            <Cpu size={16} className="text-cyber-purple" />
            <span className="uppercase tracking-widest">Recent Simulations</span>
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-[10px] text-slate-500 font-mono uppercase tracking-widest">
                  <th className="text-left pb-3 pr-4">ID</th>
                  <th className="text-left pb-3 pr-4">Target</th>
                  <th className="text-left pb-3 pr-4">GMIS</th>
                  <th className="text-left pb-3 pr-4">Risk Tier</th>
                  <th className="text-left pb-3 pr-4">Status</th>
                  <th className="text-right pb-3">Time</th>
                </tr>
              </thead>
              <tbody>
                {recentSimulations.map((sim, i) => (
                  <tr key={i} className="border-t border-slate-800/50 hover:bg-slate-800/20 transition-colors">
                    <td className="py-3 pr-4 font-mono text-cyber-blue text-xs">{sim.id}</td>
                    <td className="py-3 pr-4 text-slate-300 text-xs">{sim.target.replace(/_/g, ' ')}</td>
                    <td className="py-3 pr-4">
                      <span className={`font-bold font-mono ${sim.score >= 85 ? 'text-cyber-red' : sim.score >= 60 ? 'text-cyber-orange' : 'text-cyber-blue'}`}>
                        {sim.score}
                      </span>
                    </td>
                    <td className="py-3 pr-4">
                      <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border ${getTierColor(sim.tier)}`}>
                        {sim.tier}
                      </span>
                    </td>
                    <td className="py-3 pr-4">
                      <span className="text-[10px] font-mono text-cyber-emerald flex items-center gap-1">
                        <div className="w-1.5 h-1.5 rounded-full bg-cyber-emerald" />
                        {sim.status}
                      </span>
                    </td>
                    <td className="py-3 text-right text-xs text-slate-500">{sim.time}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>

        {/* Quick Actions */}
        <motion.div variants={item} className="glass-panel p-6 rounded-2xl relative overflow-hidden flex flex-col gap-4">
          <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-cyber-emerald via-cyber-blue to-cyber-emerald" />
          <h3 className="font-semibold text-sm text-slate-200 flex items-center gap-2 border-b border-slate-800/50 pb-3">
            <Zap size={16} className="text-cyber-blue" />
            <span className="uppercase tracking-widest">Quick Actions</span>
          </h3>
          <div className="flex flex-col gap-3 flex-1">
            <motion.button
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              onClick={() => onNavigate('cybertwin')}
              className="flex items-center gap-3 p-4 bg-gradient-to-r from-cyber-blue/10 to-transparent border border-cyber-blue/30 rounded-xl text-left hover:bg-cyber-blue/15 transition-all group"
            >
              <div className="p-2 bg-cyber-blue/20 rounded-lg text-cyber-blue"><Play size={16} /></div>
              <div className="flex-1">
                <div className="text-sm font-semibold text-slate-200">Run Simulation</div>
                <div className="text-[10px] text-slate-500 font-mono">Launch Cyber Twin Model</div>
              </div>
              <ChevronRight size={16} className="text-slate-600 group-hover:text-cyber-blue transition-colors" />
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              onClick={() => onNavigate('compliance')}
              className="flex items-center gap-3 p-4 bg-gradient-to-r from-cyber-emerald/10 to-transparent border border-cyber-emerald/30 rounded-xl text-left hover:bg-cyber-emerald/15 transition-all group"
            >
              <div className="p-2 bg-cyber-emerald/20 rounded-lg text-cyber-emerald"><Shield size={16} /></div>
              <div className="flex-1">
                <div className="text-sm font-semibold text-slate-200">View Compliance</div>
                <div className="text-[10px] text-slate-500 font-mono">CERT-In & DPDP Status</div>
              </div>
              <ChevronRight size={16} className="text-slate-600 group-hover:text-cyber-emerald transition-colors" />
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              onClick={() => onNavigate('assets')}
              className="flex items-center gap-3 p-4 bg-gradient-to-r from-cyber-purple/10 to-transparent border border-cyber-purple/30 rounded-xl text-left hover:bg-cyber-purple/15 transition-all group"
            >
              <div className="p-2 bg-cyber-purple/20 rounded-lg text-cyber-purple"><Target size={16} /></div>
              <div className="flex-1">
                <div className="text-sm font-semibold text-slate-200">Asset Inventory</div>
                <div className="text-[10px] text-slate-500 font-mono">Monitor All Endpoints</div>
              </div>
              <ChevronRight size={16} className="text-slate-600 group-hover:text-cyber-purple transition-colors" />
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              className="flex items-center gap-3 p-4 bg-gradient-to-r from-cyber-orange/10 to-transparent border border-cyber-orange/30 rounded-xl text-left hover:bg-cyber-orange/15 transition-all group"
            >
              <div className="p-2 bg-cyber-orange/20 rounded-lg text-cyber-orange"><FileText size={16} /></div>
              <div className="flex-1">
                <div className="text-sm font-semibold text-slate-200">Export Report</div>
                <div className="text-[10px] text-slate-500 font-mono">Generate PDF Summary</div>
              </div>
              <ChevronRight size={16} className="text-slate-600 group-hover:text-cyber-orange transition-colors" />
            </motion.button>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
};
