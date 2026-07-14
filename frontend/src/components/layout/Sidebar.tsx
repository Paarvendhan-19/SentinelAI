
import { ShieldAlert, Network, ShieldCheck, Database, LayoutDashboard, Settings, LogOut } from 'lucide-react';
import { motion } from 'framer-motion';

interface SidebarProps {
  activePage: string;
  onNavigate: (page: string) => void;
  onLogout: () => void;
}

const navItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'cybertwin', label: 'Cyber Twin Model', icon: Network },
  { id: 'compliance', label: 'Compliance', icon: ShieldCheck },
  { id: 'assets', label: 'Asset Inventory', icon: Database },
];

export const Sidebar: React.FC<SidebarProps> = ({ activePage, onNavigate, onLogout }) => {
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
        
        {navItems.map((navItem) => {
          const isActive = activePage === navItem.id;
          const Icon = navItem.icon;
          return (
            <motion.button
              key={navItem.id}
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              onClick={() => onNavigate(navItem.id)}
              className={`flex items-center gap-3 p-3 rounded-xl w-full text-left font-medium transition-all ${
                isActive
                  ? 'text-cyber-blue bg-cyber-blue/10 border border-cyber-blue/30 shadow-[0_0_15px_rgba(0,212,255,0.1)]'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50 border border-transparent'
              }`}
            >
              <Icon size={20} />
              <span>{navItem.label}</span>
              {isActive && <div className="ml-auto w-2 h-2 rounded-full bg-cyber-blue animate-pulse" />}
            </motion.button>
          );
        })}
      </nav>

      <div className="p-4 mt-auto flex flex-col gap-2">
        <motion.button
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.99 }}
          onClick={() => onNavigate('settings')}
          className={`flex items-center gap-3 p-3 rounded-xl w-full text-left font-medium transition-all ${
            activePage === 'settings'
              ? 'text-cyber-blue bg-cyber-blue/10 border border-cyber-blue/30 shadow-[0_0_15px_rgba(0,212,255,0.1)]'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50 border border-transparent'
          }`}
        >
          <Settings size={20} />
          <span>Settings</span>
          {activePage === 'settings' && <div className="ml-auto w-2 h-2 rounded-full bg-cyber-blue animate-pulse" />}
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.99 }}
          onClick={onLogout}
          className="flex items-center gap-3 text-slate-500 hover:text-cyber-red hover:bg-cyber-red/5 p-3 rounded-xl w-full text-left font-medium transition-all border border-transparent"
        >
          <LogOut size={20} />
          <span>Logout</span>
        </motion.button>
      </div>
    </motion.aside>
  );
};
