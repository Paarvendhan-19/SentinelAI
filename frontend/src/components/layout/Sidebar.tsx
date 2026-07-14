
import { ShieldAlert, Network, ShieldCheck, Database, LayoutDashboard, Settings } from 'lucide-react';
import { motion } from 'framer-motion';

export const Sidebar = () => {
  return (
    <motion.aside 
      initial={{ x: -250 }}
      animate={{ x: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="w-64 glass-panel border-r border-slate-800/50 flex flex-col gap-8 shrink-0 relative z-20"
    >
      <div className="p-6 flex items-center gap-3 text-cyber-blue font-bold text-2xl tracking-tight border-b border-slate-800/50 bg-slate-950/20 shadow-sm">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
        >
          <ShieldAlert size={32} className="text-cyber-blue drop-shadow-[0_0_10px_rgba(0,212,255,0.8)]" />
        </motion.div>
        <span className="neon-text-blue">Sentinel<span className="text-slate-100 drop-shadow-none">AI</span></span>
      </div>
      
      <nav className="flex flex-col gap-2 px-4 flex-1">
        <div className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-2 px-2">Core Modules</div>
        
        <button className="flex items-center gap-3 text-cyber-blue bg-cyber-blue/10 p-3 rounded-xl border border-cyber-blue/30 w-full text-left font-medium transition-all shadow-[0_0_15px_rgba(0,212,255,0.1)]">
          <Network size={20} /> 
          <span>Cyber Twin Model</span>
          <div className="ml-auto w-2 h-2 rounded-full bg-cyber-blue animate-pulse" />
        </button>

        <button className="flex items-center gap-3 text-slate-400 hover:text-slate-200 hover:bg-slate-800/50 p-3 rounded-xl w-full text-left font-medium transition-colors">
          <LayoutDashboard size={20} /> Dashboard
        </button>
        
        <button className="flex items-center gap-3 text-slate-400 hover:text-slate-200 hover:bg-slate-800/50 p-3 rounded-xl w-full text-left font-medium transition-colors">
          <ShieldCheck size={20} /> Compliance
        </button>

        <button className="flex items-center gap-3 text-slate-400 hover:text-slate-200 hover:bg-slate-800/50 p-3 rounded-xl w-full text-left font-medium transition-colors">
          <Database size={20} /> Asset Inventory
        </button>
      </nav>

      <div className="p-4 mt-auto">
        <button className="flex items-center gap-3 text-slate-400 hover:text-slate-200 hover:bg-slate-800/50 p-3 rounded-xl w-full text-left font-medium transition-colors">
          <Settings size={20} /> Settings
        </button>
      </div>
    </motion.aside>
  );
};
