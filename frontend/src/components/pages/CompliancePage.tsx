import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShieldCheck, ShieldAlert, ChevronDown, ChevronRight, CheckCircle2,
  XCircle, Clock, AlertTriangle, BookOpen, Scale, FileText,
  ArrowRight, Gavel, Lock, Eye, Users, Bell, Server
} from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

// Compliance score data
const complianceScoreData = [
  { name: 'Compliant', value: 74 },
  { name: 'In Progress', value: 15 },
  { name: 'Non-Compliant', value: 11 },
];
const SCORE_COLORS = ['#00ff9d', '#ff9933', '#ff3366'];

// Regulatory frameworks
const frameworks = [
  {
    id: 'cert-in',
    name: 'CERT-In Directions 2022',
    icon: <ShieldAlert size={20} />,
    color: 'cyber-red',
    description: 'Indian Computer Emergency Response Team — mandatory incident reporting and cybersecurity measures for government and critical sector organizations.',
    rules: [
      { id: 'CI-01', title: '6-Hour Incident Reporting', desc: 'Report cybersecurity incidents to CERT-In within 6 hours of noticing them. This includes data breaches, ransomware, unauthorized access, and DDoS attacks.', status: 'compliant' as const },
      { id: 'CI-02', title: 'Log Retention (180 Days)', desc: 'Maintain ICT system logs for a rolling period of 180 days within Indian jurisdiction. Logs must be provided to CERT-In upon request.', status: 'compliant' as const },
      { id: 'CI-03', title: 'NTP Synchronization', desc: 'All ICT systems must synchronize with NTP servers of NIC or NPL, or with NTP servers traceable to them.', status: 'compliant' as const },
      { id: 'CI-04', title: 'KYC for VPN/VPS Providers', desc: 'VPN providers, data centres, and cloud providers must register and maintain subscriber KYC data for 5 years.', status: 'in-progress' as const },
      { id: 'CI-05', title: 'Virtual Asset Service Providers', desc: 'Maintain all transaction records including KYC, IP addresses, and timestamps for a minimum of 5 years.', status: 'non-compliant' as const },
      { id: 'CI-06', title: 'Point of Contact Designation', desc: 'Designate a Point of Contact (PoC) to interface with CERT-In. PoC must be available 24/7.', status: 'compliant' as const },
    ]
  },
  {
    id: 'dpdp',
    name: 'Digital Personal Data Protection Act 2023',
    icon: <Lock size={20} />,
    color: 'cyber-blue',
    description: 'India\'s comprehensive data protection law governing the processing of digital personal data. Establishes rights of data principals and obligations of data fiduciaries.',
    rules: [
      { id: 'DP-01', title: 'Lawful Purpose & Consent', desc: 'Personal data must be processed only for a lawful purpose with explicit, free, informed, and unambiguous consent from the Data Principal.', status: 'compliant' as const },
      { id: 'DP-02', title: 'Purpose Limitation', desc: 'Data must be used solely for the purpose for which consent was obtained. No secondary usage without separate consent.', status: 'compliant' as const },
      { id: 'DP-03', title: 'Data Minimization', desc: 'Only collect personal data that is necessary and relevant for the specified purpose. No excessive data collection.', status: 'in-progress' as const },
      { id: 'DP-04', title: 'Right to Erasure', desc: 'Data Principals have the right to request erasure of their personal data. Must be actioned within 30 days.', status: 'compliant' as const },
      { id: 'DP-05', title: 'Data Breach Notification', desc: 'Notify the Data Protection Board of India and affected Data Principals about any personal data breach without undue delay.', status: 'compliant' as const },
      { id: 'DP-06', title: 'Children\'s Data Protection', desc: 'Verifiable parental consent required before processing data of individuals under 18. No behavioral monitoring of children.', status: 'non-compliant' as const },
      { id: 'DP-07', title: 'Data Fiduciary Obligations', desc: 'Implement reasonable security safeguards. Appoint a Data Protection Officer for Significant Data Fiduciaries.', status: 'in-progress' as const },
    ]
  },
  {
    id: 'it-act',
    name: 'Information Technology Act 2000',
    icon: <Scale size={20} />,
    color: 'cyber-purple',
    description: 'India\'s primary legislation governing electronic governance and cybercrime. Key sections cover data security negligence, hacking, and government interception powers.',
    rules: [
      { id: 'IT-43A', title: 'Section 43A — Body Corporate Data Protection', desc: 'Bodies possessing sensitive personal data must implement and maintain reasonable security practices. Compensation liability for negligence.', status: 'compliant' as const },
      { id: 'IT-66', title: 'Section 66 — Computer Related Offences', desc: 'Dishonestly or fraudulently performing any act with a computer resource is punishable with imprisonment up to 3 years or fine up to ₹5 lakhs.', status: 'compliant' as const },
      { id: 'IT-69A', title: 'Section 69A — Blocking Powers', desc: 'Government may direct any agency to block public access to information on computer resources in the interest of sovereignty, security, or public order.', status: 'compliant' as const },
      { id: 'IT-72A', title: 'Section 72A — Breach of Confidentiality', desc: 'Disclosure of personal information in breach of lawful contract is punishable with imprisonment up to 3 years or fine up to ₹5 lakhs.', status: 'in-progress' as const },
    ]
  },
  {
    id: 'nciipc',
    name: 'NCIIPC Guidelines',
    icon: <Server size={20} />,
    color: 'cyber-orange',
    description: 'National Critical Information Infrastructure Protection Centre — responsible for protecting Critical Information Infrastructure (CII) of India from cyber threats.',
    rules: [
      { id: 'NC-01', title: 'CII Asset Identification', desc: 'Identify and classify all assets that form part of Critical Information Infrastructure. Maintain an updated asset registry.', status: 'compliant' as const },
      { id: 'NC-02', title: 'Vulnerability Assessment', desc: 'Conduct periodic vulnerability assessments and penetration testing of CII systems. Report findings to NCIIPC.', status: 'compliant' as const },
      { id: 'NC-03', title: 'Incident Response Plan', desc: 'Maintain a documented incident response plan specific to CII. Conduct regular drills and tabletop exercises.', status: 'in-progress' as const },
      { id: 'NC-04', title: 'Supply Chain Security', desc: 'Verify and audit the security posture of third-party vendors and suppliers with access to CII systems.', status: 'non-compliant' as const },
    ]
  },
];

// Incident response steps
const irSteps = [
  { step: 1, title: 'Detect', icon: <Eye size={18} />, color: 'cyber-blue', desc: 'Identify the security incident through SIEM alerts, IDS/IPS notifications, or user reports. Classify the incident severity.', time: '0-15 min' },
  { step: 2, title: 'Contain', icon: <ShieldAlert size={18} />, color: 'cyber-orange', desc: 'Isolate affected systems to prevent lateral movement. Implement network segmentation and block malicious IPs.', time: '15-60 min' },
  { step: 3, title: 'Eradicate', icon: <XCircle size={18} />, color: 'cyber-red', desc: 'Remove the threat from all affected systems. Patch vulnerabilities, remove malware, and reset compromised credentials.', time: '1-24 hrs' },
  { step: 4, title: 'Recover', icon: <CheckCircle2 size={18} />, color: 'cyber-emerald', desc: 'Restore systems from clean backups. Verify system integrity. Gradually return to normal operations with enhanced monitoring.', time: '24-72 hrs' },
  { step: 5, title: 'Report', icon: <FileText size={18} />, color: 'cyber-purple', desc: 'File mandatory CERT-In incident report within 6 hours. Notify DPDP Board if personal data affected. Document lessons learned.', time: 'Within 6 hrs' },
];

// Audit history
const auditHistory = [
  { date: '2026-07-10', type: 'Quarterly Audit', status: 'passed', score: 92 },
  { date: '2026-06-15', type: 'CERT-In Compliance Check', status: 'passed', score: 88 },
  { date: '2026-05-20', type: 'DPDP Act Assessment', status: 'warning', score: 75 },
  { date: '2026-04-12', type: 'Penetration Test', status: 'passed', score: 95 },
  { date: '2026-03-01', type: 'Annual Security Audit', status: 'passed', score: 90 },
];

export const CompliancePage = () => {
  const [expandedFramework, setExpandedFramework] = useState<string | null>('cert-in');

  const container = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.08 } }
  };
  const item = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'compliant': return <CheckCircle2 size={14} className="text-cyber-emerald" />;
      case 'in-progress': return <Clock size={14} className="text-cyber-orange" />;
      case 'non-compliant': return <XCircle size={14} className="text-cyber-red" />;
      default: return null;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'compliant': return 'text-cyber-emerald bg-cyber-emerald/10 border-cyber-emerald/30';
      case 'in-progress': return 'text-cyber-orange bg-cyber-orange/10 border-cyber-orange/30';
      case 'non-compliant': return 'text-cyber-red bg-cyber-red/10 border-cyber-red/30';
      default: return '';
    }
  };

  // Count statuses across all frameworks
  const allRules = frameworks.flatMap(f => f.rules);
  const compliantCount = allRules.filter(r => r.status === 'compliant').length;
  const inProgressCount = allRules.filter(r => r.status === 'in-progress').length;
  const nonCompliantCount = allRules.filter(r => r.status === 'non-compliant').length;

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="flex flex-col gap-6">
      {/* Top Summary Row */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Compliance Score Pie */}
        <motion.div variants={item} className="glass-panel p-6 rounded-2xl relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-cyber-emerald via-cyber-blue to-cyber-emerald" />
          <h3 className="font-semibold text-sm text-slate-200 flex items-center gap-2 border-b border-slate-800/50 pb-3 mb-4">
            <ShieldCheck size={16} className="text-cyber-emerald" />
            <span className="uppercase tracking-widest">Overall Compliance Score</span>
          </h3>
          <div className="h-[180px] flex items-center justify-center relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={complianceScoreData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={80}
                  paddingAngle={3}
                  dataKey="value"
                  stroke="none"
                >
                  {complianceScoreData.map((_entry, index) => (
                    <Cell key={`cell-${index}`} fill={SCORE_COLORS[index % SCORE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0a1122', border: '1px solid #1e293b', borderRadius: '8px',
                    color: '#f8fafc', fontSize: '12px', fontFamily: 'monospace'
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            {/* Center text */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                <div className="text-3xl font-bold text-cyber-emerald">{complianceScoreData[0].value}%</div>
                <div className="text-[10px] text-slate-500 font-mono uppercase tracking-widest">Compliant</div>
              </div>
            </div>
          </div>
          <div className="flex justify-center gap-4 mt-3">
            {complianceScoreData.map((entry, i) => (
              <div key={i} className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: SCORE_COLORS[i] }} />
                <span className="text-[10px] text-slate-400 font-mono">{entry.name}</span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Status Counters */}
        <motion.div variants={item} className="glass-panel p-6 rounded-2xl relative overflow-hidden flex flex-col gap-4">
          <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-cyber-blue via-cyber-purple to-cyber-blue" />
          <h3 className="font-semibold text-sm text-slate-200 flex items-center gap-2 border-b border-slate-800/50 pb-3">
            <BookOpen size={16} className="text-cyber-blue" />
            <span className="uppercase tracking-widest">Rule Status Summary</span>
          </h3>
          <div className="flex flex-col gap-3 flex-1 justify-center">
            <div className="flex items-center justify-between p-3 bg-cyber-emerald/5 border border-cyber-emerald/20 rounded-xl">
              <div className="flex items-center gap-2">
                <CheckCircle2 size={16} className="text-cyber-emerald" />
                <span className="text-sm text-slate-300">Compliant</span>
              </div>
              <span className="text-lg font-bold text-cyber-emerald font-mono">{compliantCount}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-cyber-orange/5 border border-cyber-orange/20 rounded-xl">
              <div className="flex items-center gap-2">
                <Clock size={16} className="text-cyber-orange" />
                <span className="text-sm text-slate-300">In Progress</span>
              </div>
              <span className="text-lg font-bold text-cyber-orange font-mono">{inProgressCount}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-cyber-red/5 border border-cyber-red/20 rounded-xl">
              <div className="flex items-center gap-2">
                <XCircle size={16} className="text-cyber-red" />
                <span className="text-sm text-slate-300">Non-Compliant</span>
              </div>
              <span className="text-lg font-bold text-cyber-red font-mono">{nonCompliantCount}</span>
            </div>
          </div>
        </motion.div>

        {/* Key Regulatory Penalties */}
        <motion.div variants={item} className="glass-panel p-6 rounded-2xl relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-cyber-red via-cyber-orange to-cyber-red" />
          <h3 className="font-semibold text-sm text-slate-200 flex items-center gap-2 border-b border-slate-800/50 pb-3 mb-4">
            <Gavel size={16} className="text-cyber-red" />
            <span className="uppercase tracking-widest">Penalty Framework</span>
          </h3>
          <div className="flex flex-col gap-3">
            <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-700/50">
              <div className="text-[10px] text-slate-500 font-mono uppercase tracking-widest mb-1">DPDP Act — Non-Compliance</div>
              <div className="text-lg font-bold text-cyber-red">₹250 Crore</div>
              <div className="text-[10px] text-slate-400 mt-1">Maximum penalty per violation</div>
            </div>
            <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-700/50">
              <div className="text-[10px] text-slate-500 font-mono uppercase tracking-widest mb-1">IT Act — Section 43A</div>
              <div className="text-lg font-bold text-cyber-orange">₹5 Crore</div>
              <div className="text-[10px] text-slate-400 mt-1">Compensation for data negligence</div>
            </div>
            <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-700/50">
              <div className="text-[10px] text-slate-500 font-mono uppercase tracking-widest mb-1">CERT-In — Late Reporting</div>
              <div className="text-lg font-bold text-cyber-orange">Prosecution</div>
              <div className="text-[10px] text-slate-400 mt-1">Criminal liability for non-compliance</div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Incident Response Playbook */}
      <motion.div variants={item} className="glass-panel p-6 rounded-2xl relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-cyber-blue via-cyber-emerald via-cyber-orange via-cyber-red to-cyber-purple" />
        <h3 className="font-semibold text-sm text-slate-200 flex items-center gap-2 border-b border-slate-800/50 pb-3 mb-5">
          <AlertTriangle size={16} className="text-cyber-orange" />
          <span className="uppercase tracking-widest">Incident Response Playbook</span>
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          {irSteps.map((s, i) => (
            <div key={i} className="relative">
              <div className={`p-4 bg-slate-900/60 rounded-xl border border-${s.color}/30 flex flex-col gap-3 h-full`}>
                <div className="flex items-center gap-2">
                  <div className={`p-1.5 bg-${s.color}/20 rounded-lg text-${s.color}`}>{s.icon}</div>
                  <div>
                    <div className="text-[10px] text-slate-500 font-mono">STEP {s.step}</div>
                    <div className="text-sm font-bold text-slate-200">{s.title}</div>
                  </div>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed flex-1">{s.desc}</p>
                <div className={`text-[10px] font-mono text-${s.color} bg-${s.color}/10 px-2 py-1 rounded border border-${s.color}/20 text-center`}>
                  {s.time}
                </div>
              </div>
              {i < irSteps.length - 1 && (
                <div className="hidden md:flex absolute top-1/2 -right-3 -translate-y-1/2 z-10 text-slate-600">
                  <ArrowRight size={14} />
                </div>
              )}
            </div>
          ))}
        </div>
      </motion.div>

      {/* Regulatory Frameworks Accordion */}
      <motion.div variants={item} className="glass-panel p-6 rounded-2xl relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-cyber-purple via-cyber-blue to-cyber-purple" />
        <h3 className="font-semibold text-sm text-slate-200 flex items-center gap-2 border-b border-slate-800/50 pb-3 mb-4">
          <Scale size={16} className="text-cyber-purple" />
          <span className="uppercase tracking-widest">Regulatory Framework Compliance Checklist</span>
        </h3>
        <div className="flex flex-col gap-3">
          {frameworks.map((fw) => (
            <div key={fw.id} className="border border-slate-800/50 rounded-xl overflow-hidden">
              {/* Framework Header */}
              <button
                onClick={() => setExpandedFramework(expandedFramework === fw.id ? null : fw.id)}
                className={`w-full flex items-center gap-3 p-4 text-left transition-all hover:bg-slate-800/30 ${expandedFramework === fw.id ? 'bg-slate-800/20' : ''}`}
              >
                <div className={`p-2 bg-${fw.color}/20 rounded-lg text-${fw.color}`}>{fw.icon}</div>
                <div className="flex-1">
                  <div className="text-sm font-semibold text-slate-200">{fw.name}</div>
                  <div className="text-[10px] text-slate-500 mt-0.5">{fw.description.substring(0, 100)}...</div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1">
                    <CheckCircle2 size={12} className="text-cyber-emerald" />
                    <span className="text-xs text-slate-400 font-mono">{fw.rules.filter(r => r.status === 'compliant').length}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock size={12} className="text-cyber-orange" />
                    <span className="text-xs text-slate-400 font-mono">{fw.rules.filter(r => r.status === 'in-progress').length}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <XCircle size={12} className="text-cyber-red" />
                    <span className="text-xs text-slate-400 font-mono">{fw.rules.filter(r => r.status === 'non-compliant').length}</span>
                  </div>
                  {expandedFramework === fw.id ? <ChevronDown size={16} className="text-slate-400" /> : <ChevronRight size={16} className="text-slate-400" />}
                </div>
              </button>

              {/* Rules List */}
              <AnimatePresence>
                {expandedFramework === fw.id && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="overflow-hidden"
                  >
                    <div className="px-4 pb-4 flex flex-col gap-2">
                      <p className="text-xs text-slate-400 leading-relaxed mb-2 p-3 bg-slate-900/40 rounded-lg border border-slate-800/30">
                        {fw.description}
                      </p>
                      {fw.rules.map((rule) => (
                        <div key={rule.id} className="flex items-start gap-3 p-3 bg-slate-900/40 rounded-lg border border-slate-800/30 hover:border-slate-700/50 transition-colors">
                          {getStatusIcon(rule.status)}
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="text-[10px] font-mono text-slate-500 bg-slate-950 px-1.5 py-0.5 rounded">{rule.id}</span>
                              <span className="text-sm font-medium text-slate-200">{rule.title}</span>
                            </div>
                            <p className="text-xs text-slate-400 leading-relaxed">{rule.desc}</p>
                          </div>
                          <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border shrink-0 uppercase ${getStatusBadge(rule.status)}`}>
                            {rule.status.replace('-', ' ')}
                          </span>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Audit History */}
      <motion.div variants={item} className="glass-panel p-6 rounded-2xl relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-cyber-emerald via-cyber-blue to-cyber-emerald" />
        <h3 className="font-semibold text-sm text-slate-200 flex items-center gap-2 border-b border-slate-800/50 pb-3 mb-4">
          <FileText size={16} className="text-cyber-blue" />
          <span className="uppercase tracking-widest">Audit History</span>
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-[10px] text-slate-500 font-mono uppercase tracking-widest">
                <th className="text-left pb-3 pr-4">Date</th>
                <th className="text-left pb-3 pr-4">Audit Type</th>
                <th className="text-left pb-3 pr-4">Status</th>
                <th className="text-right pb-3">Score</th>
              </tr>
            </thead>
            <tbody>
              {auditHistory.map((audit, i) => (
                <tr key={i} className="border-t border-slate-800/50 hover:bg-slate-800/20 transition-colors">
                  <td className="py-3 pr-4 font-mono text-xs text-slate-400">{audit.date}</td>
                  <td className="py-3 pr-4 text-xs text-slate-300">{audit.type}</td>
                  <td className="py-3 pr-4">
                    <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border uppercase ${
                      audit.status === 'passed' ? 'text-cyber-emerald bg-cyber-emerald/10 border-cyber-emerald/30' :
                      'text-cyber-orange bg-cyber-orange/10 border-cyber-orange/30'
                    }`}>
                      {audit.status}
                    </span>
                  </td>
                  <td className="py-3 text-right">
                    <span className={`font-bold font-mono ${audit.score >= 90 ? 'text-cyber-emerald' : audit.score >= 80 ? 'text-cyber-blue' : 'text-cyber-orange'}`}>
                      {audit.score}%
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>
    </motion.div>
  );
};
