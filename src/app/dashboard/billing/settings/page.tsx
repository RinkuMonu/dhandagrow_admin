'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Settings,
  CreditCard,
  Key,
  ShieldCheck,
  CheckCircle2,
  Save,
  Globe,
  RefreshCw,
  Lock
} from 'lucide-react';

const SIGNATURE_GRADIENT = 'linear-gradient(90deg, #fc9a5d 0%, #f0449b 33%, #be32ff 66%, #7d36fa 100%)';

export default function PaymentSettingsPage() {
  const [appId, setAppId] = useState('CF_APP_PROD_8910283');
  const [secretKey, setSecretKey] = useState('cf_sec_live_9812908310928301928');
  const [webhookUrl, setWebhookUrl] = useState('https://api.dhandagrow.com/v1/webhooks/cashfree');
  const [retryAttempts, setRetryAttempts] = useState(3);
  const [gstin, setGstin] = useState('24AAACD1234F1Z8');
  const [sacCode, setSacCode] = useState('998314');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setToastMessage('Payment gateway & AutoPay settings saved successfully.');
    setTimeout(() => setToastMessage(null), 3000);
  };

  return (
    <div className="min-h-screen bg-transparent text-slate-900 dark:text-slate-100 pt-2 sm:pt-3 lg:pt-3 px-1 sm:px-3 lg:px-4 pb-14 font-normal space-y-5 min-w-0">
      
      {/* Toast */}
      {toastMessage && (
        <div className="fixed bottom-4 left-4 right-4 sm:left-auto sm:bottom-6 sm:right-6 z-50 flex items-center gap-3 px-4 py-2.5 sm:px-5 sm:py-3 rounded-2xl bg-white dark:bg-[#081226] border border-purple-500/80 shadow-[0_0_25px_rgba(125,54,250,0.4)] text-slate-900 dark:text-white text-xs font-normal animate-in slide-in-from-bottom duration-300">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span className="break-words">{toastMessage}</span>
        </div>
      )}

      {/* Breadcrumb */}
      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
        <Link href="/dashboard/billing" className="hover:text-purple-700 dark:hover:text-purple-300 transition">Payment &amp; Billing</Link>
        <span>›</span>
        <span className="text-slate-900 dark:text-white font-medium">Payment Settings</span>
      </div>

      {/* Header */}
      <div>
        <h1 className="text-xl sm:text-3xl text-slate-900 dark:text-white font-bold tracking-tight break-words">Payment &amp; Gateway Settings</h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Configure Cashfree API credentials, Webhook signatures, AutoPay policies, and Tax parameters.</p>
      </div>

      <form onSubmit={handleSave} className="space-y-5 sm:space-y-6 max-w-4xl 2xl:max-w-5xl">
        {/* Cashfree Credentials Card */}
        <div className="bg-white dark:bg-[#0c152b] border border-purple-500/30 p-4 sm:p-6 rounded-2xl space-y-4 shadow-[0_0_20px_rgba(125,54,250,0.1)]">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-200/80 dark:border-white/10">
            <Key className="w-4 h-4 text-purple-600 dark:text-purple-400" />
            <h2 className="text-base text-slate-900 dark:text-white font-semibold">Cashfree Payment Gateway API Keys</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-slate-700 dark:text-slate-300 mb-1">Cashfree App ID (Client ID)</label>
              <input
                type="text"
                value={appId}
                onChange={(e) => setAppId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#081226] border border-slate-200/80 dark:border-white/10 text-slate-900 dark:text-white text-xs font-mono focus:outline-none focus:border-purple-500"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-700 dark:text-slate-300 mb-1">Secret Key (HMAC SHA-256)</label>
              <input
                type="password"
                value={secretKey}
                onChange={(e) => setSecretKey(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#081226] border border-slate-200/80 dark:border-white/10 text-slate-900 dark:text-white text-xs font-mono focus:outline-none focus:border-purple-500"
              />
            </div>
          </div>
        </div>

        {/* Webhooks & AutoPay Card */}
        <div className="bg-white dark:bg-[#0c152b] border border-purple-500/30 p-4 sm:p-6 rounded-2xl space-y-4 shadow-[0_0_20px_rgba(125,54,250,0.1)]">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-200/80 dark:border-white/10">
            <RefreshCw className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <h2 className="text-base text-slate-900 dark:text-white font-semibold">Webhook Dispatcher &amp; AutoPay Retry Logic</h2>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs text-slate-700 dark:text-slate-300 mb-1">Production Webhook URL</label>
              <input
                type="text"
                value={webhookUrl}
                onChange={(e) => setWebhookUrl(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#081226] border border-slate-200/80 dark:border-white/10 text-slate-900 dark:text-white text-xs font-mono focus:outline-none focus:border-purple-500"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-700 dark:text-slate-300 mb-1">Failed Recurring Debit Auto-Retries (Max)</label>
              <input
                type="number"
                min={1}
                max={5}
                value={retryAttempts}
                onChange={(e) => setRetryAttempts(Number(e.target.value))}
                className="w-full sm:w-48 px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#081226] border border-slate-200/80 dark:border-white/10 text-slate-900 dark:text-white text-xs font-mono focus:outline-none focus:border-purple-500"
              />
            </div>
          </div>
        </div>

        {/* GST Billing Profile */}
        <div className="bg-white dark:bg-[#0c152b] border border-purple-500/30 p-4 sm:p-6 rounded-2xl space-y-4 shadow-[0_0_20px_rgba(125,54,250,0.1)]">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-200/80 dark:border-white/10">
            <ShieldCheck className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            <h2 className="text-base text-slate-900 dark:text-white font-semibold">Tax &amp; GST Compliance Profile</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-slate-700 dark:text-slate-300 mb-1">Company GSTIN</label>
              <input
                type="text"
                value={gstin}
                onChange={(e) => setGstin(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#081226] border border-slate-200/80 dark:border-white/10 text-slate-900 dark:text-white text-xs font-mono focus:outline-none focus:border-purple-500"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-700 dark:text-slate-300 mb-1">HSN / SAC Code</label>
              <input
                type="text"
                value={sacCode}
                onChange={(e) => setSacCode(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#081226] border border-slate-200/80 dark:border-white/10 text-slate-900 dark:text-white text-xs font-mono focus:outline-none focus:border-purple-500"
              />
            </div>
          </div>
        </div>

        <button
          type="submit"
          style={{ background: SIGNATURE_GRADIENT }}
          className="w-full sm:w-auto justify-center px-6 py-3 rounded-2xl text-white text-xs font-semibold shadow-xl shadow-purple-600/30 flex items-center gap-2 cursor-pointer transition hover:scale-[1.02]"
        >
          <Save className="w-4 h-4" />
          <span>Save Payment Settings</span>
        </button>
      </form>

    </div>
  );
}
