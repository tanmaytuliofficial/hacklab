import React, { useState } from 'react';
import { useAuth } from '../../../context/AuthContext';
import { useTheme } from '../../../context/ThemeContext';
import { useToast } from '../../../context/ToastContext';
import { usePwaInstall } from '../../../components/common/PwaInstallBanner';
import { isSupabaseConfigured, supabase } from '../../../lib/supabase';
import { Download, Lock, LogOut, Moon, Settings, Shield, Sun } from 'lucide-react';

export const MemberSettingsTab: React.FC = () => {
  const { currentUser, logout } = useAuth();
  const { isDark, setTheme } = useTheme();
  const { success, error } = useToast();
  const { canInstall, installed, triggerInstall } = usePwaInstall();

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [updatingPassword, setUpdatingPassword] = useState(false);

  if (!currentUser) return null;

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.trim().length < 6) {
      error('Password Too Short', 'Use at least 6 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      error('Passwords Do Not Match', 'Both password fields must match.');
      return;
    }

    if (!isSupabaseConfigured || !supabase) {
      error('Unavailable', 'Supabase Auth is not configured.');
      return;
    }

    setUpdatingPassword(true);
    try {
      const { error: authErr } = await supabase.auth.updateUser({
        password: newPassword.trim(),
      });
      if (authErr) {
        error('Password Update Failed', authErr.message);
      } else {
        success('Password Updated', 'Your HackLab login password has been updated.');
        setNewPassword('');
        setConfirmPassword('');
      }
    } catch {
      error('Password Update Failed', 'Unable to update password right now.');
    } finally {
      setUpdatingPassword(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2.5">
          <Settings className="w-6 h-6 text-[#38BDF8]" />
          <span>Settings</span>
        </h1>
        <p className="text-xs text-[#9CA3AF] mt-1">
          Manage your Command Center appearance, account password, and mobile app preferences.
        </p>
      </div>

      {/* Appearance */}
      <div className="rounded-2xl border border-white/10 bg-[#0B0B0E] p-6 space-y-4">
        <div>
          <h2 className="text-sm font-bold text-white">Appearance</h2>
          <p className="text-xs text-[#9CA3AF] mt-0.5">
            Switch between Dark and Light mode inside HackLab Team.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setTheme('dark')}
            className={`p-3.5 rounded-xl border text-left flex items-center gap-3 transition-all cursor-pointer ${
              isDark
                ? 'bg-[#0066FF]/15 border-[#0066FF]/50 text-white'
                : 'bg-white/[0.02] border-white/10 text-[#9CA3AF] hover:text-white'
            }`}
          >
            <Moon className="w-4 h-4 text-[#38BDF8]" />
            <div>
              <p className="text-xs font-bold">Dark Mode</p>
              <p className="text-[11px] opacity-75">Default obsidian theme</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setTheme('light')}
            className={`p-3.5 rounded-xl border text-left flex items-center gap-3 transition-all cursor-pointer ${
              !isDark
                ? 'bg-[#0066FF]/15 border-[#0066FF]/50 text-white'
                : 'bg-white/[0.02] border-white/10 text-[#9CA3AF] hover:text-white'
            }`}
          >
            <Sun className="w-4 h-4 text-amber-400" />
            <div>
              <p className="text-xs font-bold">Light Mode</p>
              <p className="text-[11px] opacity-75">Clean daylight workspace</p>
            </div>
          </button>
        </div>
      </div>

      {/* Password Update */}
      <form
        onSubmit={handlePasswordChange}
        className="rounded-2xl border border-white/10 bg-[#0B0B0E] p-6 space-y-4"
      >
        <div className="flex items-center gap-2">
          <Lock className="w-4 h-4 text-[#38BDF8]" />
          <h2 className="text-sm font-bold text-white">Change Password</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-white/80 block mb-1">New Password</label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none focus:border-[#0066FF]"
            />
          </div>
          <div>
            <label className="text-xs text-white/80 block mb-1">Confirm Password</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter password"
              className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none focus:border-[#0066FF]"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={updatingPassword}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#0055FF] to-[#0099FF] text-white text-xs font-bold hover:brightness-110 disabled:opacity-50 cursor-pointer"
          >
            {updatingPassword ? 'Updating...' : 'Update Password'}
          </button>
        </div>
      </form>

      {/* Account & Mobile App */}
      <div className="rounded-2xl border border-white/10 bg-[#0B0B0E] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-mono text-[#38BDF8]">
            <Shield className="w-3.5 h-3.5" />
            <span>
              {currentUser.memberId} • {currentUser.role.replace(/_/g, ' ')}
            </span>
          </div>
          <p className="text-xs text-[#9CA3AF]">{currentUser.email}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {canInstall && !installed && (
            <button
              type="button"
              onClick={triggerInstall}
              className="px-3.5 py-2 rounded-xl border border-[#0066FF]/40 bg-[#0066FF]/15 text-[#38BDF8] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Install as App</span>
            </button>
          )}
          <button
            type="button"
            onClick={logout}
            className="px-3.5 py-2 rounded-xl border border-red-500/30 bg-red-500/10 text-red-400 text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-red-500/20 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    </div>
  );
};
