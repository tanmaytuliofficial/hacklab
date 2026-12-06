import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { isSupabaseConfigured } from '../../lib/supabase';
import { Logo } from '../../components/common/Logo';
import {
  KeyRound,
  Mail,
  ArrowRight,
  CheckCircle2,
  Lock,
  ArrowLeft,
  AlertCircle,
} from 'lucide-react';

interface LoginPageProps {
  onSuccess: () => void;
  onBackToHome: () => void;
}

const GoogleIcon: React.FC = () => (
  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
    />
    <path
      fill="#FBBC05"
      d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
    />
    <path
      fill="#EA4335"
      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
    />
  </svg>
);

export const LoginPage: React.FC<LoginPageProps> = ({ onSuccess, onBackToHome }) => {
  const { login, loginWithGoogle, resetPassword } = useAuth();
  const { error, info } = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [forgotPasswordMode, setForgotPasswordMode] = useState(false);
  const [resetSent, setResetSent] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const res = await login(email, password);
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

  const handleGoogleLogin = async () => {
    setIsGoogleLoading(true);
    try {
      const res = await loginWithGoogle();
      if (!res.success) {
        error('Google Sign-In Unavailable', res.message);
        setIsGoogleLoading(false);
      }
    } catch {
      error('Error', 'Unable to start Google Sign-In.');
      setIsGoogleLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      error('Email Required', 'Please enter your registered HackLab email.');
      return;
    }

    setIsLoading(true);
    try {
      const res = await resetPassword(email);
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
    <div className="min-h-screen bg-[#050507] text-white flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Subtle cobalt glow aligned with HackLab logo */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[560px] h-[360px] bg-[#0066FF]/15 blur-[130px] pointer-events-none" />

      {/* Back to website button */}
      <div className="absolute top-6 left-6 z-20">
        <button
          onClick={onBackToHome}
          className="flex items-center gap-2 text-xs font-mono text-[#9CA3AF] hover:text-white transition-colors px-3 py-1.5 rounded-lg border border-white/10 bg-white/[0.02] cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Website</span>
        </button>
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10 px-4">
        <div className="text-center space-y-3">
          <div className="inline-block">
            <Logo size="xl" variant="stacked" />
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
            Team Command Center
          </h2>
          <p className="text-xs text-[#9CA3AF] font-mono">
            RESTRICTED ACCESS • AUTHORIZED TEAM MEMBERS ONLY
          </p>
        </div>

        {/* Main Auth Card */}
        <div className="mt-8 p-7 sm:p-8 rounded-3xl border border-white/10 bg-[#090B10]/95 backdrop-blur-2xl shadow-2xl space-y-6">
          {!isSupabaseConfigured && (
            <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/25 flex items-start gap-2.5 text-xs text-amber-200">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
              <div>
                <p className="font-semibold">Auth backend pending configuration</p>
                <p className="text-[11px] text-amber-200/80 mt-0.5 leading-relaxed">
                  Add <code className="font-mono">VITE_SUPABASE_URL</code> and{' '}
                  <code className="font-mono">VITE_SUPABASE_ANON_KEY</code> to activate Google OAuth and Email/Password sign-in.
                </p>
              </div>
            </div>
          )}

          {forgotPasswordMode ? (
            /* Forgot Password View */
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-xs font-mono text-[#38BDF8]">
                <KeyRound className="w-4 h-4" />
                <span>RECOVER ACCESS</span>
              </div>
              <h3 className="text-lg font-bold text-white">Reset Password</h3>
              <p className="text-xs text-[#9CA3AF] leading-relaxed">
                Enter your registered team email address to receive a password reset link.
              </p>

              {resetSent ? (
                <div className="p-4 rounded-xl bg-[#0066FF]/10 border border-[#0066FF]/25 text-xs text-white space-y-2">
                  <div className="flex items-center gap-2 text-[#38BDF8] font-bold">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Reset Instructions Sent</span>
                  </div>
                  <p className="text-[#9CA3AF]">
                    Check your inbox for the reset link to set a new password.
                  </p>
                  <button
                    onClick={() => {
                      setForgotPasswordMode(false);
                      setResetSent(false);
                    }}
                    className="text-xs text-white underline font-medium block pt-2 cursor-pointer"
                  >
                    Return to Sign In
                  </button>
                </div>
              ) : (
                <form onSubmit={handleForgotPassword} className="space-y-4">
                  <div>
                    <label className="text-xs text-white/80 block mb-1.5">Registered Email</label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@hacklab.community"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#0088FF]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#0055FF] to-[#0099FF] text-white text-xs font-bold hover:brightness-110 transition-all cursor-pointer disabled:opacity-50"
                  >
                    {isLoading ? 'Sending...' : 'Send Reset Link'}
                  </button>

                  <button
                    type="button"
                    onClick={() => setForgotPasswordMode(false)}
                    className="w-full text-center text-xs text-[#9CA3AF] hover:text-white cursor-pointer"
                  >
                    Cancel and Return
                  </button>
                </form>
              )}
            </div>
          ) : (
            <>
              {/* Google Login */}
              <button
                type="button"
                onClick={handleGoogleLogin}
                disabled={isGoogleLoading || isLoading}
                className="w-full py-3 px-4 rounded-xl bg-white text-[#050507] text-xs sm:text-sm font-semibold hover:bg-zinc-100 active:scale-[0.99] transition-all flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-50 shadow-sm"
              >
                <GoogleIcon />
                <span>{isGoogleLoading ? 'Connecting to Google...' : 'Continue with Google'}</span>
              </button>

              {/* Divider */}
              <div className="relative flex items-center">
                <div className="flex-grow border-t border-white/10" />
                <span className="px-3 text-[11px] font-mono uppercase tracking-wider text-zinc-500">
                  or sign in with email
                </span>
                <div className="flex-grow border-t border-white/10" />
              </div>

              {/* Email + Password Login Form */}
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="text-xs text-white/80 block mb-1.5">Email Address</label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@hacklab.community"
                      autoComplete="email"
                      className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#0088FF]"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs text-white/80 block">Password</label>
                    <button
                      type="button"
                      onClick={() => setForgotPasswordMode(true)}
                      className="text-[11px] text-[#38BDF8] hover:underline cursor-pointer"
                    >
                      Forgot Password?
                    </button>
                  </div>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      autoComplete="current-password"
                      className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#0088FF]"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading || isGoogleLoading}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-[#0055FF] to-[#0099FF] text-white text-xs font-bold uppercase tracking-wider shadow-[0_0_24px_-4px_rgba(0,102,255,0.5)] hover:brightness-110 active:scale-[0.99] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 mt-2"
                >
                  <span>{isLoading ? 'Signing In...' : 'Sign In with Email'}</span>
                  <ArrowRight className="w-4 h-4 stroke-[2.2]" />
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
