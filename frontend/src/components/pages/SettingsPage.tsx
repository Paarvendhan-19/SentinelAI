import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  User, Bell, Key, Palette, Shield, Info, Trash2,
  Save, Check, AlertTriangle, Monitor, Moon, Sun,
  Smartphone, Mail, MessageSquare, Wifi, Clock, LogOut,
  ChevronRight, Eye, EyeOff, RefreshCw
} from 'lucide-react';

interface SettingsPageProps {
  username: string;
  onLogout: () => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({ username, onLogout }) => {
  // Profile state
  const [profileName, setProfileName] = useState(username);
  const [profileEmail, setProfileEmail] = useState('admin@sentinelai.gov.in');
  const [profileRole, setProfileRole] = useState('Security Administrator');
  const [clearanceLevel, setClearanceLevel] = useState('Level 5');
  const [profileSaved, setProfileSaved] = useState(false);

  // Notification preferences
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [smsAlerts, setSmsAlerts] = useState(false);
  const [pushNotifications, setPushNotifications] = useState(true);
  const [slackIntegration, setSlackIntegration] = useState(true);
  const [criticalOnly, setCriticalOnly] = useState(false);

  // API Configuration
  const [groqApiKey, setGroqApiKey] = useState('gsk_••••••••••••••••••••••••');
  const [showApiKey, setShowApiKey] = useState(false);
  const [backendUrl, setBackendUrl] = useState('http://127.0.0.1:8000');
  const [connectionStatus, setConnectionStatus] = useState<'idle' | 'testing' | 'success' | 'error'>('idle');

  // Appearance
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [accentColor, setAccentColor] = useState<'blue' | 'green' | 'red' | 'orange'>('blue');

  // Security
  const [twoFAEnabled, setTwoFAEnabled] = useState(true);
  const [sessionTimeout, setSessionTimeout] = useState('30');

  // Danger zone
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  const container = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.06 } }
  };
  const item = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } };

  const accentColors = [
    { id: 'blue' as const, color: '#00d4ff', label: 'Cyber Blue' },
    { id: 'green' as const, color: '#00ff9d', label: 'Emerald' },
    { id: 'red' as const, color: '#ff3366', label: 'Crimson' },
    { id: 'orange' as const, color: '#ff9933', label: 'Amber' },
  ];

  const loginHistory = [
    { time: '2026-07-14 12:51', ip: '192.168.1.45', location: 'Chennai, IN', status: 'Active' },
    { time: '2026-07-14 08:30', ip: '192.168.1.45', location: 'Chennai, IN', status: 'Expired' },
    { time: '2026-07-13 22:15', ip: '10.0.4.20', location: 'New Delhi, IN', status: 'Expired' },
    { time: '2026-07-13 09:00', ip: '192.168.1.45', location: 'Chennai, IN', status: 'Expired' },
  ];

  const handleSaveProfile = () => {
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 2000);
  };

  const handleTestConnection = () => {
    setConnectionStatus('testing');
    setTimeout(() => {
      setConnectionStatus('success');
      setTimeout(() => setConnectionStatus('idle'), 3000);
    }, 1500);
  };

  const Toggle = ({ enabled, onChange }: { enabled: boolean; onChange: (v: boolean) => void }) => (
    <button
      onClick={() => onChange(!enabled)}
      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${enabled ? 'bg-cyber-blue' : 'bg-slate-700'}`}
    >
      <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform shadow-sm ${enabled ? 'translate-x-6' : 'translate-x-1'}`} />
    </button>
  );

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="flex flex-col gap-6 max-w-4xl">
      {/* Profile Section */}
      <motion.div variants={item} className="glass-panel p-6 rounded-2xl relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-cyber-blue via-cyber-emerald to-cyber-blue" />
        <h3 className="font-semibold text-sm text-slate-200 flex items-center gap-2 border-b border-slate-800/50 pb-3 mb-5">
          <User size={16} className="text-cyber-blue" />
          <span className="uppercase tracking-widest">Profile</span>
        </h3>
        <div className="flex items-start gap-6">
          {/* Avatar */}
          <div className="shrink-0">
            <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-cyber-blue to-cyber-emerald p-[2px]">
              <div className="w-full h-full bg-cyber-darker rounded-full flex items-center justify-center border border-slate-800">
                <span className="font-bold text-xl text-slate-200">{profileName.substring(0, 2).toUpperCase()}</span>
              </div>
            </div>
          </div>
          {/* Fields */}
          <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] text-slate-500 font-mono uppercase tracking-widest">Full Name</label>
              <input
                type="text"
                value={profileName}
                onChange={(e) => setProfileName(e.target.value)}
                className="bg-slate-900/80 border border-slate-700/50 p-2.5 rounded-xl text-sm text-slate-200 outline-none focus:border-cyber-blue transition-all font-mono"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] text-slate-500 font-mono uppercase tracking-widest">Email</label>
              <input
                type="email"
                value={profileEmail}
                onChange={(e) => setProfileEmail(e.target.value)}
                className="bg-slate-900/80 border border-slate-700/50 p-2.5 rounded-xl text-sm text-slate-200 outline-none focus:border-cyber-blue transition-all font-mono"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] text-slate-500 font-mono uppercase tracking-widest">Role</label>
              <select
                value={profileRole}
                onChange={(e) => setProfileRole(e.target.value)}
                className="bg-slate-900/80 border border-slate-700/50 p-2.5 rounded-xl text-sm text-slate-200 outline-none focus:border-cyber-blue transition-all appearance-none font-mono"
              >
                <option>Security Administrator</option>
                <option>SOC Analyst</option>
                <option>Incident Commander</option>
                <option>Compliance Officer</option>
                <option>System Auditor</option>
              </select>
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] text-slate-500 font-mono uppercase tracking-widest">Clearance Level</label>
              <select
                value={clearanceLevel}
                onChange={(e) => setClearanceLevel(e.target.value)}
                className="bg-slate-900/80 border border-slate-700/50 p-2.5 rounded-xl text-sm text-slate-200 outline-none focus:border-cyber-blue transition-all appearance-none font-mono"
              >
                <option>Level 1</option>
                <option>Level 2</option>
                <option>Level 3</option>
                <option>Level 4</option>
                <option>Level 5</option>
              </select>
            </div>
          </div>
        </div>
        <div className="flex justify-end mt-4">
          <motion.button
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
            onClick={handleSaveProfile}
            className="flex items-center gap-2 bg-cyber-blue/20 hover:bg-cyber-blue/30 border border-cyber-blue/30 text-cyber-blue px-4 py-2 rounded-xl text-sm font-medium transition-all"
          >
            {profileSaved ? <><Check size={14} /> Saved!</> : <><Save size={14} /> Save Profile</>}
          </motion.button>
        </div>
      </motion.div>

      {/* Notification Preferences */}
      <motion.div variants={item} className="glass-panel p-6 rounded-2xl relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-cyber-orange via-cyber-blue to-cyber-orange" />
        <h3 className="font-semibold text-sm text-slate-200 flex items-center gap-2 border-b border-slate-800/50 pb-3 mb-5">
          <Bell size={16} className="text-cyber-orange" />
          <span className="uppercase tracking-widest">Notification Preferences</span>
        </h3>
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between p-3 bg-slate-900/40 rounded-xl border border-slate-800/30 hover:border-slate-700/50 transition-colors">
            <div className="flex items-center gap-3">
              <Mail size={16} className="text-slate-400" />
              <div>
                <div className="text-sm text-slate-200">Email Alerts</div>
                <div className="text-[10px] text-slate-500 font-mono">Receive incident notifications via email</div>
              </div>
            </div>
            <Toggle enabled={emailAlerts} onChange={setEmailAlerts} />
          </div>
          <div className="flex items-center justify-between p-3 bg-slate-900/40 rounded-xl border border-slate-800/30 hover:border-slate-700/50 transition-colors">
            <div className="flex items-center gap-3">
              <Smartphone size={16} className="text-slate-400" />
              <div>
                <div className="text-sm text-slate-200">SMS Alerts</div>
                <div className="text-[10px] text-slate-500 font-mono">Critical alerts via SMS to +91-XXXXXXXX</div>
              </div>
            </div>
            <Toggle enabled={smsAlerts} onChange={setSmsAlerts} />
          </div>
          <div className="flex items-center justify-between p-3 bg-slate-900/40 rounded-xl border border-slate-800/30 hover:border-slate-700/50 transition-colors">
            <div className="flex items-center gap-3">
              <Bell size={16} className="text-slate-400" />
              <div>
                <div className="text-sm text-slate-200">Push Notifications</div>
                <div className="text-[10px] text-slate-500 font-mono">Browser push notifications for real-time alerts</div>
              </div>
            </div>
            <Toggle enabled={pushNotifications} onChange={setPushNotifications} />
          </div>
          <div className="flex items-center justify-between p-3 bg-slate-900/40 rounded-xl border border-slate-800/30 hover:border-slate-700/50 transition-colors">
            <div className="flex items-center gap-3">
              <MessageSquare size={16} className="text-slate-400" />
              <div>
                <div className="text-sm text-slate-200">Slack Integration</div>
                <div className="text-[10px] text-slate-500 font-mono">Post alerts to #security-ops channel</div>
              </div>
            </div>
            <Toggle enabled={slackIntegration} onChange={setSlackIntegration} />
          </div>
          <div className="flex items-center justify-between p-3 bg-slate-900/40 rounded-xl border border-slate-800/30 hover:border-slate-700/50 transition-colors">
            <div className="flex items-center gap-3">
              <AlertTriangle size={16} className="text-slate-400" />
              <div>
                <div className="text-sm text-slate-200">Critical Alerts Only</div>
                <div className="text-[10px] text-slate-500 font-mono">Only notify for CRITICAL and HIGH risk events</div>
              </div>
            </div>
            <Toggle enabled={criticalOnly} onChange={setCriticalOnly} />
          </div>
        </div>
      </motion.div>

      {/* API Configuration */}
      <motion.div variants={item} className="glass-panel p-6 rounded-2xl relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-cyber-purple via-cyber-blue to-cyber-purple" />
        <h3 className="font-semibold text-sm text-slate-200 flex items-center gap-2 border-b border-slate-800/50 pb-3 mb-5">
          <Key size={16} className="text-cyber-purple" />
          <span className="uppercase tracking-widest">API Configuration</span>
        </h3>
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] text-slate-500 font-mono uppercase tracking-widest">Groq API Key (Llama 3.1)</label>
            <div className="relative">
              <input
                type={showApiKey ? 'text' : 'password'}
                value={groqApiKey}
                onChange={(e) => setGroqApiKey(e.target.value)}
                className="w-full bg-slate-900/80 border border-slate-700/50 p-2.5 pr-10 rounded-xl text-sm text-slate-200 outline-none focus:border-cyber-purple transition-all font-mono"
              />
              <button
                onClick={() => setShowApiKey(!showApiKey)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
              >
                {showApiKey ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>
            </div>
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] text-slate-500 font-mono uppercase tracking-widest">Backend URL</label>
            <div className="flex gap-3">
              <input
                type="text"
                value={backendUrl}
                onChange={(e) => setBackendUrl(e.target.value)}
                className="flex-1 bg-slate-900/80 border border-slate-700/50 p-2.5 rounded-xl text-sm text-slate-200 outline-none focus:border-cyber-purple transition-all font-mono"
              />
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleTestConnection}
                disabled={connectionStatus === 'testing'}
                className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 border border-slate-600/50 px-4 py-2 rounded-xl text-xs font-medium transition-all disabled:opacity-50"
              >
                {connectionStatus === 'testing' ? (
                  <><RefreshCw size={12} className="animate-spin" /> Testing...</>
                ) : connectionStatus === 'success' ? (
                  <><Check size={12} className="text-cyber-emerald" /> Connected</>
                ) : connectionStatus === 'error' ? (
                  <><AlertTriangle size={12} className="text-cyber-red" /> Failed</>
                ) : (
                  <><Wifi size={12} /> Test Connection</>
                )}
              </motion.button>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Appearance */}
      <motion.div variants={item} className="glass-panel p-6 rounded-2xl relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-cyber-blue via-cyber-emerald to-cyber-blue" />
        <h3 className="font-semibold text-sm text-slate-200 flex items-center gap-2 border-b border-slate-800/50 pb-3 mb-5">
          <Palette size={16} className="text-cyber-emerald" />
          <span className="uppercase tracking-widest">Appearance</span>
        </h3>
        <div className="flex flex-col gap-5">
          {/* Theme */}
          <div>
            <label className="text-[10px] text-slate-500 font-mono uppercase tracking-widest mb-3 block">Theme</label>
            <div className="flex gap-3">
              <button
                onClick={() => setTheme('dark')}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-medium transition-all ${
                  theme === 'dark' ? 'bg-cyber-blue/10 border-cyber-blue/50 text-cyber-blue' : 'bg-slate-900/60 border-slate-700/50 text-slate-400 hover:border-slate-600'
                }`}
              >
                <Moon size={14} /> Dark Mode
              </button>
              <button
                onClick={() => setTheme('light')}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-medium transition-all ${
                  theme === 'light' ? 'bg-cyber-blue/10 border-cyber-blue/50 text-cyber-blue' : 'bg-slate-900/60 border-slate-700/50 text-slate-400 hover:border-slate-600'
                }`}
              >
                <Sun size={14} /> Light Mode
              </button>
            </div>
          </div>
          {/* Accent Color */}
          <div>
            <label className="text-[10px] text-slate-500 font-mono uppercase tracking-widest mb-3 block">Accent Color</label>
            <div className="flex gap-3">
              {accentColors.map(c => (
                <button
                  key={c.id}
                  onClick={() => setAccentColor(c.id)}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm transition-all ${
                    accentColor === c.id ? 'border-opacity-80 bg-opacity-20' : 'border-slate-700/50 hover:border-slate-600'
                  }`}
                  style={{
                    borderColor: accentColor === c.id ? c.color : undefined,
                    backgroundColor: accentColor === c.id ? `${c.color}15` : undefined,
                    color: accentColor === c.id ? c.color : '#94a3b8'
                  }}
                >
                  <div className="w-4 h-4 rounded-full border-2" style={{ backgroundColor: c.color, borderColor: c.color }} />
                  {c.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Security Settings */}
      <motion.div variants={item} className="glass-panel p-6 rounded-2xl relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-cyber-emerald via-cyber-blue to-cyber-emerald" />
        <h3 className="font-semibold text-sm text-slate-200 flex items-center gap-2 border-b border-slate-800/50 pb-3 mb-5">
          <Shield size={16} className="text-cyber-emerald" />
          <span className="uppercase tracking-widest">Security</span>
        </h3>
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between p-3 bg-slate-900/40 rounded-xl border border-slate-800/30">
            <div className="flex items-center gap-3">
              <Shield size={16} className="text-slate-400" />
              <div>
                <div className="text-sm text-slate-200">Two-Factor Authentication</div>
                <div className="text-[10px] text-slate-500 font-mono">Require OTP for every login</div>
              </div>
            </div>
            <Toggle enabled={twoFAEnabled} onChange={setTwoFAEnabled} />
          </div>
          <div className="flex items-center justify-between p-3 bg-slate-900/40 rounded-xl border border-slate-800/30">
            <div className="flex items-center gap-3">
              <Clock size={16} className="text-slate-400" />
              <div>
                <div className="text-sm text-slate-200">Session Timeout</div>
                <div className="text-[10px] text-slate-500 font-mono">Auto-logout after inactivity</div>
              </div>
            </div>
            <select
              value={sessionTimeout}
              onChange={(e) => setSessionTimeout(e.target.value)}
              className="bg-slate-900/80 border border-slate-700/50 p-2 px-3 rounded-lg text-xs text-slate-200 outline-none focus:border-cyber-blue transition-all appearance-none font-mono"
            >
              <option value="15">15 minutes</option>
              <option value="30">30 minutes</option>
              <option value="60">1 hour</option>
              <option value="120">2 hours</option>
              <option value="never">Never</option>
            </select>
          </div>

          {/* Login History */}
          <div className="mt-2">
            <div className="text-[10px] text-slate-500 font-mono uppercase tracking-widest mb-3">Recent Login History</div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-[10px] text-slate-500 font-mono uppercase tracking-widest">
                    <th className="text-left pb-2 pr-4">Time</th>
                    <th className="text-left pb-2 pr-4">IP Address</th>
                    <th className="text-left pb-2 pr-4">Location</th>
                    <th className="text-right pb-2">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {loginHistory.map((entry, i) => (
                    <tr key={i} className="border-t border-slate-800/50">
                      <td className="py-2 pr-4 font-mono text-xs text-slate-400">{entry.time}</td>
                      <td className="py-2 pr-4 font-mono text-xs text-slate-400">{entry.ip}</td>
                      <td className="py-2 pr-4 text-xs text-slate-300">{entry.location}</td>
                      <td className="py-2 text-right">
                        <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${
                          entry.status === 'Active' ? 'text-cyber-emerald bg-cyber-emerald/10' : 'text-slate-500 bg-slate-800'
                        }`}>
                          {entry.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </motion.div>

      {/* System Info */}
      <motion.div variants={item} className="glass-panel p-6 rounded-2xl relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-slate-700 via-slate-500 to-slate-700" />
        <h3 className="font-semibold text-sm text-slate-200 flex items-center gap-2 border-b border-slate-800/50 pb-3 mb-5">
          <Info size={16} className="text-slate-400" />
          <span className="uppercase tracking-widest">System Information</span>
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-3 bg-slate-900/40 rounded-xl border border-slate-800/30">
            <div className="text-[10px] text-slate-500 font-mono uppercase tracking-widest mb-1">Version</div>
            <div className="text-sm font-mono text-slate-200">v2.0.4</div>
          </div>
          <div className="p-3 bg-slate-900/40 rounded-xl border border-slate-800/30">
            <div className="text-[10px] text-slate-500 font-mono uppercase tracking-widest mb-1">Uptime</div>
            <div className="text-sm font-mono text-cyber-emerald">14d 6h 32m</div>
          </div>
          <div className="p-3 bg-slate-900/40 rounded-xl border border-slate-800/30">
            <div className="text-[10px] text-slate-500 font-mono uppercase tracking-widest mb-1">Last Sync</div>
            <div className="text-sm font-mono text-slate-200">2 min ago</div>
          </div>
          <div className="p-3 bg-slate-900/40 rounded-xl border border-slate-800/30">
            <div className="text-[10px] text-slate-500 font-mono uppercase tracking-widest mb-1">Environment</div>
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-cyber-emerald animate-pulse" />
              <span className="text-sm font-mono text-cyber-emerald">Production</span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Danger Zone */}
      <motion.div variants={item} className="glass-panel p-6 rounded-2xl relative overflow-hidden border border-cyber-red/20">
        <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-cyber-red via-cyber-orange to-cyber-red" />
        <h3 className="font-semibold text-sm text-cyber-red flex items-center gap-2 border-b border-cyber-red/20 pb-3 mb-5">
          <AlertTriangle size={16} />
          <span className="uppercase tracking-widest">Danger Zone</span>
        </h3>
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between p-4 bg-cyber-red/5 rounded-xl border border-cyber-red/20">
            <div>
              <div className="text-sm text-slate-200 font-medium">Reset All Simulations</div>
              <div className="text-[10px] text-slate-500 font-mono">Clear all simulation history and reset GMIS scores</div>
            </div>
            {!showResetConfirm ? (
              <button
                onClick={() => setShowResetConfirm(true)}
                className="flex items-center gap-2 bg-cyber-red/10 hover:bg-cyber-red/20 border border-cyber-red/30 text-cyber-red px-4 py-2 rounded-xl text-xs font-medium transition-all"
              >
                <Trash2 size={12} /> Reset
              </button>
            ) : (
              <div className="flex gap-2">
                <button
                  onClick={() => setShowResetConfirm(false)}
                  className="px-3 py-2 text-xs text-slate-400 hover:text-slate-200 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => setShowResetConfirm(false)}
                  className="flex items-center gap-1 bg-cyber-red hover:bg-red-600 text-white px-4 py-2 rounded-xl text-xs font-bold transition-all"
                >
                  <AlertTriangle size={12} /> Confirm Reset
                </button>
              </div>
            )}
          </div>
          <div className="flex items-center justify-between p-4 bg-cyber-red/5 rounded-xl border border-cyber-red/20">
            <div>
              <div className="text-sm text-slate-200 font-medium">Clear Audit Logs</div>
              <div className="text-[10px] text-slate-500 font-mono">Permanently delete all audit trail entries</div>
            </div>
            {!showClearConfirm ? (
              <button
                onClick={() => setShowClearConfirm(true)}
                className="flex items-center gap-2 bg-cyber-red/10 hover:bg-cyber-red/20 border border-cyber-red/30 text-cyber-red px-4 py-2 rounded-xl text-xs font-medium transition-all"
              >
                <Trash2 size={12} /> Clear
              </button>
            ) : (
              <div className="flex gap-2">
                <button
                  onClick={() => setShowClearConfirm(false)}
                  className="px-3 py-2 text-xs text-slate-400 hover:text-slate-200 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => setShowClearConfirm(false)}
                  className="flex items-center gap-1 bg-cyber-red hover:bg-red-600 text-white px-4 py-2 rounded-xl text-xs font-bold transition-all"
                >
                  <AlertTriangle size={12} /> Confirm Clear
                </button>
              </div>
            )}
          </div>
          <div className="flex items-center justify-between p-4 bg-cyber-red/5 rounded-xl border border-cyber-red/20">
            <div>
              <div className="text-sm text-slate-200 font-medium">Logout</div>
              <div className="text-[10px] text-slate-500 font-mono">End current session and return to login screen</div>
            </div>
            <button
              onClick={onLogout}
              className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 border border-slate-600/50 text-slate-300 px-4 py-2 rounded-xl text-xs font-medium transition-all"
            >
              <LogOut size={12} /> Logout
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};
