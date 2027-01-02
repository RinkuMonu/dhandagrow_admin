'use client';

import React, { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  Lock,
  Mail,
  Eye,
  EyeOff,
  AlertCircle,
  Cpu,
  ArrowRight,
} from 'lucide-react';
import { useTheme } from '@/components/ThemeProvider';
import { ThemeToggle } from '@/components/ThemeToggle';

export default function LoginPage() {
  const router = useRouter();
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  // Form states — initialize empty to avoid hydration mismatch
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [requires2FA, setRequires2FA] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [capsLockActive, setCapsLockActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Background Interactive Canvas Animation
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const colors = ['#fc9a5d', '#f0449b', '#be32ff', '#7d36fa', '#38bdf8'];
    const count = Math.min(Math.floor((width * height) / 18000), 55);

    const particles: {
      x: number;
      y: number;
      vx: number;
      vy: number;
      radius: number;
      color: string;
      alpha: number;
    }[] = [];

    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5,
        radius: Math.random() * 1.8 + 1,
        color: colors[Math.floor(Math.random() * colors.length)],
        alpha: Math.random() * 0.5 + 0.3,
      });
    }

    const mouse = { x: -9999, y: -9999, radius: 150 };

    const handleMouseMove = (e: MouseEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };

    const handleMouseLeave = () => {
      mouse.x = -9999;
      mouse.y = -9999;
    };

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('mouseleave', handleMouseLeave);

    const render = () => {
      animId = requestAnimationFrame(render);
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0) {
          p.x = 0;
          p.vx *= -1;
        } else if (p.x > width) {
          p.x = width;
          p.vx *= -1;
        }

        if (p.y < 0) {
          p.y = 0;
          p.vy *= -1;
        } else if (p.y > height) {
          p.y = height;
          p.vy *= -1;
        }

        // Mouse interaction
        const mdx = p.x - mouse.x;
        const mdy = p.y - mouse.y;
        const mdist = Math.hypot(mdx, mdy);
        if (mdist < mouse.radius && mdist > 0) {
          const force = (1 - mdist / mouse.radius) * 1.5;
          p.x += (mdx / mdist) * force;
          p.y += (mdy / mdist) * force;
        }

        ctx.save();
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.alpha;
        ctx.shadowBlur = 8;
        ctx.shadowColor = p.color;
        ctx.fill();
        ctx.restore();

        // Connect nearby particles
        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const dx = p.x - p2.x;
          const dy = p.y - p2.y;
          const dist = Math.hypot(dx, dy);

          if (dist < 105) {
            ctx.save();
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = p.color;
            ctx.globalAlpha = (1 - dist / 105) * 0.18;
            ctx.lineWidth = 0.8;
            ctx.stroke();
            ctx.restore();
          }
        }
      }
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, []);

  // Check caps lock
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    setCapsLockActive(e.getModifierState('CapsLock'));
  };

  const handleKeyUp = (e: React.KeyboardEvent<HTMLInputElement>) => {
    setCapsLockActive(e.getModifierState('CapsLock'));
  };


  // Submit login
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
          ...(requires2FA && otpCode ? { otpCode } : {}),
          rememberMe
        }),
      });

      const data = await res.json();

      if (data?.requires2FA && !data.success) {
        setRequires2FA(true);
        setError(res.ok ? null : (data.error || 'Invalid verification code.'));
        setLoading(false);
        return;
      }

      if (!res.ok || !data.success) {
        setError(data.error || data.message || 'Authentication failed. Please verify credentials.');
        setLoading(false);
        return;
      }


      // Immediate direct navigation to dashboard with refreshed auth cookie
      window.location.href = '/dashboard';
    } catch {
      setError('Network communication failed. Please verify server connection.');
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center p-3 sm:p-4 bg-[#f4f7fb] dark:bg-[#081226] overflow-hidden transition-colors duration-200">
      {/* Top-right Theme Toggle */}
      <ThemeToggle className="fixed top-4 right-4 z-30" />

      {/* 1. Fluid Floating Aurora Glow Blobs (Vivid Brand Palette Animations) */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Blob 1: Sunset Amber / Orange (#fc9a5d) */}
        <div
          className="absolute -top-28 -left-28 w-[550px] h-[550px] rounded-full blur-[140px] opacity-25 dark:opacity-45 mix-blend-multiply dark:mix-blend-screen animate-aurora-1"
          style={{
            background: 'radial-gradient(circle, #fc9a5d 0%, rgba(252,154,93,0.2) 50%, transparent 70%)',
          }}
        />

        {/* Blob 2: Hot Neon Pink / Magenta (#f0449b) */}
        <div
          className="absolute -bottom-36 -right-36 w-[600px] h-[600px] rounded-full blur-[150px] opacity-20 dark:opacity-45 mix-blend-multiply dark:mix-blend-screen animate-aurora-2"
          style={{
            background: 'radial-gradient(circle, #f0449b 0%, rgba(240,68,155,0.2) 50%, transparent 70%)',
          }}
        />

        {/* Blob 3: Electric Purple (#be32ff) */}
        <div
          className="absolute top-1/4 -right-24 w-[500px] h-[500px] rounded-full blur-[140px] opacity-20 dark:opacity-40 mix-blend-multiply dark:mix-blend-screen animate-aurora-3"
          style={{
            background: 'radial-gradient(circle, #be32ff 0%, rgba(190,50,255,0.2) 50%, transparent 70%)',
          }}
        />

        {/* Blob 4: Deep Royal Violet (#7d36fa) */}
        <div
          className="absolute -bottom-28 left-1/4 w-[550px] h-[550px] rounded-full blur-[150px] opacity-20 dark:opacity-50 mix-blend-multiply dark:mix-blend-screen animate-aurora-4"
          style={{
            background: 'radial-gradient(circle, #7d36fa 0%, rgba(125,54,250,0.2) 50%, transparent 70%)',
          }}
        />

        {/* Blob 5: Ambient Cyan Glow in Center (#38bdf8) */}
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[650px] h-[450px] rounded-full blur-[160px] opacity-15 dark:opacity-25 mix-blend-multiply dark:mix-blend-screen animate-pulse-slow"
          style={{
            background: 'radial-gradient(ellipse, #38bdf8 0%, rgba(56,189,248,0.15) 50%, transparent 70%)',
          }}
        />
      </div>

      {/* 2. Cyber Tech Grid Pattern with Subtle Radial Mask */}
      <div
        className="absolute inset-0 opacity-[0.22] dark:opacity-[0.14] pointer-events-none"
        style={{
          backgroundImage: isDark
            ? `
              linear-gradient(to right, rgba(255, 255, 255, 0.12) 1px, transparent 1px),
              linear-gradient(to bottom, rgba(255, 255, 255, 0.12) 1px, transparent 1px)
            `
            : `
              linear-gradient(to right, rgba(125, 54, 250, 0.12) 1px, transparent 1px),
              linear-gradient(to bottom, rgba(125, 54, 250, 0.12) 1px, transparent 1px)
            `,
          backgroundSize: '44px 44px',
          maskImage: 'radial-gradient(ellipse at 50% 50%, black 20%, transparent 80%)',
          WebkitMaskImage: 'radial-gradient(ellipse at 50% 50%, black 20%, transparent 80%)',
        }}
      />

      {/* 3. Interactive Constellation Canvas */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none z-0"
      />

      {/* 4. Rising Twinkling Floating Particles */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {Array.from({ length: 14 }).map((_, i) => (
          <span
            key={i}
            className="absolute rounded-full bg-purple-400 dark:bg-white animate-float-particle"
            style={{
              width: `${(i % 3) + 2}px`,
              height: `${(i % 3) + 2}px`,
              left: `${(i * 7.1 + 4) % 100}%`,
              bottom: '-20px',
              opacity: (i % 5) * 0.15 + 0.25,
              animationDuration: `${12 + (i % 6) * 2}s`,
              animationDelay: `${(i * 1.3) % 7}s`,
              boxShadow: `0 0 8px 1px ${['#fc9a5d', '#f0449b', '#be32ff', '#7d36fa', '#38bdf8'][i % 5]}`,
            }}
          />
        ))}
      </div>

      {/* 5. Edge Vignette (Keeps focus crisp and readable on the central card) */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: isDark
            ? 'radial-gradient(circle at 50% 50%, transparent 35%, rgba(8, 18, 38, 0.75) 100%)'
            : 'radial-gradient(circle at 50% 50%, transparent 45%, rgba(226, 232, 240, 0.65) 100%)',
        }}
      />

      {/* Centered Login Card */}
      <div className="relative z-10 w-full max-w-[460px] bg-white/95 dark:bg-[#0c1629]/95 border border-slate-200 dark:border-white/10 hover:border-slate-300 dark:hover:border-white/15 rounded-2xl sm:rounded-3xl p-5 sm:p-8 shadow-[0_20px_60px_rgba(15,23,42,0.12)] dark:shadow-[0_20px_60px_rgba(0,0,0,0.6)] backdrop-blur-2xl transition-all">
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

        {/* Error Message */}
        {error && (
          <div className="mb-4 p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-700 dark:text-red-300 text-xs flex items-start gap-2.5 animate-in fade-in duration-200">
            <AlertCircle className="w-4 h-4 shrink-0 text-red-500 dark:text-red-400 mt-0.5" />
            {error}
          </div>
        )}


        <form onSubmit={handleLogin} className="space-y-4" suppressHydrationWarning>
          {/* Email Field */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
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
                suppressHydrationWarning
                className="w-full pl-10 pr-4 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-[#081226] border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#fc9a5d] focus:ring-1 focus:ring-[#fc9a5d] transition-all"
              />
            </div>
          </div>

          {/* Password Field */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
              Security Passcode
            </label>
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
                suppressHydrationWarning
                className="w-full pl-10 pr-10 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-[#081226] border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 font-mono focus:outline-none focus:border-[#fc9a5d] focus:ring-1 focus:ring-[#fc9a5d] transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                suppressHydrationWarning
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors cursor-pointer"
                tabIndex={-1}
                title={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            {capsLockActive && (
              <div className="mt-1.5 flex items-center gap-1.5 text-xs text-amber-600 dark:text-amber-400">
                <AlertCircle className="w-3.5 h-3.5" />
                <span>Caps Lock is ON</span>
              </div>
            )}
          </div>

          {requires2FA && (
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                2FA Verification Code
              </label>
              <input
                type="text"
                inputMode="numeric"
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value)}
                required
                placeholder="Enter 6-digit OTP code"
                suppressHydrationWarning
                className="w-full px-4 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-[#081226] border border-purple-500/40 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 font-mono tracking-widest focus:outline-none focus:border-[#fc9a5d] focus:ring-1 focus:ring-[#fc9a5d] transition-all"
              />
            </div>
          )}

          {/* Remember Me & Edge Shield */}
          <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3 pt-2 pb-1 select-none">
            <label className="flex items-center gap-2 cursor-pointer group">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                suppressHydrationWarning
                className="w-4 h-4 rounded bg-slate-50 dark:bg-[#081226] border border-slate-300 dark:border-slate-700 text-[#fc9a5d] focus:ring-0 cursor-pointer accent-[#fc9a5d]"
              />
              <span className="text-xs text-slate-600 dark:text-slate-300 group-hover:text-slate-900 dark:group-hover:text-white transition-colors">
                Keep session active (7 days)
              </span>
            </label>
            <span className="shrink-0 text-xs text-slate-600 dark:text-slate-400 font-mono flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-white/[0.04] border border-slate-200 dark:border-white/10">
              <Cpu className="w-3.5 h-3.5 text-[#fc9a5d]" /> Edge Shield
            </span>
          </div>

          {/* Submit Button with Exact 4-color gradient */}
          <button
            type="submit"
            disabled={loading}
            suppressHydrationWarning
            style={{
              background: 'linear-gradient(90deg, #fc9a5d 0%, #f0449b 33%, #be32ff 66%, #7d36fa 100%)'
            }}
            className="w-full mt-2 h-12 py-3 px-6 rounded-xl font-bold text-sm tracking-wide text-white hover:brightness-110 active:scale-[0.99] transition-all shadow-[0_4px_22px_rgba(240,68,155,0.4)] hover:shadow-[0_6px_30px_rgba(240,68,155,0.55)] flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer group"
          >
            {loading ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <span>Login</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );

}
