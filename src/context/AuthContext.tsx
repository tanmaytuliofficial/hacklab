import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { UserProfile, UserRole } from '../types';
import { DataService } from '../services/dataService';
import { useToast } from './ToastContext';

interface AuthContextValue {
  currentUser: UserProfile | null;
  isAuthenticated: boolean;
  role: UserRole;
  isPresident: boolean;
  isVP: boolean;
  isCoreCouncil: boolean;
  isDivisionLead: boolean;
  isTeamMember: boolean;
  canManageSystem: boolean; // President or VP
  canManageContent: boolean; // President, VP, Core Council
  canManageDivision: boolean; // President, VP, or Division Lead
  login: (email: string, password?: string) => Promise<{ success: boolean; message: string }>;
  logout: () => void;
  switchPersona: (userId: string) => void;
  updateCurrentUserProfile: (updates: Partial<UserProfile>) => boolean;
  refreshUserData: () => void;
  availablePersonas: UserProfile[];
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const AUTH_USER_KEY = 'hacklab_auth_user_id';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { success, info } = useToast();
  const [currentUserId, setCurrentUserId] = useState<string>(() => {
    return localStorage.getItem(AUTH_USER_KEY) || 'usr-001'; // Default: Ethan Carter (President)
  });
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => {
    return DataService.getUser(currentUserId) || DataService.getUsers()[0] || null;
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
    const handleDataChange = () => {
      refreshUserData();
    };
    window.addEventListener('hacklab:data-changed', handleDataChange);
    return () => window.removeEventListener('hacklab:data-changed', handleDataChange);
  }, [refreshUserData]);

  const login = async (email: string, _password?: string): Promise<{ success: boolean; message: string }> => {
    const users = DataService.getUsers();
    const found = users.find((u) => u.email.toLowerCase() === email.toLowerCase());

    if (!found) {
      return { success: false, message: 'Invalid credentials or account not found in HackLab registry.' };
    }

    if (found.status === 'suspended') {
      return { success: false, message: 'Your HackLab builder account has been suspended by administration.' };
    }

    setCurrentUserId(found.id);
    setCurrentUser(found);
    localStorage.setItem(AUTH_USER_KEY, found.id);
    success(`Welcome back, ${found.fullName}`, `Logged in as ${found.designation}`);
    return { success: true, message: 'Authenticated successfully' };
  };

  const logout = () => {
    setCurrentUserId('');
    setCurrentUser(null);
    localStorage.removeItem(AUTH_USER_KEY);
    info('Logged out', 'You have been disconnected from HackLab Command Center.');
  };

  const switchPersona = (userId: string) => {
    const user = DataService.getUser(userId);
    if (user) {
      setCurrentUserId(user.id);
      setCurrentUser(user);
      localStorage.setItem(AUTH_USER_KEY, user.id);
      success(`Switched role to ${user.fullName}`, `${user.designation} (${user.role})`);
    }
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

  const availablePersonas = DataService.getUsers();

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        isAuthenticated: !!currentUser,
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
        logout,
        switchPersona,
        updateCurrentUserProfile,
        refreshUserData,
        availablePersonas,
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
