
import { Handle, Position } from 'reactflow';
import { Server, Database, Globe, Network, ShieldAlert } from 'lucide-react';
import { motion } from 'framer-motion';

// Icons mapping based on typical node types
const getIcon = (type: string) => {
  switch (type.toLowerCase()) {
    case 'database': return <Database size={16} />;
    case 'microservice': return <Server size={16} />;
    case 'router': return <Network size={16} />;
    case 'gateway': return <Globe size={16} />;
    default: return <Server size={16} />;
  }
};

export const CustomNode = ({ data, id }: { data: { type: string, criticality: number, isCompromised: boolean }, id: string }) => {
  const isCritical = data.criticality >= 90;
  const isCompromised = data.isCompromised;

  return (
    <div className={`relative w-48 rounded-xl p-3 border-2 transition-all shadow-lg
      ${isCompromised 
        ? 'bg-cyber-red/10 border-cyber-red/80 shadow-[0_0_15px_rgba(255,51,102,0.5)]' 
        : isCritical 
          ? 'bg-slate-900 border-cyber-orange shadow-[0_0_10px_rgba(255,153,51,0.2)]'
          : 'bg-cyber-panel border-slate-700/50'
      }
    `}>
      <Handle type="target" position={Position.Top} className="w-2 h-2 !bg-cyber-blue border-none" />
      
      {/* Node Content */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between border-b border-slate-800/50 pb-2">
          <div className={`p-1.5 rounded-lg ${isCompromised ? 'bg-cyber-red/20 text-cyber-red' : 'bg-slate-800 text-cyber-blue'}`}>
            {getIcon(data.type)}
          </div>
          {isCompromised && (
            <motion.div animate={{ opacity: [1, 0.5, 1] }} transition={{ repeat: Infinity, duration: 1 }}>
              <ShieldAlert size={14} className="text-cyber-red" />
            </motion.div>
          )}
          <span className="text-[10px] uppercase font-mono tracking-widest text-slate-500 bg-slate-950 px-1.5 py-0.5 rounded">
            {data.type}
          </span>
        </div>
        
        <div className="font-bold text-xs tracking-wider text-slate-200 truncate" title={id.replace(/_/g, ' ')}>
          {id.replace(/_/g, ' ')}
        </div>
        
        {/* Status Indicators */}
        <div className="flex justify-between items-end mt-1">
          <div className="flex flex-col gap-0.5">
            <span className="text-[9px] text-slate-500 uppercase tracking-widest font-mono">Status</span>
            <span className={`text-[10px] font-mono font-bold ${isCompromised ? 'text-cyber-red' : 'text-cyber-emerald'}`}>
              {isCompromised ? 'COMPROMISED' : 'SECURE'}
            </span>
          </div>
          {isCritical && !isCompromised && (
            <span className="text-[9px] bg-cyber-orange/20 text-cyber-orange px-1.5 py-0.5 rounded font-mono uppercase">Critical</span>
          )}
        </div>
      </div>
      
      <Handle type="source" position={Position.Bottom} className="w-2 h-2 !bg-cyber-blue border-none" />
    </div>
  );
};
