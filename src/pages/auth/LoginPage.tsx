import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { Logo } from '../../components/common/Logo';
import {
  Shield,
  KeyRound,
  Mail,
  ArrowRight,
  UserCheck,
  AlertCircle,
  CheckCircle2,
  Lock,
  ArrowLeft,
  Sparkles,
} from 'lucide-react';

interface LoginPageProps {
  onSuccess: () => void;
  onBackToHome: () => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onSuccess, onBackToHome }) => {
  const { login, availablePersonas, switchPersona } = useAuth();
  const { success, error, info } = useToast();

  const [email, setEmail] = useState('president@hacklab.community');
  const [password, setPassword] = useState('••••••••••••');
  const [isLoading, setIsLoading] = useState(false);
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
      error('Error', 'Unable to authenticate. Check server state.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotPassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      error('Email Required', 'Please provide your registered HackLab email.');
      return;
    }
    setResetSent(true);
    info('Reset Link Dispatched', `A cryptographic password reset link has been dispatched to ${email}.`);
  };

  const handleQuickPersona = (userId: string) => {
    switchPersona(userId);
    onSuccess();
  };

  return (
    <div className="min-h-screen bg-[#050507] text-white flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] bg-[#FFFFFF]/10 blur-[130px] pointer-events-none" />

      {/* Back to website button */}
      <div className="absolute top-6 left-6 z-20">
        <button
          onClick={onBackToHome}
          className="flex items-center gap-2 text-xs font-mono text-[#9CA3AF] hover:text-white transition-colors px-3 py-1.5 rounded-lg border border-white/10 bg-white/[0.02]"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Exit to Public Website</span>
        </button>
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10 px-4">
        <div className="text-center space-y-3">
          <div className="inline-block">
            <Logo size="xl" variant="stacked" />
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
            HackLab Command Center
          </h2>
          <p className="text-xs text-[#9CA3AF] font-mono">
            SECURE ACCESS GATEWAY • RESTRICTED TO AUTHORIZED BUILDERS
          </p>
        </div>

        {/* Main Card */}
        <div className="mt-8 p-8 rounded-3xl border border-white/10 bg-[#0B0B0E]/95 backdrop-blur-2xl shadow-2xl space-y-6">
          {forgotPasswordMode ? (
            /* Forgot Password View */
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-xs font-mono text-[#FFFFFF]">
                <KeyRound className="w-4 h-4" />
                <span>RECOVER CREDENTIALS</span>
              </div>
              <h3 className="text-lg font-bold text-white">Reset Account Password</h3>
              <p className="text-xs text-[#9CA3AF] leading-relaxed">
                Enter your registered member email address. An access token will be verified against the HackLab database.
              </p>

              {resetSent ? (
                <div className="p-4 rounded-xl bg-[#FFFFFF]/10 border border-[#FFFFFF]/20 text-xs text-white space-y-2">
                  <div className="flex items-center gap-2 text-[#FFFFFF] font-bold">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Reset Instructions Dispatched</span>
                  </div>
                  <p className="text-[#9CA3AF]">
                    Check your inbox for password reset instructions. For demo purposes, you can log in directly using the preset personas below.
                  </p>
                  <button
                    onClick={() => {
                      setForgotPasswordMode(false);
                      setResetSent(false);
                    }}
                    className="text-xs text-[#FFFFFF] underline font-medium block pt-2"
                  >
                    Return to Login
                  </button>
                </div>
              ) : (
                <form onSubmit={handleForgotPassword} className="space-y-4">
                  <div>
                    <label className="text-xs text-white/70 block mb-1">Registered Email</label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="e.g. member@hacklab.community"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none focus:border-[#FFFFFF]/50"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-xl bg-[#FFFFFF] text-black text-xs font-bold hover:brightness-105 transition-all"
                  >
                    Dispatch Reset Token
                  </button>

                  <button
                    type="button"
                    onClick={() => setForgotPasswordMode(false)}
                    className="w-full text-center text-xs text-[#9CA3AF] hover:text-white"
                  >
                    Cancel and Return
                  </button>
                </form>
              )}
            </div>
          ) : (
            /* Standard Login Form */
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="text-xs text-white/80 block mb-1">Member Email</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#9CA3AF] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="president@hacklab.community"
                    className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white placeholder-[#9CA3AF] focus:outline-none focus:border-[#FFFFFF]/50"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs text-white/80 block">Password</label>
                  <button
                    type="button"
                    onClick={() => setForgotPasswordMode(true)}
                    className="text-[11px] text-[#FFFFFF] hover:underline"
                  >
                    Forgot Password?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#9CA3AF] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none focus:border-[#FFFFFF]/50"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-[#FFFFFF] to-[#D4D4D8] text-black text-xs font-bold uppercase tracking-wider shadow-lg shadow-[#FFFFFF]/20 hover:brightness-105 active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 mt-2"
              >
                <span>{isLoading ? 'Authenticating...' : 'Sign In to Command Center'}</span>
                <ArrowRight className="w-4 h-4 stroke-[2.5]" />
              </button>
            </form>
          )}

          {/* Quick-Test Persona Switcher */}
          <div className="pt-4 border-t border-white/[0.08] space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono uppercase text-[#FFFFFF] tracking-wider font-semibold">
                ⚡ DEMO ROLE SIMULATOR (1-CLICK TEST)
              </span>
              <span className="text-[10px] text-[#9CA3AF] font-mono">RBAC Test</span>
            </div>
            <p className="text-[11px] text-[#9CA3AF] leading-relaxed">
              Click any role below to simulate the Command Center interface as that specific role:
            </p>

            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => handleQuickPersona('usr-001')}
                className="p-2.5 rounded-xl bg-white/[0.03] border border-[#FFFFFF]/30 hover:bg-[#FFFFFF]/10 hover:border-[#FFFFFF] text-left transition-all group"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white group-hover:text-[#FFFFFF]">
                    Ethan Carter
                  </span>
                  <span className="text-[9px] font-mono px-1 rounded bg-[#FFFFFF]/20 text-[#FFFFFF]">
                    ADMIN
                  </span>
                </div>
                <span className="text-[10px] text-[#9CA3AF] block">President / Super Admin</span>
              </button>

              <button
                onClick={() => handleQuickPersona('usr-002')}
                className="p-2.5 rounded-xl bg-white/[0.03] border border-white/10 hover:bg-white/[0.08] text-left transition-all"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white">Sophia Lin</span>
                  <span className="text-[9px] font-mono px-1 rounded bg-blue-500/20 text-blue-400">
                    VP
                  </span>
                </div>
                <span className="text-[10px] text-[#9CA3AF] block">Vice President</span>
              </button>

              <button
                onClick={() => handleQuickPersona('usr-005')}
                className="p-2.5 rounded-xl bg-white/[0.03] border border-white/10 hover:bg-white/[0.08] text-left transition-all"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white">Alex Rivera</span>
                  <span className="text-[9px] font-mono px-1 rounded bg-white/20 text-zinc-200">
                    LEAD
                  </span>
                </div>
                <span className="text-[10px] text-[#9CA3AF] block">Division Lead (Alpha)</span>
              </button>

              <button
                onClick={() => handleQuickPersona('usr-008')}
                className="p-2.5 rounded-xl bg-white/[0.03] border border-white/10 hover:bg-white/[0.08] text-left transition-all"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white">Ananya Roy</span>
                  <span className="text-[9px] font-mono px-1 rounded bg-purple-500/20 text-purple-400">
                    MEMBER
                  </span>
                </div>
                <span className="text-[10px] text-[#9CA3AF] block">Team Member (Robotics)</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
