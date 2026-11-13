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
  Cpu,
  Sparkles,
  Server,
  Zap,
  Activity
} from 'lucide-react';
import { AdminUser } from '@/lib/types';

export default function SystemSettingsPage() {
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [smsOtpGateway, setSmsOtpGateway] = useState('Msg91 India');
  const [aiRateLimit, setAiRateLimit] = useState(60);
  const [admins, setAdmins] = useState<AdminUser[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // SU AI Backend Status & Diagnostics
  const [backendData, setBackendData] = useState<any>(null);
  const [testingBackend, setTestingBackend] = useState(false);
  const [testResult, setTestResult] = useState<any>(null);

  const fetchBackendStatus = () => {
    fetch('/api/admin/backend-status')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => setBackendData(data))
      .catch(() => setBackendData(null));
  };

  useEffect(() => {
    fetch('/api/admin/security')
      .then((r) => (r.ok ? r.json() : { admins: [] }))
      .then((data) => setAdmins(data.admins || []));

    fetchBackendStatus();
  }, []);

  const handleTestAi = async () => {
    setTestingBackend(true);
    setTestResult(null);
    try {
      const res = await fetch('/api/admin/backend-status', { method: 'POST' });
      const data = await res.json();
      setTestResult(data.testResult);
      setToastMessage('SU AI Backend connectivity test executed');
    } catch (err: any) {
      setTestResult({ success: false, error: err.message });
      setToastMessage('Test failed to complete');
    } finally {
      setTestingBackend(false);
      setTimeout(() => setToastMessage(null), 3500);
    }
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    setToastMessage('Preferences saved successfully');
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleExportBackup = () => {
    const backupData = {
      timestamp: new Date().toISOString(),
      version: '2.4.0',
      backendConnected: backendData?.health?.connected || false,
      backendUrl: backendData?.health?.url || 'http://127.0.0.1:8000'
    };
    const jsonStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(backupData, null, 2));
    const a = document.createElement('a');
    a.setAttribute('href', jsonStr);
    a.setAttribute('download', `dhandagrow-backup-config-${Date.now()}.json`);
    document.body.appendChild(a);
    a.click();
    a.remove();
    setToastMessage('System backup config downloaded');
    setTimeout(() => setToastMessage(null), 3000);
  };

  const isConnected = backendData?.health?.connected;

  return (
    <div className="space-y-6">
      {/* Toast */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 p-4 rounded-2xl bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2.5 shadow-2xl backdrop-blur-xl animate-in fade-in slide-in-from-bottom-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span className="font-semibold">{toastMessage}</span>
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
              System & Backend Settings
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Manage SU AI backend endpoints, rate limits, OTP providers and administrative access
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={fetchBackendStatus}
            className="px-3.5 py-2 rounded-xl text-xs font-medium text-slate-200 bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 transition flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5 text-purple-400" />
            <span>Refresh Backend</span>
          </button>
          <button
            onClick={handleExportBackup}
            className="px-3.5 py-2 rounded-xl text-xs font-semibold text-white bg-[#7d36fa] hover:bg-[#6c2ee0] shadow-md transition flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Config</span>
          </button>
        </div>
      </div>

      {/* SU AI Backend Integration Status Card */}
      <div className="bg-[#081226] p-6 rounded-2xl border border-white/10 shadow-lg shadow-black/20 relative overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center border ${
              isConnected
                ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400'
                : 'bg-amber-500/15 border-amber-500/30 text-amber-400'
            }`}>
              <Server className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-medium text-white">SU AI Backend (FastAPI)</h2>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border flex items-center gap-1 ${
                  isConnected
                    ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                    : 'bg-amber-500/15 text-amber-400 border-amber-500/30'
                }`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${isConnected ? 'bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.8)]' : 'bg-amber-400'}`} />
                  {isConnected ? 'ONLINE & CONNECTED' : 'STANDBY / RETRYING'}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Target endpoint: <code className="font-mono text-purple-300">{backendData?.health?.url || 'http://127.0.0.1:8000'}</code>
              </p>
            </div>
          </div>

          <button
            onClick={handleTestAi}
            disabled={testingBackend}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 shadow-md shadow-purple-950/40 transition flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {testingBackend ? (
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Zap className="w-3.5 h-3.5 text-amber-300" />
            )}
            <span>{testingBackend ? 'Testing Connection...' : 'Test AI Gateway'}</span>
          </button>
        </div>

        {/* Live Diagnostics Metrics Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-5">
          <div className="p-3.5 rounded-xl bg-[#0b162c] border border-white/[0.06]">
            <span className="text-[10px] uppercase font-semibold text-slate-400 block tracking-wider">Gateway Latency</span>
            <div className="text-lg font-bold font-mono text-emerald-400 mt-1">
              {backendData?.health?.latencyMs !== undefined ? `${backendData.health.latencyMs} ms` : '—'}
            </div>
            <span className="text-[10px] text-slate-500">Local loopback ping</span>
          </div>

          <div className="p-3.5 rounded-xl bg-[#0b162c] border border-white/[0.06]">
            <span className="text-[10px] uppercase font-semibold text-slate-400 block tracking-wider">API Version</span>
            <div className="text-lg font-bold font-mono text-white mt-1">
              {backendData?.health?.version || 'v1.0.0'}
            </div>
            <span className="text-[10px] text-slate-500">{backendData?.health?.title || 'Dhanda Grow API'}</span>
          </div>

          <div className="p-3.5 rounded-xl bg-[#0b162c] border border-white/[0.06]">
            <span className="text-[10px] uppercase font-semibold text-slate-400 block tracking-wider">Active Endpoints</span>
            <div className="text-lg font-bold font-mono text-purple-300 mt-1">
              {backendData?.health?.totalEndpoints || 39} Available
            </div>
            <span className="text-[10px] text-slate-500">FastAPI OpenAPI Spec</span>
          </div>

          <div className="p-3.5 rounded-xl bg-[#0b162c] border border-white/[0.06]">
            <span className="text-[10px] uppercase font-semibold text-slate-400 block tracking-wider">Default AI Model</span>
            <div className="text-lg font-bold font-mono text-cyan-300 mt-1">
              {backendData?.aiConfig?.text_model || 'gpt-4.1-mini'}
            </div>
            <span className="text-[10px] text-slate-500">OpenAI Provider</span>
          </div>
        </div>

        {/* Test Result Display if ran */}
        {testResult && (
          <div className={`mt-4 p-3.5 rounded-xl text-xs border ${
            testResult.success
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200'
              : 'bg-amber-500/10 border-amber-500/30 text-amber-200'
          }`}>
            <div className="flex items-center justify-between font-semibold mb-1">
              <span>AI Gateway Test: {testResult.success ? 'Success' : 'Check Details'}</span>
              <span className="font-mono text-[11px]">{testResult.latency_ms ? `${testResult.latency_ms} ms` : ''}</span>
            </div>
            <p className="font-mono text-[11px] opacity-90">
              {testResult.response ? `Response: "${testResult.response}"` : testResult.error || testResult.status}
            </p>
          </div>
        )}
      </div>

      {/* Main Settings Form Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Core Preferences Form */}
        <form onSubmit={handleSaveSettings} className="lg:col-span-7 bg-[#081226] p-6 rounded-2xl border border-white/10 shadow-lg shadow-black/20 space-y-5">
          <div className="flex items-center gap-2 pb-3 border-b border-white/10">
            <Sliders className="w-5 h-5 text-purple-400" />
            <h2 className="text-base font-medium text-white">General Platform Preferences</h2>
          </div>

          {/* Maintenance Mode Toggle */}
          <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#0b162c] border border-white/[0.06]">
            <div>
              <span className="text-xs font-semibold text-white block">Maintenance Lock</span>
              <span className="text-[11px] text-slate-400">Suspend public merchant signups while maintenance is underway</span>
            </div>
            <button
              type="button"
              onClick={() => setMaintenanceMode(!maintenanceMode)}
              className={`w-12 h-6 flex items-center rounded-full p-1 cursor-pointer transition-colors ${
                maintenanceMode ? 'bg-[#7d36fa]' : 'bg-slate-700'
              }`}
            >
              <div
                className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                  maintenanceMode ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* Email Alerts Toggle */}
          <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#0b162c] border border-white/[0.06]">
            <div>
              <span className="text-xs font-semibold text-white block">High-Priority Security Alerts</span>
              <span className="text-[11px] text-slate-400">Receive dispatch emails when rate-limits or brute-force locks fire</span>
            </div>
            <button
              type="button"
              onClick={() => setEmailAlerts(!emailAlerts)}
              className={`w-12 h-6 flex items-center rounded-full p-1 cursor-pointer transition-colors ${
                emailAlerts ? 'bg-emerald-500' : 'bg-slate-700'
              }`}
            >
              <div
                className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                  emailAlerts ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* SMS / OTP Gateway Selection */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
              2FA SMS Gateway Provider
            </label>
            <select
              value={smsOtpGateway}
              onChange={(e) => setSmsOtpGateway(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-[#0b162c] border border-white/10 text-slate-200 focus:outline-none focus:border-purple-500 transition"
            >
              <option value="Msg91 India">Msg91 India (Primary High-Deliverability)</option>
              <option value="Twilio Global">Twilio Global</option>
              <option value="Fast2SMS">Fast2SMS (Direct DLT Route)</option>
            </select>
          </div>

          {/* AI Rate Limit */}
          <div>
            <div className="flex justify-between text-xs mb-1.5">
              <span className="font-semibold text-slate-300">Default AI Rate Limit per Merchant</span>
              <span className="text-purple-400 font-mono font-bold">{aiRateLimit} req / min</span>
            </div>
            <input
              type="range"
              min={10}
              max={150}
              value={aiRateLimit}
              onChange={(e) => setAiRateLimit(Number(e.target.value))}
              className="w-full accent-purple-500 cursor-pointer"
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl font-semibold text-xs text-white bg-[#7d36fa] hover:bg-[#6c2ee0] shadow-md shadow-purple-950/40 transition cursor-pointer"
            >
              Save System Preferences
            </button>
          </div>
        </form>

        {/* Admin Team & Roles */}
        <div className="lg:col-span-5 bg-[#081226] p-6 rounded-2xl border border-white/10 shadow-lg shadow-black/20 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 pb-3 border-b border-white/10 mb-4">
              <Users className="w-5 h-5 text-emerald-400" />
              <h2 className="text-base font-medium text-white">Administrator Roster & Roles</h2>
            </div>

            <div className="space-y-3">
              {admins.map((adm) => (
                <div
                  key={adm.id}
                  className="p-3 rounded-xl bg-[#0b162c] border border-white/[0.06] flex items-center justify-between"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30 flex items-center justify-center text-xs font-bold">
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
                        ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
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
              Super Admins have full access to billing, user deletion, SU AI backend configurations, and security audit keys. Marketing Managers can manage campaigns and content CMS.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
