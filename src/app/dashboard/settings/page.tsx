'use client';

import React, { useState, useEffect } from 'react';
import {
  Settings,
  Bell,
  Database,
  Globe,
  Sliders,
  CheckCircle2,
  Users,
  Shield,
  Download,
  AlertTriangle,
  RefreshCw,
  Cpu
} from 'lucide-react';
import { AdminUser } from '@/lib/types';

export default function SystemSettingsPage() {
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [smsOtpGateway, setSmsOtpGateway] = useState('Msg91 India');
  const [aiRateLimit, setAiRateLimit] = useState(60);
  const [admins, setAdmins] = useState<AdminUser[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/admin/security')
      .then((r) => (r.ok ? r.json() : { admins: [] }))
      .then((data) => setAdmins(data.admins || []));
  }, []);

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    setToastMessage('System configurations updated successfully');
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleExportBackup = () => {
    const backupData = {
      timestamp: new Date().toISOString(),
      version: '2.4.0',
      mode: 'demo-metadata-only',
      dataIncluded: false
    };
    const jsonStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(backupData, null, 2));
    const a = document.createElement('a');
    a.setAttribute('href', jsonStr);
    a.setAttribute('download', `dhandagrow-demo-backup-metadata-${Date.now()}.json`);
    document.body.appendChild(a);
    a.click();
    a.remove();
    setToastMessage('Demo backup metadata downloaded');
    setTimeout(() => setToastMessage(null), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Toast */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 p-4 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-semibold shadow-2xl flex items-center gap-2 animate-in slide-in-from-bottom-4">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/40 flex items-center justify-center shrink-0 text-purple-400 shadow-sm shadow-purple-950/20">
            <Settings className="w-5 h-5 text-purple-400" />
          </div>
          <div>
            <h1 className="text-xl md:text-2xl font-bold text-white tracking-tight">
              System & Infrastructure Settings
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Global environment controls, admin team roles, API limits & maintenance modes
            </p>
          </div>
        </div>

        <button
          onClick={handleExportBackup}
          className="px-3.5 py-2 rounded-xl text-xs font-medium text-slate-300 bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 transition flex items-center gap-1.5 self-start sm:self-auto"
        >
          <Download className="w-4 h-4" />
          <span>Download Backup Metadata</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Core Settings Form */}
        <form onSubmit={handleSaveSettings} className="lg:col-span-7 glass-card p-6 space-y-6">
          <div className="flex items-center gap-2 pb-3 border-b border-white/10">
            <Sliders className="w-5 h-5 text-[#fc9a5d]" />
            <h2 className="text-base font-bold text-white">General Platform Controls</h2>
          </div>

          {/* Maintenance Mode */}
          <div className="flex items-center justify-between p-4 rounded-xl bg-white/[0.02] border border-white/5">
            <div>
              <span className="text-xs font-bold text-white block">Platform Maintenance Mode</span>
              <span className="text-[11px] text-slate-400">
                When enabled, non-admin visitors on dhandagrow.com see a maintenance notice.
              </span>
            </div>
            <button
              type="button"
              onClick={() => setMaintenanceMode(!maintenanceMode)}
              className={`w-12 h-6 flex items-center rounded-full p-1 transition duration-300 ${
                maintenanceMode ? 'bg-[#fc9a5d]' : 'bg-white/10'
              }`}
            >
              <div
                className={`bg-white w-4 h-4 rounded-full shadow-md transform transition duration-300 ${
                  maintenanceMode ? 'translate-x-6' : ''
                }`}
              />
            </button>
          </div>

          {/* Email Alerts */}
          <div className="flex items-center justify-between p-4 rounded-xl bg-white/[0.02] border border-white/5">
            <div>
              <span className="text-xs font-bold text-white block">Instant Security & Anomaly Alerts</span>
              <span className="text-[11px] text-slate-400">
                Sends automated email notifications on failed logins and high rate-limit spikes.
              </span>
            </div>
            <button
              type="button"
              onClick={() => setEmailAlerts(!emailAlerts)}
              className={`w-12 h-6 flex items-center rounded-full p-1 transition duration-300 ${
                emailAlerts ? 'bg-emerald-500' : 'bg-white/10'
              }`}
            >
              <div
                className={`bg-white w-4 h-4 rounded-full shadow-md transform transition duration-300 ${
                  emailAlerts ? 'translate-x-6' : ''
                }`}
              />
            </button>
          </div>

          {/* SMS / OTP Provider */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Indian SMS / WhatsApp OTP Gateway
            </label>
            <select
              value={smsOtpGateway}
              onChange={(e) => setSmsOtpGateway(e.target.value)}
              className="glass-input w-full px-3 py-2 rounded-xl text-xs text-slate-200"
            >
              <option value="Msg91 India">Msg91 India (Primary High-Deliverability)</option>
              <option value="Twilio Global">Twilio Global</option>
              <option value="Fast2SMS">Fast2SMS (Direct DLT Route)</option>
            </select>
          </div>

          {/* AI Rate Limit */}
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="font-semibold text-slate-300">Default AI Rate Limit per Merchant</span>
              <span className="text-[#fc9a5d] font-mono font-bold">{aiRateLimit} req / min</span>
            </div>
            <input
              type="range"
              min={10}
              max={150}
              value={aiRateLimit}
              onChange={(e) => setAiRateLimit(Number(e.target.value))}
              className="w-full accent-[#fc9a5d] cursor-pointer"
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl font-semibold text-xs text-black bg-[#fc9a5d] hover:bg-[#fc9a5d]/90 shadow-md transition"
            >
              Save System Preferences
            </button>
          </div>
        </form>

        {/* Admin Team & Roles */}
        <div className="lg:col-span-5 glass-card p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 pb-3 border-b border-white/10 mb-4">
              <Users className="w-5 h-5 text-emerald-400" />
              <h2 className="text-base font-bold text-white">Administrator Roster & Roles</h2>
            </div>

            <div className="space-y-3">
              {admins.map((adm) => (
                <div
                  key={adm.id}
                  className="p-3 rounded-xl bg-white/[0.02] border border-white/5 flex items-center justify-between"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-slate-800 border border-white/10 flex items-center justify-center text-xs font-bold text-white">
                      {adm.name.charAt(0)}
                    </div>
                    <div>
                      <span className="text-xs font-semibold text-white block">{adm.name}</span>
                      <span className="text-[10px] text-slate-400 font-mono">{adm.email}</span>
                    </div>
                  </div>

                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                      adm.role === 'SUPER_ADMIN'
                        ? 'bg-[#fc9a5d]/20 text-[#fc9a5d] border border-[#fc9a5d]/30'
                        : 'bg-white/10 text-slate-300'
                    }`}
                  >
                    {adm.role}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-white/10 text-xs text-slate-400">
            <span className="font-semibold text-white block mb-1">Role Permissions Policy</span>
            <p className="text-[11px] leading-relaxed">
              Super Admins have full access to billing, user deletion, and security audit keys. Marketing Managers can manage campaigns and content CMS.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

