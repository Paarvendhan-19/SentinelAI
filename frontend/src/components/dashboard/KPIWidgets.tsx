
import { motion } from 'framer-motion';
import { ShieldAlert, ServerCrash, Activity, ShieldCheck } from 'lucide-react';
import type { SimulationResult } from '../../types';

interface KPIWidgetsProps {
  simResult: SimulationResult | null;
  nodesCount: number;
}

export const KPIWidgets: React.FC<KPIWidgetsProps> = ({ simResult, nodesCount }) => {
  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <motion.div 
      variants={container}
      initial="hidden"
      animate="show"
      className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 shrink-0 z-10"
    >
      <motion.div variants={item} className="glass-panel p-5 rounded-2xl relative overflow-hidden group">
        <div className="absolute -right-4 -top-4 w-24 h-24 bg-cyber-blue/10 rounded-full blur-2xl group-hover:bg-cyber-blue/20 transition-all" />
        <div className="flex justify-between items-start mb-4">
          <div>
            <div className="text-xs text-slate-400 font-mono uppercase tracking-widest mb-1">Monitored Assets</div>
            <div className="text-3xl font-bold text-slate-100">{nodesCount}</div>
          </div>
          <div className="p-2 bg-cyber-blue/20 rounded-lg border border-cyber-blue/30 text-cyber-blue">
            <Activity size={20} />
          </div>
        </div>
        <div className="text-xs text-slate-500 flex items-center gap-1.5 mt-2">
          <span className="text-cyber-emerald">↑ 2</span> newly discovered today
        </div>
      </motion.div>

      <motion.div variants={item} className="glass-panel p-5 rounded-2xl relative overflow-hidden group">
        <div className="absolute -right-4 -top-4 w-24 h-24 bg-cyber-red/10 rounded-full blur-2xl group-hover:bg-cyber-red/20 transition-all" />
        <div className="flex justify-between items-start mb-4">
          <div>
            <div className="text-xs text-slate-400 font-mono uppercase tracking-widest mb-1">Active Threats</div>
            <div className={`text-3xl font-bold ${simResult && simResult.nodes_compromised > 0 ? 'text-cyber-red animate-pulse' : 'text-slate-100'}`}>
              {simResult ? simResult.nodes_compromised : 0}
            </div>
          </div>
          <div className={`p-2 rounded-lg border ${simResult && simResult.nodes_compromised > 0 ? 'bg-cyber-red/20 border-cyber-red/30 text-cyber-red' : 'bg-slate-800 border-slate-700 text-slate-400'}`}>
            <ShieldAlert size={20} />
          </div>
        </div>
        <div className="text-xs text-slate-500 flex items-center gap-1.5 mt-2">
          {simResult && simResult.nodes_compromised > 0 ? (
            <span className="text-cyber-red">Immediate action required</span>
          ) : (
            <span className="text-cyber-emerald">Network secure</span>
          )}
        </div>
      </motion.div>

      <motion.div variants={item} className="glass-panel p-5 rounded-2xl relative overflow-hidden group">
        <div className="absolute -right-4 -top-4 w-24 h-24 bg-cyber-orange/10 rounded-full blur-2xl group-hover:bg-cyber-orange/20 transition-all" />
        <div className="flex justify-between items-start mb-4">
          <div>
            <div className="text-xs text-slate-400 font-mono uppercase tracking-widest mb-1">GMIS Risk Score</div>
            <div className={`text-3xl font-bold ${simResult ? (simResult.gmis_score >= 85 ? 'text-cyber-red' : 'text-cyber-orange') : 'text-slate-100'}`}>
              {simResult ? simResult.gmis_score : '--'}
            </div>
          </div>
          <div className="p-2 bg-cyber-orange/20 rounded-lg border border-cyber-orange/30 text-cyber-orange">
            <ServerCrash size={20} />
          </div>
        </div>
        <div className="text-xs text-slate-500 flex items-center gap-1.5 mt-2">
          {simResult ? (
            <span className="uppercase tracking-widest font-mono text-[10px] bg-slate-800 px-2 py-0.5 rounded">{simResult.risk_tier}</span>
          ) : (
            <span>Awaiting simulation data</span>
          )}
        </div>
      </motion.div>

      <motion.div variants={item} className="glass-panel p-5 rounded-2xl relative overflow-hidden group">
        <div className="absolute -right-4 -top-4 w-24 h-24 bg-cyber-emerald/10 rounded-full blur-2xl group-hover:bg-cyber-emerald/20 transition-all" />
        <div className="flex justify-between items-start mb-4">
          <div>
            <div className="text-xs text-slate-400 font-mono uppercase tracking-widest mb-1">DPDP Enforced</div>
            <div className="text-xl font-bold text-slate-100 mt-2">
              {simResult ? simResult.dpdp_status.split(' ')[0] : 'N/A'}
            </div>
          </div>
          <div className="p-2 bg-cyber-emerald/20 rounded-lg border border-cyber-emerald/30 text-cyber-emerald">
            <ShieldCheck size={20} />
          </div>
        </div>
        <div className="text-xs text-slate-500 flex items-center gap-1.5 mt-3">
          <span className="text-cyber-emerald text-[10px] uppercase font-mono tracking-widest">Protocol Active</span>
        </div>
      </motion.div>
    </motion.div>
  );
};
