import React, { useEffect, useMemo, useState } from 'react';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import { resolveIdentifierToEmail } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { Logo } from '../../components/common/Logo';
import { ArrowLeft, Eye, EyeOff, ShieldAlert } from 'lucide-react';

interface SsoPageProps {
  onBackToHome: () => void;
}

function isAllowedSsoRedirect(rawUrl: string | null): URL | null {
  if (!rawUrl) return null;

  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return null;
  }

  const host = parsed.hostname.toLowerCase();
  const isLocal = host === 'localhost' || host === '127.0.0.1';

  // Require HTTPS for all non-localhost targets
  if (!isLocal && parsed.protocol !== 'https:') {
    return null;
  }
  if (isLocal && parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return null;
  }

  if (
    isLocal ||
    host === window.location.hostname.toLowerCase() ||
    host === 'scalyth.tech' ||
    host.endsWith('.scalyth.tech') ||
    host.endsWith('.vercel.app') ||
    host.endsWith('.pages.dev')
  ) {
    return parsed;
  }

  const configuredRaw = import.meta.env.VITE_ALLOWED_SSO_ORIGINS || '';
  const allowedList = configuredRaw
    .split(',')
    .map((entry: string) => entry.trim().toLowerCase())
    .filter(Boolean);

  for (const pattern of allowedList) {
    if (pattern.startsWith('http://') || pattern.startsWith('https://')) {
      if (parsed.origin.toLowerCase() === pattern) {
        return parsed;
      }
    } else if (pattern.startsWith('*.')) {
      const suffix = pattern.slice(1); // ".domain.com"
      if (host.endsWith(suffix) && host.length > suffix.length) {
        return parsed;
      }
    } else if (host === pattern) {
      return parsed;
    }
  }

  return null;
}

function buildCallbackUrl(redirectUrl: URL, accessToken: string, refreshToken: string): string {
  const target = new URL(redirectUrl.toString());
  const hashParams = new URLSearchParams();
  hashParams.set('access_token', accessToken);
  hashParams.set('refresh_token', refreshToken);
  target.hash = hashParams.toString();
  return target.toString();
}

export const SsoPage: React.FC<SsoPageProps> = ({ onBackToHome }) => {
  const { error, info } = useToast();

  const { appName, validRedirect } = useMemo(() => {
    const params = new URLSearchParams(window.location.search);
    const rawRedirect = params.get('redirect');
    const rawApp = (params.get('app') || 'HackLab App').trim();
    const upperApp = rawApp.toUpperCase();
    const formattedApp =
      upperApp === 'SETTLR' || upperApp === 'HACKRADAR' ? upperApp : rawApp;
    return {
      appName: formattedApp,
      validRedirect: isAllowedSsoRedirect(rawRedirect),
    };
  }, []);

  const [checkingSession, setCheckingSession] = useState(true);
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // If user already has an active Supabase session on the HackLab portal, redirect immediately (fast, with hard timeout)
  useEffect(() => {
    if (!validRedirect || !isSupabaseConfigured || !supabase) {
      setCheckingSession(false);
      return;
    }

    let mounted = true;
    const client = supabase;
    const finish = () => {
      if (mounted) setCheckingSession(false);
    };

    // Never leave the user stuck on the spinner for more than 1.8s
    const timeoutId = window.setTimeout(finish, 1800);

    (async () => {
      try {
        const { data: { session } } = await client.auth.getSession();
        if (!mounted) return;

        if (session?.access_token && session?.refresh_token) {
          // If a legacy base64 avatar bloated the JWT (>4KB), strip it from auth user_metadata
          // (keeping the real image in public.profiles) and refresh so downstream apps never hit HTTP 431.
          if (session.access_token.length > 4096 && session.user?.id) {
            window.clearTimeout(timeoutId);
            try {
              await fetch('/api/admin/update-member', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  id: session.user.id,
                  email: session.user.email,
                  avatarUrl:
                    typeof session.user.user_metadata?.avatar_url === 'string'
                      ? session.user.user_metadata.avatar_url
                      : '',
                }),
              });
              const { data: shrunk } = await client.auth.refreshSession();
              if (!mounted) return;
              if (shrunk.session?.access_token && shrunk.session?.refresh_token) {
                window.clearTimeout(timeoutId);
                window.location.replace(
                  buildCallbackUrl(
                    validRedirect,
                    shrunk.session.access_token,
                    shrunk.session.refresh_token
                  )
                );
                return;
              }
            } catch {
              // Fall through to normal flow
            }
          }

          const expiresAtMs = session.expires_at ? session.expires_at * 1000 : 0;
          const isStillFresh = expiresAtMs === 0 || expiresAtMs - Date.now() > 30_000;

          if (isStillFresh) {
            window.clearTimeout(timeoutId);
            window.location.replace(
              buildCallbackUrl(validRedirect, session.access_token, session.refresh_token)
            );
            return;
          }

          const { data } = await client.auth.refreshSession();
          if (!mounted) return;
          const freshSession = data.session;
          if (freshSession?.access_token && freshSession?.refresh_token) {
            window.clearTimeout(timeoutId);
            window.location.replace(
              buildCallbackUrl(validRedirect, freshSession.access_token, freshSession.refresh_token)
            );
            return;
          }
        }
      } catch {
        // Fall through to login form immediately on any session check/refresh error
      } finally {
        window.clearTimeout(timeoutId);
        finish();
      }
    })();

    return () => {
      mounted = false;
      window.clearTimeout(timeoutId);
    };
  }, [validRedirect]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validRedirect) return;

    if (!isSupabaseConfigured || !supabase) {
      error(
        'SSO Not Configured',
        'Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to enable HackLab SSO.'
      );
      return;
    }

    setIsSubmitting(true);
    try {
      if (mode === 'login') {
        const resolved = await resolveIdentifierToEmail(email);
        const loginEmail = resolved.email || email.trim();
        const { data, error: authError } = await supabase.auth.signInWithPassword(
          resolved.email || !resolved.phone
            ? { email: loginEmail, password }
            : { phone: resolved.phone, password }
        );

        if (authError || !data.session) {
          error('Sign In Failed', authError?.message || 'Invalid email or password.');
          return;
        }

        if (data.session.user?.email) {
          fetch('/api/auth/login-alert', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            keepalive: true,
            body: JSON.stringify({
              email: data.session.user.email,
              fullName:
                (data.session.user.user_metadata?.full_name as string | undefined) ||
                (data.session.user.user_metadata?.name as string | undefined),
              appName: `${appName} (via HackLab SSO)`,
            }),
          }).catch(() => {});
        }

        window.location.replace(
          buildCallbackUrl(
            validRedirect,
            data.session.access_token,
            data.session.refresh_token
          )
        );
      } else {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: {
              full_name: fullName.trim() || email.split('@')[0],
            },
          },
        });

        if (signUpError) {
          error('Sign Up Failed', signUpError.message);
          return;
        }

        if (data.session) {
          window.location.replace(
            buildCallbackUrl(
              validRedirect,
              data.session.access_token,
              data.session.refresh_token
            )
          );
          return;
        }

        // Instant sign-in attempt (zero-friction onboarding when email confirmation is disabled)
        const { data: loginData } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

        if (loginData.session) {
          window.location.replace(
            buildCallbackUrl(
              validRedirect,
              loginData.session.access_token,
              loginData.session.refresh_token
            )
          );
          return;
        }

        info(
          'Account Created',
          'Email confirmation is still enabled in Supabase Auth settings. Turn off "Confirm email" in Supabase to allow instant sign-in.'
        );
        setMode('login');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!validRedirect) {
    return (
      <div className="min-h-screen bg-[#050507] text-white flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-3xl border border-red-500/25 bg-[#090B10] p-8 text-center space-y-4">
          <div className="w-12 h-12 mx-auto rounded-full bg-red-500/10 border border-red-500/30 flex items-center justify-center text-red-400">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold">Invalid SSO Redirect</h1>
          <p className="text-xs text-zinc-400 leading-relaxed">
            The requested callback URL is missing or not on the allowed HackLab SSO domain list.
          </p>
          <button
            onClick={onBackToHome}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white text-black text-xs font-semibold hover:bg-zinc-200 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to HackLab</span>
          </button>
        </div>
      </div>
    );
  }

  const handleGoogleSignIn = async () => {
    if (!supabase || !isSupabaseConfigured) {
      error('SSO Unavailable', 'Supabase authentication is not configured.');
      return;
    }
    setIsSubmitting(true);
    try {
      const { error: oauthError } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.href,
        },
      });
      if (oauthError) {
        error('Google Sign-In Failed', oauthError.message);
        setIsSubmitting(false);
      }
    } catch {
      error('Google Sign-In Failed', 'Unable to start Google sign-in.');
      setIsSubmitting(false);
    }
  };

  if (checkingSession) {
    return (
      <div className="min-h-screen bg-[#050507] text-white flex items-center justify-center">
        <div className="text-xs font-mono text-zinc-400">
          Checking HackLab SSO session for {appName}...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050507] text-white grid grid-cols-1 lg:grid-cols-2 relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-24 w-[680px] h-[680px] rounded-full bg-[radial-gradient(circle,rgba(0,102,255,0.20)_0%,rgba(0,102,255,0.06)_45%,transparent_72%)]"
      />

      {/* Left Brand Panel */}
      <div className="relative z-10 flex flex-col justify-between px-6 sm:px-12 lg:px-16 py-8 lg:py-12 border-b lg:border-b-0 lg:border-r border-white/[0.06]">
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

        <div className="my-10 lg:my-0 max-w-lg space-y-4">
          <span className="inline-block font-mono text-[11px] uppercase tracking-[0.2em] text-[#38BDF8]">
            HACKLAB SINGLE SIGN-ON
          </span>
          <h1 className="text-3xl sm:text-4xl lg:text-[44px] font-extrabold tracking-tight leading-[1.12] text-white">
            One HackLab Account.
            <span className="block text-[#38BDF8] italic font-bold mt-1">
              Every HackLab App.
            </span>
          </h1>
          <p className="text-sm sm:text-base text-zinc-400 leading-relaxed max-w-md">
            Sign in with HackLab to continue to <strong className="text-white">{appName}</strong>.
          </p>
        </div>

        <div className="hidden lg:block text-xs text-zinc-500">
          © {new Date().getFullYear()} HackLab Community
        </div>
      </div>

      {/* Right Auth Panel */}
      <div className="relative z-10 flex flex-col justify-center items-center px-6 sm:px-12 lg:px-16 py-12 bg-[#07090E]/70">
        <div className="w-full max-w-sm space-y-6">
          <div className="p-3.5 rounded-2xl bg-[#0066FF]/10 border border-[#0066FF]/30 text-xs text-[#93C5FD]">
            Sign in with HackLab to continue to <strong className="text-white">{appName}</strong>
          </div>

          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold tracking-tight text-white">
              {mode === 'login' ? 'Sign in with HackLab' : 'Create HackLab Account'}
            </h2>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {mode === 'signup' && (
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Full name"
                autoComplete="name"
                className="w-full px-4 py-3 rounded-xl bg-[#0B0E16] border border-white/10 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-[#0088FF] transition-colors"
              />
            )}

            <input
              type={mode === 'login' ? 'text' : 'email'}
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={mode === 'login' ? 'Email, phone, username, or Member ID' : 'Email address'}
              autoComplete={mode === 'login' ? 'username' : 'email'}
              className="w-full px-4 py-3 rounded-xl bg-[#0B0E16] border border-white/10 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-[#0088FF] transition-colors"
            />

            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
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
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-[#0055FF] to-[#0099FF] text-white text-sm font-semibold shadow-[0_0_24px_-4px_rgba(0,102,255,0.5)] hover:brightness-110 active:scale-[0.99] transition-all cursor-pointer disabled:opacity-50"
            >
              {isSubmitting
                ? mode === 'login'
                  ? 'Signing in...'
                  : 'Creating account...'
                : mode === 'login'
                  ? `Continue to ${appName}`
                  : `Sign up & Continue to ${appName}`}
            </button>
          </form>

          <div className="relative flex items-center py-0.5">
            <div className="flex-grow border-t border-white/10" />
            <span className="px-3 text-[11px] uppercase tracking-wider text-zinc-500">or</span>
            <div className="flex-grow border-t border-white/10" />
          </div>

          <button
            type="button"
            disabled={isSubmitting}
            onClick={handleGoogleSignIn}
            className="w-full py-3 px-4 rounded-xl bg-[#0B0E16] border border-white/15 text-white text-sm font-medium flex items-center justify-center gap-2.5 hover:bg-white/[0.06] hover:border-white/25 active:scale-[0.99] transition-all cursor-pointer disabled:opacity-50"
          >
            <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" aria-hidden="true">
              <path fill="#EA4335" d="M12 10.2v3.9h5.5c-.2 1.3-1.5 3.9-5.5 3.9-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.9 1.5l2.6-2.5C16.8 3.4 14.6 2.5 12 2.5 6.8 2.5 2.5 6.8 2.5 12s4.3 9.5 9.5 9.5c5.5 0 9.1-3.9 9.1-9.3 0-.6-.1-1.1-.2-1.6H12z" />
              <path fill="#34A853" d="M3.6 7.3l3.2 2.3C7.7 7.4 9.7 6 12 6c1.9 0 3.1.8 3.9 1.5l2.6-2.5C16.8 3.4 14.6 2.5 12 2.5c-3.7 0-6.9 2.1-8.4 4.8z" />
              <path fill="#FBBC05" d="M12 21.5c2.5 0 4.6-.8 6.1-2.3l-2.9-2.4c-.8.6-1.8 1-3.2 1-2.4 0-4.5-1.6-5.2-3.8l-3.2 2.5c1.5 3 4.6 5 8.4 5z" />
              <path fill="#4285F4" d="M21.1 12.2c0-.6-.1-1.1-.2-1.6H12v3.9h5.5c-.3 1.2-1 2.2-2.2 2.9l2.9 2.4c1.7-1.6 2.9-4 2.9-7.6z" />
            </svg>
            Continue with Google
          </button>

          <div className="text-center text-xs text-zinc-400">
            {mode === 'login' ? (
              <button
                type="button"
                onClick={() => setMode('signup')}
                className="hover:text-[#38BDF8] transition-colors cursor-pointer"
              >
                New to HackLab? Create an account
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setMode('login')}
                className="hover:text-[#38BDF8] transition-colors cursor-pointer"
              >
                Already have a HackLab account? Sign in
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
