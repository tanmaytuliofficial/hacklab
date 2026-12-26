import React, { useEffect, useRef, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { Logo } from '../../components/common/Logo';
import { HackLabBuddy } from '../../components/common/HackLabBuddy';
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
} from 'lucide-react';

interface LoginPageProps {
  onSuccess: () => void;
  onBackToHome: () => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onSuccess, onBackToHome }) => {
  const { login, resetPassword } = useAuth();
  const { error, info } = useToast();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [forgotPasswordMode, setForgotPasswordMode] = useState(false);
  const [resetSent, setResetSent] = useState(false);

  const identifierRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const submitRef = useRef<HTMLButtonElement>(null);

  const [assistStep, setAssistStep] = useState<'identifier' | 'password' | 'submit'>('identifier');
  const [userFocused, setUserFocused] = useState(false);
  const [assistTarget, setAssistTarget] = useState<{ x: number; y: number } | null>(null);

  // Auto-fly between fields until user focuses an input
  useEffect(() => {
    if (forgotPasswordMode || userFocused) return;
    const order: Array<'identifier' | 'password' | 'submit'> = ['identifier', 'password', 'submit'];
    const timer = window.setInterval(() => {
      setAssistStep((prev) => order[(order.indexOf(prev) + 1) % order.length]);
    }, 3800);
    return () => window.clearInterval(timer);
  }, [forgotPasswordMode, userFocused]);

  // Measure target element so Buddy flies right beside it
  useEffect(() => {
    const updateTarget = () => {
      const el =
        assistStep === 'identifier'
          ? identifierRef.current
          : assistStep === 'password'
            ? passwordRef.current
            : submitRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const isDesktop = window.innerWidth >= 1024;
      setAssistTarget({
        x: isDesktop ? rect.left - 112 : Math.max(12, rect.right - 96),
        y: isDesktop ? rect.top - 22 : Math.max(16, rect.top - 92),
      });
    };
    updateTarget();
    window.addEventListener('resize', updateTarget);
    return () => window.removeEventListener('resize', updateTarget);
  }, [assistStep, forgotPasswordMode]);

  const assistTips: Record<'identifier' | 'password' | 'submit', string> = {
    identifier: 'Drop your @hacklab username, email, phone, or HL-ID here!',
    password: 'Now punch in your password. (Forgot it? Tap below!)',
    submit: 'All set — hit Log in to enter Command Center!',
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const res = await login(identifier, password);
      if (res.success) {
        onSuccess();
      } else {
        error('Authentication Failed', res.message);
      }
    } catch {
      error('Error', 'Unable to authenticate. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier.trim()) {
      error('Account Required', 'Please enter your email, phone, username, or Member ID.');
      return;
    }

    setIsLoading(true);
    try {
      const res = await resetPassword(identifier);
      if (res.success) {
        setResetSent(true);
        info('Reset Link Sent', res.message);
      } else {
        error('Reset Failed', res.message);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#050507] text-white grid grid-cols-1 lg:grid-cols-2 relative overflow-hidden">
      {/* Ambient cobalt-blue brand glow spanning left hero */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-24 w-[680px] h-[680px] rounded-full bg-[radial-gradient(circle,rgba(0,102,255,0.20)_0%,rgba(0,102,255,0.06)_45%,transparent_72%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 left-1/4 w-[520px] h-[520px] rounded-full bg-[radial-gradient(circle,rgba(56,189,248,0.10)_0%,transparent_70%)]"
      />

      {/* LEFT SIDE: Brand Logo + Story (Mirrored from reference) */}
      <div className="relative z-10 flex flex-col justify-between px-6 sm:px-12 lg:px-16 py-8 lg:py-12 border-b lg:border-b-0 lg:border-r border-white/[0.06]">
        {/* Top Left: HackLab Logo + Back to Website */}
        <div className="flex items-center justify-between gap-4">
          <div onClick={onBackToHome} className="cursor-pointer">
            <Logo size="md" />
          </div>
          <button
            onClick={onBackToHome}
            className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-white transition-colors px-3 py-1.5 rounded-full border border-white/10 bg-white/[0.02] cursor-pointer whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
            <span className="sm:hidden">Back</span>
            <span className="hidden sm:inline">Back to Website</span>
          </button>
        </div>

        {/* Center Left: Editorial Tagline */}
        <div className="my-12 lg:my-0 max-w-lg space-y-4">
          <h1 className="text-3xl sm:text-4xl lg:text-[46px] font-extrabold tracking-tight leading-[1.12] text-white">
            HackLab Community.
            <span className="block text-[#38BDF8] italic font-bold mt-1">
              On A Mission
            </span>
          </h1>
          <p className="text-sm sm:text-base text-zinc-400 leading-relaxed max-w-md">
            Team portal for Hacklab Members
          </p>
        </div>

        {/* Bottom Left: Copyright */}
        <div className="hidden lg:block text-xs text-zinc-500">
          © {new Date().getFullYear()} HackLab Community
        </div>
      </div>

      {/* RIGHT SIDE: Clean Login Form */}
      <div className="relative z-10 flex flex-col justify-center items-center px-6 sm:px-12 lg:px-16 py-12 bg-[#07090E]/70">
        <div className="w-full max-w-sm space-y-6">
          {forgotPasswordMode ? (
            /* Forgot Password View */
            <div className="space-y-5">
              <div className="space-y-1.5">
                <h2 className="text-2xl font-bold tracking-tight text-white">
                  Reset password
                </h2>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Enter your email, phone, username, or Member ID to receive a reset link.
                </p>
              </div>

              {resetSent ? (
                <div className="p-4 rounded-xl bg-[#0066FF]/10 border border-[#0066FF]/30 text-xs text-white space-y-2.5">
                  <div className="flex items-center gap-2 text-[#38BDF8] font-semibold">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Reset link dispatched</span>
                  </div>
                  <p className="text-zinc-400">
                    Check your inbox for instructions to set a new password.
                  </p>
                  <button
                    onClick={() => {
                      setForgotPasswordMode(false);
                      setResetSent(false);
                    }}
                    className="text-xs text-white underline font-medium block pt-1 cursor-pointer"
                  >
                    Back to Log in
                  </button>
                </div>
              ) : (
                <form onSubmit={handleForgotPassword} className="space-y-4">
                  <input
                    type="text"
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="Email, phone, username, or Member ID"
                    className="w-full px-4 py-3 rounded-xl bg-[#0B0E16] border border-white/10 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-[#0088FF] transition-colors"
                  />

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full py-3 rounded-xl bg-gradient-to-r from-[#0055FF] to-[#0099FF] text-white text-sm font-semibold shadow-[0_0_24px_-4px_rgba(0,102,255,0.5)] hover:brightness-110 active:scale-[0.99] transition-all cursor-pointer disabled:opacity-50"
                  >
                    {isLoading ? 'Sending link...' : 'Send reset link'}
                  </button>

                  <button
                    type="button"
                    onClick={() => setForgotPasswordMode(false)}
                    className="w-full text-center text-xs text-zinc-400 hover:text-white cursor-pointer"
                  >
                    Back to Log in
                  </button>
                </form>
              )}
            </div>
          ) : (
            <>
              <div>
                <h2 className="text-2xl sm:text-[26px] font-bold tracking-tight text-white">
                  Log into HackLab
                </h2>
              </div>

              {/* Unified Email / Phone / Username / Member ID + Password Form */}
              <form onSubmit={handleLogin} className="space-y-3.5">
                <input
                  ref={identifierRef}
                  type="text"
                  required
                  value={identifier}
                  onFocus={() => {
                    setUserFocused(true);
                    setAssistStep('identifier');
                  }}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="Email, phone, username, or Member ID"
                  autoComplete="username"
                  aria-label="Email, phone, username, or Member ID"
                  className="w-full px-4 py-3 rounded-xl bg-[#0B0E16] border border-white/10 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-[#0088FF] transition-colors"
                />

                <div className="relative">
                  <input
                    ref={passwordRef}
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onFocus={() => {
                      setUserFocused(true);
                      setAssistStep('password');
                    }}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Password"
                    autoComplete="current-password"
                    aria-label="Password"
                    className="w-full pl-4 pr-11 py-3 rounded-xl bg-[#0B0E16] border border-white/10 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-[#0088FF] transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 transition-colors cursor-pointer"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                <button
                  ref={submitRef}
                  type="submit"
                  disabled={isLoading}
                  onMouseEnter={() => {
                    if (identifier && password) setAssistStep('submit');
                  }}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-[#0055FF] to-[#0099FF] text-white text-sm font-semibold shadow-[0_0_24px_-4px_rgba(0,102,255,0.5)] hover:brightness-110 active:scale-[0.99] transition-all cursor-pointer disabled:opacity-50"
                >
                  {isLoading ? 'Logging in...' : 'Log in'}
                </button>
              </form>

              {/* Forgot Password */}
              <div className="text-center pt-1">
                <button
                  type="button"
                  onClick={() => setForgotPasswordMode(true)}
                  className="text-xs font-medium text-zinc-400 hover:text-[#38BDF8] transition-colors cursor-pointer"
                >
                  Forgot password?
                </button>
              </div>
            </>
          )}

          <div className="lg:hidden text-center text-xs text-zinc-500 pt-4">
            © {new Date().getFullYear()} HackLab Community
          </div>
        </div>
      </div>

      {!forgotPasswordMode && (
        <HackLabBuddy
          loginAssist={{
            stepKey: assistStep,
            tip: assistTips[assistStep],
            targetX: assistTarget?.x,
            targetY: assistTarget?.y,
          }}
        />
      )}
    </div>
  );
};
