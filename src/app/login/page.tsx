'use client';

import React, { useState, useRef } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  Lock,
  Mail,
  Eye,
  EyeOff,
  AlertCircle,
  KeyRound,
  CheckCircle2,
  Cpu,
  ArrowRight,
  Check,
  Zap,
  ArrowLeft
} from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();

  // Form states
  const [email, setEmail] = useState('admin@dhandagrow.com');
  const [password, setPassword] = useState('DhandaGrow@2026!');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [capsLockActive, setCapsLockActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [autoFilledToast, setAutoFilledToast] = useState(false);

  // 2FA state
  const [requires2FA, setRequires2FA] = useState(false);
  const [otpDigits, setOtpDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [remainingAttempts, setRemainingAttempts] = useState<number | null>(null);
  const otpInputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Check caps lock
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    setCapsLockActive(e.getModifierState('CapsLock'));
  };

  const handleKeyUp = (e: React.KeyboardEvent<HTMLInputElement>) => {
    setCapsLockActive(e.getModifierState('CapsLock'));
  };

  // Fill demo credentials
  const fillDemoCredentials = () => {
    setEmail('admin@dhandagrow.com');
    setPassword('DhandaGrow@2026!');
    setError(null);
    setAutoFilledToast(true);
    setTimeout(() => setAutoFilledToast(false), 2200);
  };

  // Fill demo OTP
  const fillDemoOTP = () => {
    setOtpDigits(['6', '5', '4', '3', '2', '1']);
    setError(null);
    otpInputRefs.current[5]?.focus();
  };

  // OTP change handler
  const handleOtpChange = (index: number, value: string) => {
    const cleaned = value.replace(/\D/g, '');
    if (!cleaned && value !== '') return;

    const newDigits = [...otpDigits];
    newDigits[index] = cleaned.slice(-1);
    setOtpDigits(newDigits);

    if (cleaned && index < 5) {
      otpInputRefs.current[index + 1]?.focus();
    }
  };

  // OTP backspace
  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpInputRefs.current[index - 1]?.focus();
    }
  };

  // OTP paste
  const handleOtpPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!pastedData) return;

    const newDigits = [...otpDigits];
    for (let i = 0; i < 6; i++) {
      newDigits[i] = pastedData[i] || '';
    }
    setOtpDigits(newDigits);

    const nextIndex = Math.min(pastedData.length, 5);
    otpInputRefs.current[nextIndex]?.focus();
  };

  // Submit login
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const fullOtp = otpDigits.join('');

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          password,
          otpCode: requires2FA ? fullOtp : undefined,
          rememberMe
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Authentication failed. Please verify credentials.');
        if (data.remainingAttempts !== undefined) {
          setRemainingAttempts(data.remainingAttempts);
        }
        setLoading(false);
        return;
      }

      if (data.requires2FA) {
        setRequires2FA(true);
        setLoading(false);
        setTimeout(() => {
          otpInputRefs.current[0]?.focus();
        }, 100);
        return;
      }

      router.push('/dashboard');
      router.refresh();
    } catch {
      setError('Network communication failed. Please verify server connection.');
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center p-4 bg-[#081226] overflow-hidden">
      {/* Subtle Ambient Background Orbs */}
      <div className="absolute top-1/4 left-1/3 w-[500px] h-[500px] rounded-full bg-[#fc9a5d]/10 blur-[140px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/3 w-[500px] h-[500px] rounded-full bg-[#7d36fa]/15 blur-[150px] pointer-events-none" />

      {/* Centered Login Card */}
      <div className="relative z-10 w-full max-w-[460px] bg-[#0c1629]/95 border border-white/10 hover:border-white/15 rounded-3xl p-6 sm:p-8 shadow-[0_20px_60px_rgba(0,0,0,0.6)] backdrop-blur-2xl transition-all">
        {/* Official Brand Logo */}
        <div className="flex flex-col items-center justify-center mb-6">
          <div className="relative w-36 h-20 sm:w-40 sm:h-22 flex items-center justify-center">
            <Image
              src="/images/dhandagrow-logo.png"
              alt="DhandaGrow AI"
              width={160}
              height={98}
              className="w-auto h-full object-contain drop-shadow-[0_8px_24px_rgba(240,68,155,0.25)] transition-transform hover:scale-105"
              priority
            />
          </div>
        </div>

        {/* Autofill Notification Toast */}
        {autoFilledToast && (
          <div className="mb-4 py-2 px-3.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2 animate-in fade-in duration-200">
            <Check className="w-4 h-4 text-emerald-400" />
            <span className="font-medium">Demo credentials loaded!</span>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="mb-4 p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs flex items-start gap-2.5 animate-in fade-in duration-200">
            <AlertCircle className="w-4 h-4 shrink-0 text-red-400 mt-0.5" />
            <div className="flex-1">
              <span>{error}</span>
              {remainingAttempts !== null && remainingAttempts <= 3 && (
                <span className="block mt-1.5 font-mono text-[11px] text-amber-300 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20 inline-block">
                  Remaining attempts: {remainingAttempts}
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
              <div className="relative group">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-[#fc9a5d] transition-colors" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="admin@dhandagrow.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl text-sm bg-[#081226] border border-white/10 text-white placeholder:text-slate-500 focus:outline-none focus:border-[#fc9a5d] focus:ring-1 focus:ring-[#fc9a5d] transition-all"
                />
              </div>
            </div>

            {/* Password Field */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Security Passcode
                </label>
                <button
                  type="button"
                  onClick={fillDemoCredentials}
                  className="inline-flex items-center gap-1 text-xs text-[#fc9a5d] hover:text-[#fc9a5d]/80 transition-colors font-medium cursor-pointer"
                >
                  <Zap className="w-3 h-3" />
                  <span>Use Demo Credentials</span>
                </button>
              </div>
              <div className="relative group">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-[#fc9a5d] transition-colors" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onKeyDown={handleKeyDown}
                  onKeyUp={handleKeyUp}
                  required
                  placeholder="••••••••••••••"
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl text-sm bg-[#081226] border border-white/10 text-white placeholder:text-slate-500 font-mono focus:outline-none focus:border-[#fc9a5d] focus:ring-1 focus:ring-[#fc9a5d] transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
                  tabIndex={-1}
                  title={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              {capsLockActive && (
                <div className="mt-1.5 flex items-center gap-1.5 text-xs text-amber-400">
                  <AlertCircle className="w-3.5 h-3.5" />
                  <span>Caps Lock is ON</span>
                </div>
              )}
            </div>

            {/* Remember Me & Edge Shield */}
            <div className="flex items-center justify-between pt-1">
              <label className="flex items-center gap-2 cursor-pointer select-none group">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded bg-[#081226] border-slate-700 text-[#fc9a5d] focus:ring-0 cursor-pointer accent-[#fc9a5d]"
                />
                <span className="text-xs text-slate-300 group-hover:text-white transition-colors">
                  Keep session active (7 days)
                </span>
              </label>
              <span className="text-xs text-slate-400 font-mono flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-white/[0.03] border border-white/5">
                <Cpu className="w-3 h-3 text-[#fc9a5d]" /> Edge Shield
              </span>
            </div>

            {/* Submit Button with Exact 4-color gradient */}
            <button
              type="submit"
              disabled={loading}
              style={{
                background: 'linear-gradient(90deg, #fc9a5d 0%, #f0449b 33%, #be32ff 66%, #7d36fa 100%)'
              }}
              className="w-full mt-3 py-3 px-5 rounded-xl font-bold text-sm text-white hover:brightness-105 active:scale-[0.99] transition-all shadow-[0_4px_25px_rgba(240,68,155,0.35)] hover:shadow-[0_6px_30px_rgba(240,68,155,0.5)] flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer group"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <span>Authenticate & Access Dashboard</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </form>
        ) : (
          /* 2FA Verification View */
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="text-center py-1">
              <div className="w-12 h-12 rounded-xl bg-white/[0.05] border border-white/10 flex items-center justify-center mx-auto mb-2">
                <KeyRound className="w-6 h-6 text-[#fc9a5d]" />
              </div>
              <h3 className="text-base font-bold text-white">Two-Factor Authentication</h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Enter the 6-digit verification code.
              </p>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Security Code
                </label>
                <button
                  type="button"
                  onClick={fillDemoOTP}
                  className="text-xs text-[#fc9a5d] hover:text-[#fc9a5d]/80 font-medium cursor-pointer"
                >
                  ⚡ Auto-Fill (654321)
                </button>
              </div>

              <div className="grid grid-cols-6 gap-2" onPaste={handleOtpPaste}>
                {otpDigits.map((digit, index) => (
                  <input
                    key={index}
                    ref={(el) => {
                      otpInputRefs.current[index] = el;
                    }}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleOtpChange(index, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(index, e)}
                    className="h-11 text-center text-lg font-mono font-bold rounded-xl bg-[#081226] border border-white/10 text-white focus:outline-none focus:border-[#fc9a5d] focus:ring-1 focus:ring-[#fc9a5d] transition-all"
                  />
                ))}
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setRequires2FA(false);
                  setError(null);
                }}
                className="w-1/3 py-2.5 rounded-xl border border-white/10 text-xs font-semibold text-slate-300 hover:bg-white/5 transition flex items-center justify-center gap-1 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>
              <button
                type="submit"
                disabled={loading || otpDigits.join('').length < 6}
                style={{
                  background: 'linear-gradient(90deg, #fc9a5d 0%, #f0449b 33%, #be32ff 66%, #7d36fa 100%)'
                }}
                className="w-2/3 py-2.5 rounded-xl font-bold text-xs text-white hover:brightness-105 transition shadow-lg disabled:opacity-50 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                {loading ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Verify Code</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
