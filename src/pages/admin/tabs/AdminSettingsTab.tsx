import React, { useState } from 'react';
import { DataService } from '../../../services/dataService';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';
import { AdminSettings } from '../../../types';
import {
  Settings,
  Save,
  RotateCcw,
  Shield,
  Bell,
  Cpu,
  Coins,
  CheckCircle2,
} from 'lucide-react';

export const AdminSettingsTab: React.FC = () => {
  const { canManageSystem } = useAuth();
  const { success, error, info } = useToast();

  const [settings, setSettings] = useState<AdminSettings>(() => DataService.getSettings());

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    DataService.updateSettings(settings);
    success('Settings Updated', 'Platform configurations have been saved.');
  };

  const handleResetData = () => {
    if (
      window.confirm(
        'WARNING: This will reset all members, applications, tasks, and CMS content to initial demonstration presets. Continue?'
      )
    ) {
      DataService.resetToDefaults();
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-white">Platform Settings</h2>
          <p className="text-xs text-[#9CA3AF] mt-0.5">
            Configure global governance, admission criteria, Hack Points defaults, and notifications.
          </p>
        </div>

        {canManageSystem && (
          <button
            onClick={handleSave}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#FFFFFF] to-[#D4D4D8] text-black font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-[#FFFFFF]/20 hover:brightness-105 transition-all cursor-pointer"
          >
            <Save className="w-4 h-4 stroke-[2.5]" />
            <span>Save Settings</span>
          </button>
        )}
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* General Identity */}
        <div className="p-6 sm:p-8 rounded-3xl border border-white/10 bg-[#0B0B0E] space-y-4">
          <h3 className="text-base font-bold text-white">Brand & Community Identity</h3>
          <p className="text-xs text-[#9CA3AF]">Core naming tokens and tagline.</p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div>
              <label className="text-xs text-white/80 block mb-1">Community Organization Name</label>
              <input
                type="text"
                value={settings.communityName}
                onChange={(e) => setSettings({ ...settings, communityName: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none focus:border-[#FFFFFF]/50"
              />
            </div>

            <div>
              <label className="text-xs text-white/80 block mb-1">Brand Tagline</label>
              <input
                type="text"
                value={settings.brandTagline}
                onChange={(e) => setSettings({ ...settings, brandTagline: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none focus:border-[#FFFFFF]/50"
              />
            </div>
          </div>
        </div>

        {/* Membership & Admission Rules */}
        <div className="p-6 sm:p-8 rounded-3xl border border-white/10 bg-[#0B0B0E] space-y-4">
          <h3 className="text-base font-bold text-white">Membership Governance & Admission</h3>
          <p className="text-xs text-[#9CA3AF]">Control admission flows, automatic credential generation, and starting points.</p>

          <div className="space-y-4 pt-2">
            <div className="flex items-center justify-between p-3.5 rounded-xl bg-white/[0.02] border border-white/[0.06]">
              <div>
                <span className="text-xs font-bold text-white block">Allow Public Applications</span>
                <span className="text-[11px] text-[#9CA3AF]">
                  Permit prospective student builders to submit membership applications via the public site.
                </span>
              </div>
              <input
                type="checkbox"
                checked={settings.allowPublicApplications}
                onChange={(e) => setSettings({ ...settings, allowPublicApplications: e.target.checked })}
                className="w-4 h-4 accent-[#FFFFFF]"
              />
            </div>

            <div className="flex items-center justify-between p-3.5 rounded-xl bg-white/[0.02] border border-white/[0.06]">
              <div>
                <span className="text-xs font-bold text-white block">Require Manual Approval by President/Core</span>
                <span className="text-[11px] text-[#9CA3AF]">
                  Applications require approval before being converted into active builder accounts.
                </span>
              </div>
              <input
                type="checkbox"
                checked={settings.requireApplicationApproval}
                onChange={(e) => setSettings({ ...settings, requireApplicationApproval: e.target.checked })}
                className="w-4 h-4 accent-[#FFFFFF]"
              />
            </div>

            <div className="flex items-center justify-between p-3.5 rounded-xl bg-white/[0.02] border border-white/[0.06]">
              <div>
                <span className="text-xs font-bold text-white block">Auto-Issue Digital ID Credential</span>
                <span className="text-[11px] text-[#9CA3AF]">
                  Automatically generate unique HL-0000 format ID cards with verification QR codes upon enrollment.
                </span>
              </div>
              <input
                type="checkbox"
                checked={settings.autoIssueIdCard}
                onChange={(e) => setSettings({ ...settings, autoIssueIdCard: e.target.checked })}
                className="w-4 h-4 accent-[#FFFFFF]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div>
                <label className="text-xs text-white/80 block mb-1">Starting Member Hack Points</label>
                <input
                  type="number"
                  value={settings.defaultMemberPoints}
                  onChange={(e) => setSettings({ ...settings, defaultMemberPoints: Number(e.target.value) })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs text-white/80 block mb-1">Executive Notification Email</label>
                <input
                  type="email"
                  value={settings.notificationEmail}
                  onChange={(e) => setSettings({ ...settings, notificationEmail: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Danger Zone: Reset to Presets */}
        <div className="p-6 rounded-3xl border border-red-500/20 bg-red-500/[0.02] space-y-3">
          <h3 className="text-sm font-bold text-red-400">Sandbox & Demonstration Reset</h3>
          <p className="text-xs text-[#9CA3AF] leading-relaxed">
            Need to reset your demo environment back to the clean initial state with pre-populated MIT hackathons, divisions, and members?
          </p>

          <button
            type="button"
            onClick={handleResetData}
            className="px-4 py-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-400 text-xs font-mono font-bold transition-colors cursor-pointer"
          >
            Reset All Data to Demo Presets
          </button>
        </div>
      </form>
    </div>
  );
};
