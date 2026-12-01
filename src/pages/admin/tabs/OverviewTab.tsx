import React from 'react';
import { DataService } from '../../../services/dataService';
import { useAuth } from '../../../context/AuthContext';
import {
  Users,
  Trophy,
  FolderGit2,
  Calendar,
  Sparkles,
  FileText,
  Coins,
  ArrowRight,
  TrendingUp,
  Activity,
  Shield,
  Zap,
} from 'lucide-react';

interface OverviewTabProps {
  onNavigateTab: (tabId: string) => void;
}

export const OverviewTab: React.FC<OverviewTabProps> = ({ onNavigateTab }) => {
  const { currentUser, isPresident, isVP, canManageContent } = useAuth();

  const users = DataService.getUsers();
  const applications = DataService.getApplications();
  const projects = DataService.getProjects();
  const hackathons = DataService.getHackathons();
  const events = DataService.getEvents();
  const logs = DataService.getActivityLogs().slice(0, 5);

  const activeUsersCount = users.filter((u) => u.status === 'active').length;
  const pendingAppsCount = applications.filter((a) => a.status === 'pending').length;
  const activeProjectsCount = projects.filter((p) => p.status === 'in_progress').length;
  const hackathonWinsCount = hackathons.filter((h) => h.result === 'winner' || h.result === '1st_runner_up').length;

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Welcome Banner */}
      <div className="p-6 sm:p-8 rounded-3xl border border-white/10 bg-gradient-to-r from-[#141418] via-[#0B0B0E] to-[#08080A] relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2 relative z-10">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#FFFFFF]/15 text-[#FFFFFF] border border-[#FFFFFF]/30 font-bold">
              {currentUser?.role}
            </span>
            <span className="text-xs text-[#9CA3AF] font-mono">
              ID: {currentUser?.memberId}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
            Welcome back, {currentUser?.fullName}.
          </h1>
          <p className="text-xs sm:text-sm text-[#9CA3AF] max-w-xl">
            {isPresident
              ? 'You have complete operational control over members, applications, divisions, projects, wallet karma, and website CMS.'
              : `Your workspace is configured for ${currentUser?.designation}. View your sprint assignments, division tasks, and ID credentials.`}
          </p>
        </div>

        {/* Quick action buttons */}
        <div className="flex flex-wrap items-center gap-3 relative z-10">
          {canManageContent && pendingAppsCount > 0 && (
            <button
              onClick={() => onNavigateTab('applications')}
              className="px-4 py-2 rounded-xl bg-[#FFFFFF] text-black font-bold text-xs flex items-center gap-2 hover:brightness-105 transition-all shadow-md shadow-[#FFFFFF]/20"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Review {pendingAppsCount} Applications</span>
            </button>
          )}
          <button
            onClick={() => onNavigateTab('profile')}
            className="px-4 py-2 rounded-xl bg-white/[0.04] border border-white/15 text-white font-medium text-xs hover:bg-white/10 transition-colors"
          >
            Digital ID Card
          </button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div
          onClick={() => canManageContent && onNavigateTab('members')}
          className="p-5 rounded-2xl border border-white/10 bg-[#0B0B0E] hover:border-[#FFFFFF]/30 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-[#9CA3AF] uppercase">Total Members</span>
            <Users className="w-4 h-4 text-[#FFFFFF]" />
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-white mt-2 group-hover:text-[#FFFFFF] transition-colors">
            {users.length}
          </p>
          <p className="text-[11px] text-[#9CA3AF] mt-1">
            <strong className="text-zinc-200">{activeUsersCount}</strong> active builders
          </p>
        </div>

        <div
          onClick={() => canManageContent && onNavigateTab('applications')}
          className="p-5 rounded-2xl border border-white/10 bg-[#0B0B0E] hover:border-[#FFFFFF]/30 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-[#9CA3AF] uppercase">Applications</span>
            <FileText className="w-4 h-4 text-yellow-400" />
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-white mt-2 group-hover:text-yellow-400 transition-colors">
            {applications.length}
          </p>
          <p className="text-[11px] text-[#9CA3AF] mt-1">
            <strong className="text-yellow-400">{pendingAppsCount}</strong> pending review
          </p>
        </div>

        <div
          onClick={() => onNavigateTab('projects')}
          className="p-5 rounded-2xl border border-white/10 bg-[#0B0B0E] hover:border-[#FFFFFF]/30 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-[#9CA3AF] uppercase">Projects</span>
            <FolderGit2 className="w-4 h-4 text-blue-400" />
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-white mt-2 group-hover:text-blue-400 transition-colors">
            {projects.length}
          </p>
          <p className="text-[11px] text-[#9CA3AF] mt-1">
            <strong className="text-blue-400">{activeProjectsCount}</strong> in active sprint
          </p>
        </div>

        <div
          onClick={() => canManageContent && onNavigateTab('hackathons')}
          className="p-5 rounded-2xl border border-white/10 bg-[#0B0B0E] hover:border-[#FFFFFF]/30 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-[#9CA3AF] uppercase">Hackathons</span>
            <Trophy className="w-4 h-4 text-[#FFFFFF]" />
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-white mt-2 group-hover:text-[#FFFFFF] transition-colors">
            {hackathons.length}
          </p>
          <p className="text-[11px] text-[#9CA3AF] mt-1">
            <strong className="text-[#FFFFFF]">{hackathonWinsCount}</strong> trophies & podiums
          </p>
        </div>
      </div>

      {/* Two Column Layout: Active Sprints & Recent Activities */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        {/* Active Sprints / Projects (3 Cols) */}
        <div className="lg:col-span-3 p-6 rounded-2xl border border-white/10 bg-[#0B0B0E] space-y-4">
          <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
            <div>
              <h3 className="text-base font-bold text-white">Active Division Sprints</h3>
              <p className="text-xs text-[#9CA3AF]">Live high-priority projects across Alpha, Beta, and Gamma.</p>
            </div>
            <button
              onClick={() => onNavigateTab('projects')}
              className="text-xs font-mono text-[#FFFFFF] hover:underline"
            >
              All Projects →
            </button>
          </div>

          <div className="space-y-3 pt-1">
            {projects.slice(0, 4).map((p) => (
              <div
                key={p.id}
                className="p-3.5 rounded-xl bg-white/[0.02] border border-white/[0.06] flex items-center justify-between gap-4"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-white truncate">{p.title}</span>
                    <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-[#FFFFFF]/10 text-[#FFFFFF]">
                      {p.divisionName}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#9CA3AF] truncate">{p.tagline}</p>
                </div>

                <div className="text-right shrink-0">
                  <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-white/[0.05] text-white/70">
                    {p.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Live Audit Log Feed (2 Cols) */}
        <div className="lg:col-span-2 p-6 rounded-2xl border border-white/10 bg-[#0B0B0E] space-y-4">
          <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
            <div>
              <h3 className="text-base font-bold text-white">System Activity Trail</h3>
              <p className="text-xs text-[#9CA3AF]">Real-time administrative audit logs.</p>
            </div>
            {isPresident && (
              <button
                onClick={() => onNavigateTab('logs')}
                className="text-xs font-mono text-[#FFFFFF] hover:underline"
              >
                Full Log →
              </button>
            )}
          </div>

          <div className="space-y-3 pt-1">
            {logs.map((log) => (
              <div key={log.id} className="text-xs space-y-1 pb-2 border-b border-white/[0.04]">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white/90">{log.userName}</span>
                  <span className="text-[10px] font-mono text-[#9CA3AF]">
                    {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <p className="text-[11px] text-[#9CA3AF] leading-relaxed">{log.details}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
