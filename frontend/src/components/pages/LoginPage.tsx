import { useState } from 'react';
import type { FormEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldAlert, Eye, EyeOff, Lock, User, Fingerprint, Scan, ArrowRight } from 'lucide-react';

interface LoginPageProps {
  onLogin: (username: string) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setIsAuthenticating(true);
    // Simulate authentication delay
    setTimeout(() => {
      onLogin(username || 'Admin User');
    }, 1800);
  };

  return (
    <div className="h-screen w-full flex items-center justify-center relative overflow-hidden bg-cyber-darker">
      {/* Animated background grid */}
      <div className="absolute inset-0 login-grid opacity-50" />
      
      {/* Radial gradient overlays */}
      <div className="absolute inset-0">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[600px] bg-cyber-blue/5 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-0 w-[600px] h-[400px] bg-cyber-emerald/5 rounded-full blur-3xl" />
        <div className="absolute top-1/3 left-0 w-[400px] h-[300px] bg-cyber-purple/5 rounded-full blur-3xl" />
      </div>

      {/* Scanline effect */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="w-full h-[2px] bg-gradient-to-r from-transparent via-cyber-blue/20 to-transparent animate-scanline" />
      </div>

      {/* Floating particles */}
      {[...Array(6)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-1 h-1 bg-cyber-blue/30 rounded-full"
          style={{
            top: `${15 + i * 15}%`,
            left: `${10 + i * 14}%`,
          }}
          animate={{
            y: [0, -30, 0],
            opacity: [0.2, 0.8, 0.2],
          }}
          transition={{
            duration: 3 + i * 0.5,
            repeat: Infinity,
            delay: i * 0.3,
          }}
        />
      ))}

      {/* Main login card */}
      <AnimatePresence mode="wait">
        {!isAuthenticating ? (
          <motion.div
            key="login-form"
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            className="relative z-10 w-full max-w-md mx-4"
          >
            {/* Card */}
            <div className="glass-panel rounded-3xl p-8 border border-slate-700/50 shadow-2xl shadow-cyber-blue/5 relative overflow-hidden">
              {/* Top gradient line */}
              <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-cyber-blue to-transparent" />
              
              {/* Logo section */}
              <div className="flex flex-col items-center mb-8">
                <motion.div
                  className="relative mb-4"
                  animate={{ rotate: 360 }}
                  transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
                >
                  <div className="absolute inset-0 bg-cyber-blue/20 rounded-full blur-xl" />
                  <div className="relative w-16 h-16 bg-cyber-panel border-2 border-cyber-blue/50 rounded-full flex items-center justify-center shadow-[0_0_30px_rgba(0,212,255,0.3)]">
                    <ShieldAlert size={28} className="text-cyber-blue" />
                  </div>
                </motion.div>
                <h1 className="text-2xl font-bold tracking-tight">
                  <span className="neon-text-blue text-cyber-blue">Sentinel</span>
                  <span className="text-slate-100">AI</span>
                </h1>
                <p className="text-xs text-slate-500 font-mono uppercase tracking-[0.25em] mt-2">
                  National Cyber Resilience Engine
                </p>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                {/* Username field */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] text-slate-400 font-mono uppercase tracking-widest flex items-center gap-2">
                    <User size={12} /> Operator ID
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="Enter your operator ID"
                      className="w-full bg-slate-900/80 border border-slate-700/50 p-3.5 pl-4 rounded-xl text-sm text-slate-200 outline-none focus:border-cyber-blue focus:ring-1 focus:ring-cyber-blue/50 transition-all placeholder:text-slate-600 font-mono"
                    />
                    <div className="absolute right-3 top-1/2 -translate-y-1/2">
                      <Fingerprint size={16} className="text-slate-600" />
                    </div>
                  </div>
                </div>

                {/* Password field */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] text-slate-400 font-mono uppercase tracking-widest flex items-center gap-2">
                    <Lock size={12} /> Access Key
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your access key"
                      className="w-full bg-slate-900/80 border border-slate-700/50 p-3.5 pl-4 pr-12 rounded-xl text-sm text-slate-200 outline-none focus:border-cyber-blue focus:ring-1 focus:ring-cyber-blue/50 transition-all placeholder:text-slate-600 font-mono"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                {/* Remember me & Forgot password */}
                <div className="flex justify-between items-center">
                  <label className="flex items-center gap-2 cursor-pointer group">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                    />
                    <span className="text-xs text-slate-500 group-hover:text-slate-400 transition-colors">Remember session</span>
                  </label>
                  <button type="button" className="text-xs text-cyber-blue/60 hover:text-cyber-blue transition-colors">
                    Reset access key
                  </button>
                </div>

                {/* Login button */}
                <motion.button
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  type="submit"
                  className="w-full bg-gradient-to-r from-cyber-blue to-blue-600 hover:from-blue-500 hover:to-blue-400 text-white font-bold p-3.5 rounded-xl text-sm transition-all shadow-[0_0_25px_rgba(0,212,255,0.3)] border border-blue-400/30 flex items-center justify-center gap-2 mt-2"
                >
                  <span>Initialize Secure Session</span>
                  <ArrowRight size={16} />
                </motion.button>
              </form>

              {/* Bottom info */}
              <div className="mt-6 pt-5 border-t border-slate-800/50 flex items-center justify-center gap-4">
                <div className="flex items-center gap-1.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-cyber-emerald animate-pulse" />
                  <span className="text-[10px] text-slate-500 font-mono uppercase tracking-widest">AES-256 Encrypted</span>
                </div>
                <div className="w-px h-3 bg-slate-700" />
                <div className="flex items-center gap-1.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-cyber-blue animate-pulse" />
                  <span className="text-[10px] text-slate-500 font-mono uppercase tracking-widest">Zero Trust</span>
                </div>
              </div>
            </div>

            {/* Version tag below card */}
            <div className="text-center mt-4 text-[10px] text-slate-600 font-mono uppercase tracking-widest">
              SentinelAI v2.0.4 · Government of India · Classified
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="authenticating"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="relative z-10 flex flex-col items-center gap-6"
          >
            {/* Scanning animation */}
            <motion.div
              className="relative"
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            >
              <div className="absolute inset-0 bg-cyber-blue/20 rounded-full blur-2xl animate-pulse" />
              <div className="relative w-24 h-24 bg-cyber-panel border-2 border-cyber-blue/50 rounded-full flex items-center justify-center shadow-[0_0_40px_rgba(0,212,255,0.4)]">
                <Scan size={36} className="text-cyber-blue" />
              </div>
            </motion.div>

            <div className="flex flex-col items-center gap-2">
              <div className="text-lg font-bold text-slate-200">Authenticating Operator</div>
              <div className="flex items-center gap-2">
                <motion.div
                  className="w-2 h-2 bg-cyber-blue rounded-full"
                  animate={{ opacity: [0.3, 1, 0.3] }}
                  transition={{ duration: 0.6, repeat: Infinity, delay: 0 }}
                />
                <motion.div
                  className="w-2 h-2 bg-cyber-blue rounded-full"
                  animate={{ opacity: [0.3, 1, 0.3] }}
                  transition={{ duration: 0.6, repeat: Infinity, delay: 0.2 }}
                />
                <motion.div
                  className="w-2 h-2 bg-cyber-blue rounded-full"
                  animate={{ opacity: [0.3, 1, 0.3] }}
                  transition={{ duration: 0.6, repeat: Infinity, delay: 0.4 }}
                />
              </div>
              <div className="text-xs text-slate-500 font-mono mt-1">
                Validating biometric signatures & clearance level...
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
