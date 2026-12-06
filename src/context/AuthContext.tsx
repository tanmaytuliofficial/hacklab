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
  login: (email: string, password: string) => Promise<{ success: boolean; message: string }>;
  loginWithGoogle: () => Promise<{ success: boolean; message: string }>;
  resetPassword: (email: string) => Promise<{ success: boolean; message: string }>;
  logout: () => Promise<void>;
  updateCurrentUserProfile: (updates: Partial<UserProfile>) => boolean;
  refreshUserData: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const AUTH_USER_KEY = 'hacklab_auth_user_id';

function buildProfileFromSupabaseUser(supaUser: User): UserProfile {
  const email = supaUser.email || '';
  const registryMatch = DataService.getUsers().find(
    (u) => u.email.toLowerCase() === email.toLowerCase()
  );
  if (registryMatch) {
    return registryMatch;
  }

  const meta = supaUser.user_metadata || {};
  const fullName =
    meta.full_name || meta.name || (email ? email.split('@')[0] : 'HackLab Member');

  return {
    id: supaUser.id,
    email,
    fullName,
    avatarUrl:
      meta.avatar_url ||
      meta.picture ||
      `https://ui-avatars.com/api/?name=${encodeURIComponent(fullName)}&background=0055FF&color=FFFFFF`,
    role: 'TEAM_MEMBER',
    designation: 'Verified Builder',
    memberId: `HL-${supaUser.id.slice(0, 4).toUpperCase()}`,
    college: 'HackLab Community',
    course: 'Engineering',
    year: 'Active',
    skills: [],
    bio: '',
    status: 'active',
    points: 0,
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

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!mounted) return;
      if (session?.user) {
        const profile = buildProfileFromSupabaseUser(session.user);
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
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return;
      if (session?.user) {
        const profile = buildProfileFromSupabaseUser(session.user);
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
    email: string,
    password: string
  ): Promise<{ success: boolean; message: string }> => {
    if (!isSupabaseConfigured || !supabase) {
      return {
        success: false,
        message:
          'Authentication service is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to enable Email/Password login.',
      };
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error || !data.user) {
      return {
        success: false,
        message: error?.message || 'Invalid email or password.',
      };
    }

    const profile = buildProfileFromSupabaseUser(data.user);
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
    success(`Welcome back, ${profile.fullName}`, `Logged in as ${profile.designation}`);
    return { success: true, message: 'Authenticated successfully' };
  };

  const loginWithGoogle = async (): Promise<{ success: boolean; message: string }> => {
    if (!isSupabaseConfigured || !supabase) {
      return {
        success: false,
        message:
          'Google Sign-In requires Supabase Auth configuration (VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY).',
      };
    }

    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/team`,
      },
    });

    if (error) {
      return { success: false, message: error.message };
    }

    return { success: true, message: 'Redirecting to Google...' };
  };

  const resetPassword = async (email: string): Promise<{ success: boolean; message: string }> => {
    if (!isSupabaseConfigured || !supabase) {
      return {
        success: false,
        message: 'Authentication service is not configured (VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY).',
      };
    }

    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/team`,
    });

    if (error) {
      return { success: false, message: error.message };
    }

    return {
      success: true,
      message: `Password reset link sent to ${email.trim()}.`,
    };
  };

  const logout = async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    }
    setCurrentUserId('');
    setCurrentUser(null);
    localStorage.removeItem(AUTH_USER_KEY);
    info('Logged out', 'You have been disconnected from HackLab Command Center.');
  };

  const updateCurrentUserProfile = (updates: Partial<UserProfile>): boolean => {
    if (!currentUser) return false;
    const updated = DataService.updateUser(currentUser.id, updates);
    if (updated) {
      setCurrentUser(updated);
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
        loginWithGoogle,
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
