
import { RefreshCw, Activity, Bell } from 'lucide-react';
import { motion } from 'framer-motion';

interface HeaderProps {
  onSync: () => void;
  loading: boolean;
}

export const Header: React.FC<HeaderProps> = ({ onSync, loading }) => {
  return (
    <motion.header 
      initial={{ y: -50, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, delay: 0.2 }}
      className="flex justify-between items-center glass-panel-accent px-8 py-4 shrink-0 rounded-b-2xl mb-6 mx-8 mt-4 z-10"
    >
      <div>
        <h1 className="text-2xl font-bold tracking-tight bg-gradient-to-r from-slate-100 to-slate-400 bg-clip-text text-transparent">
          National Security Cyber Resilience Engine
        </h1>
        <p className="text-slate-400 text-xs mt-1 font-mono uppercase tracking-widest flex items-center gap-2">
          <Activity size={14} className="text-cyber-emerald" /> Multi-Agent LangGraph Architecture
        </p>
      </div>

      <div className="flex items-center gap-6">
        <div className="relative cursor-pointer">
          <Bell size={20} className="text-slate-400 hover:text-slate-200 transition-colors" />
          <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-cyber-red rounded-full animate-pulse border-2 border-cyber-panel" />
        </div>
        
        <button 
          onClick={onSync} 
          disabled={loading}
          className="flex items-center gap-2 bg-slate-800/80 hover:bg-slate-700/80 border border-slate-600/50 px-4 py-2 rounded-xl text-sm font-medium transition-all hover:shadow-[0_0_15px_rgba(255,255,255,0.1)] disabled:opacity-50"
        >
          <RefreshCw size={16} className={loading ? "animate-spin text-cyber-blue" : "text-cyber-blue"} /> 
          {loading ? "Syncing..." : "Sync Topology"}
        </button>

        <div className="flex items-center gap-3 pl-6 border-l border-slate-700/50">
          <div className="text-right">
            <div className="text-sm font-bold text-slate-200">Admin User</div>
            <div className="text-[10px] text-cyber-emerald uppercase tracking-wider font-mono">Clearance: Level 5</div>
          </div>
          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-cyber-blue to-cyber-emerald p-[2px]">
            <div className="w-full h-full bg-cyber-darker rounded-full flex items-center justify-center border border-slate-800">
              <span className="font-bold text-xs">AU</span>
            </div>
          </div>
        </div>
      </div>
    </motion.header>
  );
};
