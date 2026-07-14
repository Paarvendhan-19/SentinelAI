
import { Cpu, ShieldAlert } from 'lucide-react';
import { motion } from 'framer-motion';
import type { SimulationResult } from '../../types';

interface ThreatTimelineProps {
  simResult: SimulationResult | null;
}

export const ThreatTimeline: React.FC<ThreatTimelineProps> = ({ simResult }) => {
  if (!simResult || !simResult.mitre_attack_timeline || simResult.mitre_attack_timeline.length === 0) {
    return null;
  }

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.15 }
    }
  };

  const item = {
    hidden: { opacity: 0, x: -20 },
    show: { opacity: 1, x: 0 }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="glass-panel p-6 rounded-2xl flex flex-col gap-5 shrink-0 relative overflow-hidden"
    >
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-cyber-blue via-cyber-red to-cyber-blue" />
      
      <h3 className="font-semibold text-sm text-slate-200 flex items-center gap-2 border-b border-slate-800/50 pb-3">
        <Cpu size={18} className="text-cyber-blue drop-shadow-[0_0_8px_rgba(0,212,255,0.8)]" /> 
        <span className="uppercase tracking-widest">Agent 2: Markov Prediction Timeline & SOAR</span>
      </h3>
      
      <motion.div 
        variants={container}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5"
      >
        {simResult.mitre_attack_timeline.map((step, index) => (
          <motion.div 
            variants={item}
            key={index} 
            className="bg-slate-900/60 border border-slate-700/50 p-5 rounded-xl flex flex-col gap-3 shadow-lg relative group overflow-hidden transition-all hover:border-cyber-blue/50"
          >
            {/* Background glowing effect on hover */}
            <div className="absolute inset-0 bg-gradient-to-br from-cyber-blue/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
            
            <div className="flex justify-between items-start border-b border-slate-800/80 pb-2 relative z-10">
              <div className="flex flex-col">
                <span className="text-[10px] text-slate-500 font-mono uppercase tracking-widest mb-1">Target Node</span>
                <span className="text-sm font-bold font-mono text-cyber-blue">{step.node_id.replace(/_/g, ' ')}</span>
              </div>
              <span className="text-[11px] font-mono font-bold bg-slate-950 text-slate-300 px-2 py-1 rounded border border-slate-800 shadow-sm">
                {step.technique_id}
              </span>
            </div>
            
            <div className="flex flex-col gap-1 relative z-10">
              <div className="text-xs text-slate-300 flex items-start gap-2">
                <span className="text-slate-500 font-mono uppercase tracking-wider text-[10px] mt-0.5 w-12">Tactic</span> 
                <span className="flex-1">{step.tactic}</span>
              </div>
              <div className="text-xs text-slate-300 flex items-start gap-2">
                <span className="text-slate-500 font-mono uppercase tracking-wider text-[10px] mt-0.5 w-12">TTP</span> 
                <span className="flex-1 font-medium">{step.technique_name}</span>
              </div>
              <div className="text-xs text-slate-300 flex items-start gap-2 mt-2">
                <span className="text-slate-500 font-mono uppercase tracking-wider text-[10px] mt-0.5 w-12">Next</span> 
                <span className="flex-1 text-cyber-red font-mono text-[11px] flex items-center gap-1">
                  <ShieldAlert size={12} /> {step.next_predicted_target}
                </span>
              </div>
            </div>
            
            <div className="mt-3 pt-3 border-t border-slate-800/80 text-[11px] bg-cyber-emerald/5 p-3 rounded-lg border border-cyber-emerald/20 relative z-10 group-hover:bg-cyber-emerald/10 transition-colors">
              <span className="font-bold flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-cyber-emerald mb-1">
                <div className="w-1.5 h-1.5 rounded-full bg-cyber-emerald animate-pulse" />
                SOAR Countermeasure
              </span>
              <span className="text-slate-300 font-mono leading-relaxed block">{step.containment_action}</span>
            </div>
          </motion.div>
        ))}
      </motion.div>
    </motion.div>
  );
};
