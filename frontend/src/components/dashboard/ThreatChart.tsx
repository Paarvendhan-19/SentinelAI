
import { BarChart3 } from 'lucide-react';
import { motion } from 'framer-motion';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import type { SimulationResult } from '../../types';

interface ThreatChartProps {
  simResult: SimulationResult | null;
}

export const ThreatChart: React.FC<ThreatChartProps> = ({ simResult }) => {
  // Mocking historical data based on current result for visual effect
  // In a real app, this would come from the backend historical DB
  const data = simResult ? [
    { time: 'T-5', score: Math.max(10, simResult.gmis_score - 40) },
    { time: 'T-4', score: Math.max(15, simResult.gmis_score - 30) },
    { time: 'T-3', score: Math.max(20, simResult.gmis_score - 20) },
    { time: 'T-2', score: Math.max(25, simResult.gmis_score - 10) },
    { time: 'T-1', score: simResult.gmis_score + 5 }, // peak
    { time: 'Now', score: simResult.gmis_score },
  ] : [
    { time: 'T-5', score: 10 },
    { time: 'T-4', score: 12 },
    { time: 'T-3', score: 15 },
    { time: 'T-2', score: 14 },
    { time: 'T-1', score: 18 },
    { time: 'Now', score: 15 },
  ];

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, delay: 0.2 }}
      className="glass-panel p-6 rounded-2xl flex flex-col gap-4 relative overflow-hidden h-[300px]"
    >
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-cyber-orange via-cyber-red to-cyber-orange" />
      
      <h3 className="font-semibold text-sm text-slate-200 flex items-center gap-2 border-b border-slate-800/50 pb-3">
        <BarChart3 size={18} className="text-cyber-orange drop-shadow-[0_0_8px_rgba(255,153,51,0.8)]" /> 
        <span className="uppercase tracking-widest">GMIS Risk Trend</span>
      </h3>
      
      <div className="flex-1 w-full mt-2">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={simResult && simResult.gmis_score >= 85 ? "#ff3366" : "#00d4ff"} stopOpacity={0.5}/>
                <stop offset="95%" stopColor={simResult && simResult.gmis_score >= 85 ? "#ff3366" : "#00d4ff"} stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
            <XAxis 
              dataKey="time" 
              stroke="#475569" 
              fontSize={10} 
              tickLine={false}
              axisLine={false}
            />
            <YAxis 
              stroke="#475569" 
              fontSize={10} 
              tickLine={false}
              axisLine={false}
            />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: '#0a1122', 
                border: '1px solid #1e293b',
                borderRadius: '8px',
                color: '#f8fafc',
                fontSize: '12px',
                fontFamily: 'monospace'
              }}
              itemStyle={{ color: '#00d4ff' }}
            />
            <Area 
              type="monotone" 
              dataKey="score" 
              stroke={simResult && simResult.gmis_score >= 85 ? "#ff3366" : "#00d4ff"} 
              strokeWidth={3}
              fillOpacity={1} 
              fill="url(#colorScore)" 
              animationDuration={1500}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  );
};
