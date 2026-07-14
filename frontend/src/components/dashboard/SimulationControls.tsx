import type { FormEvent } from 'react';
import { Radio } from 'lucide-react';
import { motion } from 'framer-motion';

interface SimulationControlsProps {
  targetAsset: string;
  setTargetAsset: (val: string) => void;
  exploitability: number;
  setExploitability: (val: number) => void;
  runningSim: boolean;
  runSimulation: (e: FormEvent) => void;
}

export const SimulationControls: React.FC<SimulationControlsProps> = ({
  targetAsset,
  setTargetAsset,
  exploitability,
  setExploitability,
  runningSim,
  runSimulation
}) => {
  return (
    <motion.form 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4 }}
      onSubmit={runSimulation} 
      className="glass-panel p-6 rounded-2xl flex flex-col gap-6 relative overflow-hidden"
    >
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-cyber-blue via-cyber-emerald to-cyber-blue" />
      
      <h3 className="font-semibold text-sm text-slate-200 flex items-center gap-2 border-b border-slate-800/50 pb-3">
        <Radio size={18} className="text-cyber-red animate-pulse" /> 
        <span className="uppercase tracking-widest">Agent Init Vectors</span>
      </h3>

      <div className="flex flex-col gap-2">
        <label className="text-xs text-slate-400 font-mono uppercase tracking-widest">Target National Asset</label>
        <div className="relative">
          <select 
            value={targetAsset} 
            onChange={(e) => setTargetAsset(e.target.value)} 
            className="w-full bg-slate-900/80 border border-slate-700/50 p-3 rounded-xl text-sm text-slate-200 outline-none focus:border-cyber-blue focus:ring-1 focus:ring-cyber-blue transition-all appearance-none shadow-inner"
          >
            <option value="PostgreSQL_DB">PostgreSQL Central Core DB</option>
            <option value="Citizen_Identity_Service">Citizen Identity Microservice</option>
            <option value="CBSE_Exam_Portal">CBSE National Exam Records</option>
          </select>
          <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none">
            <svg className="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <div className="flex justify-between items-center">
          <label className="text-xs text-slate-400 font-mono uppercase tracking-widest">Exploitability Score</label>
          <span className="text-sm font-bold text-cyber-blue bg-cyber-blue/10 px-2 py-0.5 rounded border border-cyber-blue/20">{exploitability}</span>
        </div>
        <input 
          type="range" 
          min="10" 
          max="100" 
          value={exploitability} 
          onChange={(e) => setExploitability(Number(e.target.value))} 
          className="w-full h-2 rounded-lg appearance-none cursor-pointer bg-slate-800 outline-none
            [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 
            [&::-webkit-slider-thumb]:bg-cyber-blue [&::-webkit-slider-thumb]:rounded-full 
            [&::-webkit-slider-thumb]:shadow-[0_0_10px_rgba(0,212,255,0.8)]"
          style={{ background: `linear-gradient(to right, var(--color-cyber-blue) ${exploitability}%, #1e293b ${exploitability}%)` }}
        />
      </div>

      <motion.button 
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        type="submit" 
        disabled={runningSim} 
        className="mt-2 w-full bg-gradient-to-r from-cyber-blue to-blue-600 hover:from-blue-500 hover:to-blue-400 text-white font-bold p-3 rounded-xl text-sm transition-all shadow-[0_0_20px_rgba(0,212,255,0.3)] disabled:opacity-50 disabled:cursor-not-allowed border border-blue-400/30"
      >
        {runningSim ? (
          <span className="flex items-center justify-center gap-2">
            <svg className="animate-spin -ml-1 mr-3 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Executing Agent Workflows...
          </span>
        ) : "Execute Agent Simulation"}
      </motion.button>
    </motion.form>
  );
};
