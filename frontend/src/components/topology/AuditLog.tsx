import { useEffect, useRef } from 'react';
import { Terminal, Info, AlertTriangle, ServerCrash, CheckCircle2 } from 'lucide-react';
import type { AuditLog as AuditLogType } from '../../types';

interface AuditLogProps {
  logs: AuditLogType[];
}

const LogIcon = ({ type }: { type: AuditLogType['type'] }) => {
  switch (type) {
    case 'info': return <Info size={14} className="text-cyber-blue mt-0.5 shrink-0" />;
    case 'warning': return <AlertTriangle size={14} className="text-cyber-orange mt-0.5 shrink-0" />;
    case 'critical': return <ServerCrash size={14} className="text-cyber-red mt-0.5 shrink-0" />;
    case 'success': return <CheckCircle2 size={14} className="text-cyber-emerald mt-0.5 shrink-0" />;
    default: return <Info size={14} />;
  }
};

export const AuditLog: React.FC<AuditLogProps> = ({ logs }) => {
  const logEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  return (
    <div className="w-full lg:w-1/3 glass-panel-accent rounded-xl flex flex-col font-mono text-xs overflow-hidden shadow-2xl relative">
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-slate-800 via-cyber-emerald to-slate-800" />
      
      <div className="bg-slate-950/80 border-b border-slate-800/80 p-4 flex justify-between items-center shrink-0">
        <span className="font-semibold text-slate-300 flex items-center gap-2 uppercase tracking-widest text-[10px]">
          <Terminal size={14} className="text-cyber-emerald" /> Agent Network Audit Log
        </span>
        <span className="flex items-center gap-2 bg-slate-900 px-2 py-1 rounded border border-slate-800 shadow-inner">
          <span className="w-2 h-2 rounded-full bg-cyber-emerald animate-pulse shadow-[0_0_8px_rgba(0,255,157,0.8)]"></span>
          <span className="text-[10px] text-slate-400 uppercase tracking-widest">Live Stream</span>
        </span>
      </div>

      <div className="flex-1 p-5 overflow-y-auto flex flex-col gap-3 custom-scrollbar">
        {logs.length === 0 ? (
          <div className="text-slate-600 italic h-full flex flex-col items-center justify-center gap-2">
            <Terminal size={24} className="text-slate-700" />
            <span>System idle. Awaiting LangGraph execution stream...</span>
          </div>
        ) : (
          logs.map((log) => (
            <div key={log.id} className="flex gap-3 leading-relaxed hover:bg-slate-800/20 p-1.5 -mx-1.5 rounded transition-colors group">
              <span className="text-slate-600 shrink-0 select-none group-hover:text-slate-500 transition-colors">[{log.timestamp}]</span>
              <LogIcon type={log.type} />
              <span className={`
                ${log.type === 'info' ? 'text-slate-300' : ''}
                ${log.type === 'warning' ? 'text-cyber-orange drop-shadow-[0_0_5px_rgba(255,153,51,0.3)]' : ''}
                ${log.type === 'critical' ? 'text-cyber-red font-semibold drop-shadow-[0_0_8px_rgba(255,51,102,0.5)]' : ''}
                ${log.type === 'success' ? 'text-cyber-emerald drop-shadow-[0_0_5px_rgba(0,255,157,0.3)]' : ''}
              `}>
                {log.message}
              </span>
            </div>
          ))
        )}
        <div ref={logEndRef} />
      </div>
    </div>
  );
};
