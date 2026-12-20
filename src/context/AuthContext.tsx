import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { User } from '@supabase/supabase-js';
import { UserProfile, UserRole } from '../types';
import { DataService } from '../services/dataService';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { useToast } from './ToastContext';

interface AuthContextValue {
  currentUser: UserProfile | null;
  isAuthenticated: boolean;
  authLoading: boolean;
  role: UserRole;
  isPresident: boolean;
  isVP: boolean;
  isCoreCouncil: boolean;
  isDivisionLead: boolean;
  isTeamMember: boolean;
  canManageSystem: boolean; // President or VP
  canManageContent: boolean; // President, VP, Core Council
  canManageDivision: boolean; // President, VP, or Division Lead
  login: (identifier: string, password: string) => Promise<{ success: boolean; message: string }>;
  resetPassword: (identifier: string) => Promise<{ success: boolean; message: string }>;
  logout: () => Promise<void>;
  updateCurrentUserProfile: (updates: Partial<UserProfile>) => boolean;
  refreshUserData: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const AUTH_USER_KEY = 'hacklab_auth_user_id';
const SESSION_TOKEN_KEY = 'hacklab_session_token';

function createSessionToken(): string {
  try {
    return crypto.randomUUID();
  } catch {
    return `${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
  }
}

function registerActiveSession(userId: string, email: string): string {
  const token = createSessionToken();
  localStorage.setItem(SESSION_TOKEN_KEY, token);
  fetch('/api/auth/session-lock', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    keepalive: true,
    body: JSON.stringify({
      action: 'register',
      userId,
      email,
      sessionToken: token,
    }),
  }).catch(() => {});
  return token;
}

function normalizeDigits(value: string): string {
  return value.replace(/\D/g, '');
}

export async function resolveIdentifierToEmail(rawIdentifier: string): Promise<{ email?: string; phone?: string }> {
  const clean = rawIdentifier.trim();
  if (!clean) return {};

  // Direct email
  if (clean.includes('@') && clean.includes('.')) {
    return { email: clean.toLowerCase() };
  }

  const cleanHandle = clean.replace(/^@/, '');
  const digits = normalizeDigits(clean);

  // 0. Server-side lookup via Cloudflare Pages Function (bypasses anon RLS on public.profiles)
  try {
    const res = await fetch('/api/auth/resolve-identifier', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: clean }),
    });
    if (res.ok) {
      const payload = (await res.json()) as { ok?: boolean; email?: string; phone?: string };
      if (payload.ok && (payload.email || payload.phone)) {
        return { email: payload.email, phone: payload.phone };
      }
    }
  } catch {
    // Fall back to direct Supabase client lookup below
  }

  // Single unified Supabase database lookup (`public.profiles`)
  if (isSupabaseConfigured && supabase) {
    // 1. Prefer SECURITY DEFINER RPC when deployed in Supabase
    const { data: rpcEmail, error: rpcError } = await supabase.rpc('resolve_login_email', {
      p_identifier: clean,
    });
    if (!rpcError && typeof rpcEmail === 'string' && rpcEmail.includes('@')) {
      return { email: rpcEmail };
    }

    // 2. Fallback query against public.profiles
    const orFilters = [
      `member_id.ilike.${clean}`,
      `username.ilike.${cleanHandle}`,
      `email.ilike.${clean}`,
    ];
    if (digits.length >= 7) {
      orFilters.push(`phone.ilike.%${digits.slice(-10)}%`);
    }

    const { data: rows } = await supabase
      .from('profiles')
      .select('email, phone')
      .or(orFilters.join(','))
      .limit(1);

    if (rows && rows.length > 0 && rows[0]?.email) {
      return { email: rows[0].email, phone: rows[0].phone ?? undefined };
    }

    if (clean.toLowerCase() === 'tanmay@hacklab' || clean.toLowerCase() === 'hl-0001') {
      const { data: presRows } = await supabase
        .from('profiles')
        .select('email, phone')
        .eq('role', 'PRESIDENT')
        .limit(1);
      if (presRows && presRows.length > 0 && presRows[0]?.email) {
        return { email: presRows[0].email, phone: presRows[0].phone ?? undefined };
      }
    }
  }

  // Fallback against cached registry profiles (if already synced locally)
  const localMatch = DataService.getUsers().find((u) => {
    const memberMatch = u.memberId.toLowerCase() === clean.toLowerCase();
    const userHandleMatch =
      (u.username && u.username.toLowerCase() === cleanHandle.toLowerCase()) ||
      u.email.split('@')[0].toLowerCase() === cleanHandle.toLowerCase();
    const userDigits = u.phone ? normalizeDigits(u.phone) : '';
    const phoneMatch =
      digits.length >= 7 &&
      userDigits.length >= 7 &&
      userDigits.slice(-10) === digits.slice(-10);
    return memberMatch || userHandleMatch || phoneMatch;
  });

  if (localMatch) {
    return { email: localMatch.email, phone: localMatch.phone };
  }

  if (digits.length >= 10) {
    return { phone: clean.startsWith('+') ? clean : `+${digits}` };
  }

  return {};
}

async function fetchOrBuildProfile(supaUser: User): Promise<UserProfile> {
  const email = supaUser.email || '';

  if (isSupabaseConfigured && supabase) {
    let { data: row } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', supaUser.id)
      .maybeSingle();

    if (!row && email) {
      const { data: byEmail } = await supabase
        .from('profiles')
        .select('*')
        .ilike('email', email)
        .maybeSingle();
      row = byEmail;
    }

    if (!row) {
      try {
        const res = await fetch('/api/auth/profile', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: supaUser.id, email }),
        });
        if (res.ok) {
          const payload = (await res.json()) as { ok?: boolean; profile?: Record<string, any> };
          if (payload.ok && payload.profile) {
            row = payload.profile;
          }
        }
      } catch {
        // Ignore network errors and fall back below
      }
    }

    if (row) {
      const isPres = row.role === 'PRESIDENT' || row.role === 'SUPER_ADMIN';
      return {
        id: row.id,
        email: row.email || email,
        username: row.username || (isPres ? 'tanmay@hacklab' : undefined),
        fullName: row.full_name,
        avatarUrl:
          row.avatar_url ||
          `https://ui-avatars.com/api/?name=${encodeURIComponent(row.full_name || 'Member')}&background=0055FF&color=FFFFFF`,
        role: row.role,
        designation: row.designation || (isPres ? 'President & Founder' : 'Member'),
        divisionId: row.division_id || undefined,
        memberId: row.member_id || (isPres ? 'HL-0001' : 'HL-0000'),
        college: row.college || '',
        course: row.course || '',
        year: row.year || '',
        phone: row.phone || undefined,
        skills: row.skills || [],
        bio: row.bio || '',
        githubUrl: row.github_url || supaUser.user_metadata?.github_url || undefined,
        linkedinUrl: row.linkedin_url || supaUser.user_metadata?.linkedin_url || undefined,
        instagramUrl: row.instagram_url || supaUser.user_metadata?.instagram_url || undefined,
        twitterUrl: row.twitter_url || undefined,
        portfolioUrl: row.portfolio_url || supaUser.user_metadata?.portfolio_url || undefined,
        status: row.status,
        points: row.points && row.points > 0 ? row.points : 100,
        joinedAt: row.joined_at || supaUser.created_at || new Date().toISOString(),
        qrCodeData: row.qr_code_data || undefined,
      };
    }
  }

  const registryMatch = DataService.getUsers().find(
    (u) =>
      (email && u.email.toLowerCase() === email.toLowerCase()) ||
      (u.role === 'PRESIDENT' && supaUser.user_metadata?.role === 'PRESIDENT')
  );
  if (registryMatch) {
    return {
      ...registryMatch,
      email: email || registryMatch.email,
    };
  }

  const meta = supaUser.user_metadata || {};
  const fullName =
    meta.full_name || meta.name || (email ? email.split('@')[0] : 'HackLab Member');

  return {
    id: supaUser.id,
    email,
    username: meta.username || undefined,
    fullName,
    avatarUrl:
      meta.avatar_url ||
      meta.picture ||
      `https://ui-avatars.com/api/?name=${encodeURIComponent(fullName)}&background=0055FF&color=FFFFFF`,
    role: (meta.role as UserRole) || 'TEAM_MEMBER',
    designation: meta.designation || 'Verified Builder',
    memberId:
      meta.member_id ||
      (meta.role === 'PRESIDENT' ? 'HL-0001' : 'HL-0000'),
    college: '',
    course: '',
    year: '',
    phone: supaUser.phone || undefined,
    skills: [],
    bio: '',
    status: 'active',
    points: 100,
    joinedAt: supaUser.created_at || new Date().toISOString(),
  };
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { success, info } = useToast();
  const [authLoading, setAuthLoading] = useState<boolean>(isSupabaseConfigured);
  const [currentUserId, setCurrentUserId] = useState<string>(() => {
    return localStorage.getItem(AUTH_USER_KEY) || '';
  });
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => {
    const savedId = localStorage.getItem(AUTH_USER_KEY);
    if (!savedId) return null;
    return DataService.getUser(savedId) || null;
  });

  const refreshUserData = useCallback(() => {
    if (currentUserId) {
      const refreshed = DataService.getUser(currentUserId);
      if (refreshed) {
        setCurrentUser(refreshed);
      }
    }
  }, [currentUserId]);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      return;
    }

    let mounted = true;

    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (!mounted) return;
      if (session?.user) {
        const profile = await fetchOrBuildProfile(session.user);
        if (!mounted) return;
        if (profile.status !== 'suspended') {
          setCurrentUserId(profile.id);
          setCurrentUser(profile);
          localStorage.setItem(AUTH_USER_KEY, profile.id);
        }
      } else {
        setCurrentUserId('');
        setCurrentUser(null);
        localStorage.removeItem(AUTH_USER_KEY);
      }
      setAuthLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (!mounted) return;
      if (session?.user) {
        const profile = await fetchOrBuildProfile(session.user);
        if (!mounted) return;
        if (profile.status === 'suspended') {
          setCurrentUserId('');
          setCurrentUser(null);
          localStorage.removeItem(AUTH_USER_KEY);
          return;
        }
        setCurrentUserId(profile.id);
        setCurrentUser(profile);
        localStorage.setItem(AUTH_USER_KEY, profile.id);
      } else {
        setCurrentUserId('');
        setCurrentUser(null);
        localStorage.removeItem(AUTH_USER_KEY);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    const handleDataChange = () => {
      refreshUserData();
    };
    window.addEventListener('hacklab:data-changed', handleDataChange);
    return () => window.removeEventListener('hacklab:data-changed', handleDataChange);
  }, [refreshUserData]);

  const login = async (
    identifier: string,
    password: string
  ): Promise<{ success: boolean; message: string }> => {
    // 1. Primary path when Supabase Auth is configured
    if (isSupabaseConfigured && supabase) {
      const resolved = await resolveIdentifierToEmail(identifier);
      if (!resolved.email && !resolved.phone) {
        return {
          success: false,
          message: 'No account found matching that email, phone, username, or Member ID.',
        };
      }

      const authResult = resolved.email
        ? await supabase.auth.signInWithPassword({ email: resolved.email, password })
        : await supabase.auth.signInWithPassword({ phone: resolved.phone!, password });

      if (authResult.error || !authResult.data.user) {
        return {
          success: false,
          message: authResult.error?.message || 'Invalid credentials.',
        };
      }

      const profile = await fetchOrBuildProfile(authResult.data.user);
      if (profile.status === 'suspended') {
        await supabase.auth.signOut();
        return {
          success: false,
          message: 'Your HackLab builder account has been suspended by administration.',
        };
      }

      setCurrentUserId(profile.id);
      setCurrentUser(profile);
      localStorage.setItem(AUTH_USER_KEY, profile.id);
      registerActiveSession(profile.id, profile.email);
      fetch('/api/auth/login-alert', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        keepalive: true,
        body: JSON.stringify({
          email: profile.email,
          fullName: profile.fullName,
          appName: 'HackLab Command Center',
        }),
      }).catch(() => {});
      success(`Welcome back, ${profile.fullName}`, `Logged in as ${profile.designation}`);
      return { success: true, message: 'Authenticated successfully' };
    }

    // 2. Server-side edge / local verification via /api/auth/login (no secrets shipped to client)
    const clean = identifier.trim();
    const cleanHandle = clean.replace(/^@/, '');
    const digits = normalizeDigits(clean);

    const presidentProfile = DataService.getUser('usr-001');
    let serverIdentifier = clean;
    if (presidentProfile) {
      const matchesUpdatedEmail =
        presidentProfile.email && presidentProfile.email.toLowerCase() === clean.toLowerCase();
      const matchesUpdatedUsername =
        presidentProfile.username &&
        presidentProfile.username.toLowerCase() === cleanHandle.toLowerCase();
      const profDigits = presidentProfile.phone ? normalizeDigits(presidentProfile.phone) : '';
      const matchesUpdatedPhone =
        digits.length >= 7 &&
        profDigits.length >= 7 &&
        digits.slice(-10) === profDigits.slice(-10);

      if (matchesUpdatedEmail || matchesUpdatedUsername || matchesUpdatedPhone) {
        serverIdentifier = presidentProfile.memberId || 'HL-0001';
      }
    }

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: serverIdentifier, password }),
      });

      const payload = (await response.json()) as {
        ok?: boolean;
        userId?: string;
        unconfigured?: boolean;
        error?: string;
      };

      if (!response.ok || !payload.ok) {
        return {
          success: false,
          message: payload.error || 'Invalid credentials.',
        };
      }

      const targetId = payload.userId || 'usr-001';
      const profile = DataService.getUser(targetId) || presidentProfile;
      if (!profile) {
        return { success: false, message: 'Account profile not found.' };
      }

      setCurrentUserId(profile.id);
      setCurrentUser(profile);
      localStorage.setItem(AUTH_USER_KEY, profile.id);
      registerActiveSession(profile.id, profile.email);
      fetch('/api/auth/login-alert', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        keepalive: true,
        body: JSON.stringify({
          email: profile.email,
          fullName: profile.fullName,
          appName: 'HackLab Command Center',
        }),
      }).catch(() => {});
      success(`Welcome back, ${profile.fullName}`, `Logged in as ${profile.designation}`);
      return { success: true, message: 'Authenticated successfully' };
    } catch {
      return {
        success: false,
        message: 'Unable to reach authentication service.',
      };
    }
  };

  const resetPassword = async (
    identifier: string
  ): Promise<{ success: boolean; message: string }> => {
    if (!isSupabaseConfigured || !supabase) {
      return {
        success: false,
        message: 'Authentication database is not configured (VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY).',
      };
    }

    const resolved = await resolveIdentifierToEmail(identifier);
    if (!resolved.email) {
      return {
        success: false,
        message: 'Enter a valid email or a registered username / Member ID / phone linked to an email.',
      };
    }

    const { error } = await supabase.auth.resetPasswordForEmail(resolved.email, {
      redirectTo: `${window.location.origin}/team`,
    });

    if (error) {
      return { success: false, message: error.message };
    }

    return {
      success: true,
      message: `Password reset link sent to ${resolved.email}.`,
    };
  };

  const logout = async () => {
    const token = localStorage.getItem(SESSION_TOKEN_KEY) || '';
    if (currentUser && token) {
      fetch('/api/auth/session-lock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        keepalive: true,
        body: JSON.stringify({
          action: 'clear',
          userId: currentUser.id,
          email: currentUser.email,
          sessionToken: token,
        }),
      }).catch(() => {});
    }
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    }
    setCurrentUserId('');
    setCurrentUser(null);
    localStorage.removeItem(AUTH_USER_KEY);
    localStorage.removeItem(SESSION_TOKEN_KEY);
    info('Logged out', 'You have been disconnected from HackLab Command Center.');
  };

  // Enforce single active browser session: if this account logs in on another browser, sign out here
  useEffect(() => {
    if (!currentUser?.id || !currentUser?.email) return;

    let active = true;
    const ensureToken = () => {
      let tok = localStorage.getItem(SESSION_TOKEN_KEY);
      if (!tok) {
        tok = registerActiveSession(currentUser.id, currentUser.email);
      }
      return tok;
    };

    const verifySessionLock = async () => {
      const token = ensureToken();
      try {
        const res = await fetch('/api/auth/session-lock', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'check',
            userId: currentUser.id,
            email: currentUser.email,
            sessionToken: token,
          }),
        });
        if (!res.ok || !active) return;
        const payload = (await res.json()) as { valid?: boolean };
        if (payload.valid === false && active) {
          if (isSupabaseConfigured && supabase) {
            await supabase.auth.signOut().catch(() => {});
          }
          setCurrentUserId('');
          setCurrentUser(null);
          localStorage.removeItem(AUTH_USER_KEY);
          localStorage.removeItem(SESSION_TOKEN_KEY);
          info(
            'Signed out from another browser',
            'Your HackLab account was just logged in on another browser or device.'
          );
        }
      } catch {
        // Ignore transient network errors
      }
    };

    const intervalId = window.setInterval(verifySessionLock, 20_000);
    const onFocus = () => {
      void verifySessionLock();
    };
    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        void verifySessionLock();
      }
    };

    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      active = false;
      window.clearInterval(intervalId);
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [currentUser?.id, currentUser?.email, info]);

  const updateCurrentUserProfile = (updates: Partial<UserProfile>): boolean => {
    if (!currentUser) return false;
    const updated = DataService.updateUser(currentUser.id, updates);
    if (updated) {
      setCurrentUser(updated);
      fetch('/api/admin/update-member', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: updated.id, email: updated.email, ...updates }),
      }).catch(() => {});
      success('Profile updated', 'Your builder credentials have been saved.');
      return true;
    }
    return false;
  };

  const role: UserRole = currentUser?.role || 'TEAM_MEMBER';
  const isPresident = role === 'PRESIDENT' || role === 'SUPER_ADMIN';
  const isVP = role === 'VICE_PRESIDENT';
  const isCoreCouncil = isPresident || isVP || role === 'CORE_COUNCIL';
  const isDivisionLead = isCoreCouncil || role === 'DIVISION_LEAD';
  const isTeamMember = true;

  const canManageSystem = isPresident || isVP;
  const canManageContent = isCoreCouncil;
  const canManageDivision = isDivisionLead;

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        isAuthenticated: !!currentUser,
        authLoading,
        role,
        isPresident,
        isVP,
        isCoreCouncil,
        isDivisionLead,
        isTeamMember,
        canManageSystem,
        canManageContent,
        canManageDivision,
        login,
        resetPassword,
        logout,
        updateCurrentUserProfile,
        refreshUserData,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
