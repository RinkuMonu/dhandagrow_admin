'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  ShieldCheck,
  Lock,
  Mail,
  Eye,
  EyeOff,
  AlertCircle,
  KeyRound,
  CheckCircle2,
  Cpu,
  ArrowRight,
  ShieldAlert
} from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const demoMode = process.env.NODE_ENV !== 'production';
  const [email, setEmail] = useState(demoMode ? 'admin@dhandagrow.com' : '');
  const [password, setPassword] = useState(demoMode ? 'DhandaGrow@2026!' : '');
  const [otpCode, setOtpCode] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [requires2FA, setRequires2FA] = useState(false);
  const [remainingAttempts, setRemainingAttempts] = useState<number | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          password,
          otpCode: requires2FA ? otpCode : undefined,
          rememberMe
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Authentication failed');
        if (data.remainingAttempts !== undefined) {
          setRemainingAttempts(data.remainingAttempts);
        }
        setLoading(false);
        return;
      }

      if (data.requires2FA) {
        setRequires2FA(true);
        setLoading(false);
        return;
      }

      // Success! Redirect to dashboard
      router.push('/dashboard');
      router.refresh();
    } catch {
      setError('Network communication failed. Please verify server connection.');
      setLoading(false);
    }
  };

  const fillDemoCredentials = () => {
    setEmail('admin@dhandagrow.com');
    setPassword('DhandaGrow@2026!');
    setError(null);
  };

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center p-4 sm:p-6 overflow-hidden bg-[#070709]">
      {/* Dynamic Background Glows */}
      <div className="absolute top-[-15%] left-[-10%] w-[500px] h-[500px] rounded-full bg-gradient-to-br from-[#fc9a5d]/20 to-[#f0449b]/15 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-15%] right-[-10%] w-[550px] h-[550px] rounded-full bg-gradient-to-tl from-[#7d36fa]/25 to-[#be32ff]/15 blur-[140px] pointer-events-none" />
      <div className="absolute inset-0 bg-[radial-gradient(#ffffff0a_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none opacity-40" />

      <div className="relative z-10 w-full max-w-[480px]">
        {/* Header Branding */}
        <div className="flex flex-col items-center text-center mb-8">
          <div className="flex items-center gap-3 mb-3">
            <div className="relative h-11 w-36 flex items-center justify-center bg-white/5 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/10 shadow-lg">
              <Image
                src="/images/dhandagrow .png"
                alt="DhandaGrow"
                width={120}
                height={32}
                className="h-7 w-auto object-contain"
                priority
              />
            </div>
            <span className="px-2.5 py-1 text-xs font-semibold rounded-md bg-[#fc9a5d]/15 text-[#fc9a5d] border border-[#fc9a5d]/30 tracking-wide uppercase">
              Admin Shield
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            Enterprise Command Center
          </h1>
          <p className="text-sm text-slate-400 mt-1.5 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            Bank-grade End-to-End Encrypted Session
          </p>
        </div>

        {/* Card Container */}
        <div className="glass-card p-6 sm:p-8 relative overflow-hidden">
          {/* Top highlight bar */}
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-[#fc9a5d] via-[#f0449b] to-[#7d36fa]" />

          {error && (
            <div className="mb-5 p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm flex items-start gap-2.5 animate-in fade-in duration-200">
              <AlertCircle className="w-5 h-5 shrink-0 text-red-400 mt-0.5" />
              <div className="flex-1">
                <span className="font-semibold block">Authentication Warning</span>
                {error}
                {remainingAttempts !== null && remainingAttempts <= 3 && (
                  <span className="block mt-1 font-mono text-xs text-amber-300">
                    Remaining attempts before temporary IP lockout: {remainingAttempts}
                  </span>
                )}
              </div>
            </div>
          )}

          {!requires2FA ? (
            <form onSubmit={handleLogin} className="space-y-4">
              {/* Email Field */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                  Administrator Email
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    placeholder="admin@dhandagrow.com"
                    className="glass-input w-full pl-10 pr-4 py-2.5 rounded-xl text-sm placeholder:text-slate-500"
                  />
                </div>
              </div>

              {/* Password Field */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
                    Security Passcode
                  </label>
                    {demoMode && <button
                    type="button"
                    onClick={fillDemoCredentials}
                    className="text-xs text-[#fc9a5d] hover:text-[#fc9a5d]/80 transition-colors underline font-medium"
                  >
                    Use Demo Credentials
                  </button>}
                </div>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    placeholder="••••••••••••"
                    className="glass-input w-full pl-10 pr-10 py-2.5 rounded-xl text-sm placeholder:text-slate-500 font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Remember Me */}
              <div className="flex items-center justify-between pt-1">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 rounded bg-slate-900 border-slate-700 text-[#fc9a5d] focus:ring-[#fc9a5d] focus:ring-offset-0 cursor-pointer accent-[#fc9a5d]"
                  />
                  <span className="text-xs text-slate-300">Keep session active (7 days)</span>
                </label>
                <span className="text-xs text-slate-500 font-mono flex items-center gap-1">
                  <Cpu className="w-3 h-3 text-[#fc9a5d]" /> Edge Shield
                </span>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full mt-3 py-3 px-4 rounded-xl font-semibold text-sm text-black bg-gradient-to-r from-[#fc9a5d] via-[#f0449b] to-[#be32ff] hover:opacity-95 active:scale-[0.99] transition-all shadow-lg shadow-[#fc9a5d]/20 flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <span>Authenticate & Access Dashboard</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          ) : (
            /* 2FA Verification View */
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="text-center py-2">
                <div className="w-12 h-12 rounded-full bg-[#7d36fa]/20 border border-[#7d36fa]/40 flex items-center justify-center mx-auto mb-3">
                  <KeyRound className="w-6 h-6 text-[#be32ff]" />
                </div>
                <h3 className="text-lg font-bold text-white">Two-Factor Authentication</h3>
                <p className="text-xs text-slate-400 mt-1 max-w-xs mx-auto">
                  High security enabled. Enter the 6-digit verification code. (Demo passcode:{' '}
                  <span className="text-emerald-400 font-mono font-bold">654321</span>)
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5 text-center">
                  6-Digit OTP Security Code
                </label>
                <input
                  type="text"
                  maxLength={6}
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                  autoFocus
                  required
                  placeholder="654321"
                  className="glass-input w-full py-3 text-center tracking-[0.5em] text-2xl font-mono rounded-xl font-bold placeholder:text-slate-600"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setRequires2FA(false)}
                  className="w-1/3 py-2.5 rounded-xl border border-white/10 text-xs font-medium text-slate-300 hover:bg-white/5 transition"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={loading || otpCode.length < 6}
                  className="w-2/3 py-2.5 rounded-xl font-semibold text-xs text-black bg-[#fc9a5d] hover:bg-[#fc9a5d]/90 transition shadow-lg shadow-[#fc9a5d]/20 disabled:opacity-50 flex items-center justify-center gap-1.5"
                >
                  {loading ? (
                    <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      Verify Security Token
                    </>
                  )}
                </button>
              </div>
            </form>
          )}

          {/* Quick Demo Credentials Footer */}
          {process.env.NODE_ENV !== 'production' && (
          <div className="mt-6 pt-5 border-t border-white/10 text-xs text-slate-400 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-slate-500 font-mono">Demo Admin:</span>
              <span className="font-mono text-slate-300 select-all">admin@dhandagrow.com</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500 font-mono">Passcode:</span>
              <span className="font-mono text-slate-300 select-all">DhandaGrow@2026!</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500 font-mono">Demo 2FA OTP:</span>
              <span className="font-mono text-emerald-400 font-bold select-all">654321</span>
            </div>
          </div>
          )}
        </div>

        {/* Security Features Badges */}
        <div className="mt-6 grid grid-cols-3 gap-2 text-center">
          <div className="p-2.5 rounded-xl bg-white/[0.02] border border-white/5 flex flex-col items-center">
            <ShieldCheck className="w-4 h-4 text-emerald-400 mb-1" />
            <span className="text-[10px] text-slate-400 font-medium">HttpOnly Cookie</span>
          </div>
          <div className="p-2.5 rounded-xl bg-white/[0.02] border border-white/5 flex flex-col items-center">
            <Lock className="w-4 h-4 text-amber-400 mb-1" />
            <span className="text-[10px] text-slate-400 font-medium">Bcrypt + JWT</span>
          </div>
          <div className="p-2.5 rounded-xl bg-white/[0.02] border border-white/5 flex flex-col items-center">
            <ShieldAlert className="w-4 h-4 text-[#fc9a5d] mb-1" />
            <span className="text-[10px] text-slate-400 font-medium">Rate Limiting</span>
          </div>
        </div>

        {/* Footer info */}
        <p className="text-center text-[11px] text-slate-500 mt-6">
          &copy; 2026 DhandaGrow Technologies Private Limited. All security events are logged with IP & timestamp.
        </p>
      </div>
    </div>
  );
}
