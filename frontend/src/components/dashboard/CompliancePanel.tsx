
import { ShieldCheck, ShieldX, Terminal } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import type { SimulationResult } from '../../types';

interface CompliancePanelProps {
  simResult: SimulationResult | null;
}

export const CompliancePanel: React.FC<CompliancePanelProps> = ({ simResult }) => {
  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5, delay: 0.1 }}
      className="xl:col-span-2 glass-panel p-6 rounded-2xl flex flex-col justify-between relative overflow-hidden"
    >
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-cyber-emerald via-cyber-blue to-cyber-emerald" />
      
      <h3 className="font-semibold text-sm text-slate-200 flex items-center gap-2 border-b border-slate-800/50 pb-3">
        <ShieldCheck size={18} className="text-cyber-emerald drop-shadow-[0_0_8px_rgba(0,255,157,0.8)]" /> 
        <span className="uppercase tracking-widest">Agent 3: Regulatory Compliance (Llama 3.1)</span>
      </h3>
      
      <AnimatePresence mode="wait">
        {simResult ? (
          <motion.div 
            key="result"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="grid grid-cols-1 md:grid-cols-3 gap-6 my-4 flex-1"
          >
            <div className="bg-slate-900/60 p-5 rounded-xl border border-slate-700/50 flex flex-col justify-center items-center shadow-inner relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-b from-transparent to-slate-900/90 pointer-events-none" />
              <div className="text-xs text-slate-400 font-bold tracking-widest uppercase mb-2 relative z-10">GMIS Impact</div>
              <div className={`text-5xl font-extrabold relative z-10 ${simResult.gmis_score >= 85 ? 'text-cyber-red drop-shadow-[0_0_15px_rgba(255,51,102,0.6)]' : 'text-cyber-orange drop-shadow-[0_0_15px_rgba(255,153,51,0.6)]'}`}>
                {simResult.gmis_score}
              </div>
              <div className="text-[11px] text-slate-400 mt-2 uppercase tracking-[0.2em] font-mono relative z-10 bg-slate-950 px-3 py-1 rounded-full border border-slate-800">
                {simResult.risk_tier}
              </div>
            </div>
            
            <div className="bg-slate-900/60 p-5 rounded-xl border border-slate-700/50 md:col-span-2 flex flex-col gap-3 shadow-inner relative">
              <div className="text-xs font-bold text-cyber-orange flex items-center gap-2 uppercase tracking-widest border-b border-slate-800/50 pb-2">
                <Terminal size={14} /> CERT-In Mandatory Directive
              </div>
              <p className="text-sm text-slate-300 leading-relaxed font-mono mt-1 flex-1">
                {simResult.compliance_intelligence?.action_required || "Awaiting compliance analysis."}
              </p>
              
              <div className="border-t border-slate-800/80 pt-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="relative flex h-3 w-3">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyber-emerald opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-cyber-emerald"></span>
                  </span>
                  <span className="text-[11px] font-mono uppercase tracking-widest text-slate-400">DPDP Protocol</span>
                </div>
                <span className="text-xs font-mono font-bold bg-cyber-emerald/10 text-cyber-emerald border border-cyber-emerald/30 px-3 py-1 rounded shadow-[0_0_10px_rgba(0,255,157,0.1)]">
                  {simResult.dpdp_status}
                </span>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div 
            key="idle"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex-1 flex flex-col items-center justify-center gap-4 text-slate-500 py-12"
          >
            <div className="relative">
              <div className="absolute inset-0 bg-slate-800 blur-xl rounded-full opacity-20" />
              <ShieldX size={48} className="text-slate-600 relative z-10" />
            </div>
            <p className="text-sm italic font-mono text-center max-w-sm">
              Awaiting live threat execution constraints to generate LangGraph agent outputs.
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
