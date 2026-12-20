import React, { useEffect, useMemo, useState } from 'react';
import { DataService } from '../../../services/dataService';
import { ActivityLog, UserProfile } from '../../../types';
import {
  Activity,
  Clock,
  Coins,
  PlayCircle,
  RotateCcw,
  Search,
  Users,
} from 'lucide-react';

interface MemberTelemetry {
  userId: string;
  email: string;
  memberId: string;
  fullName: string;
  lastLoginAt: string;
  lastActiveAt: string;
  totalSeconds: number;
  lecturesCount: number;
  lecturesWatched: string[];
  lastTab?: string;
}

function formatDuration(totalSeconds: number): string {
  if (!totalSeconds || totalSeconds <= 0) return '0m';
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;
  if (hrs > 0) return `${hrs}h ${mins}m`;
  if (mins > 0) return `${mins}m ${secs}s`;
  return `${secs}s`;
}

function formatRelative(iso?: string): string {
  if (!iso) return 'Never';
  const diffMs = Date.now() - new Date(iso).getTime();
  if (diffMs < 120_000) return 'Online now';
  const mins = Math.floor(diffMs / 60_000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export const ActivityLogsTab: React.FC = () => {
  const [subTab, setSubTab] = useState<'members' | 'feed'>('members');
  const [users, setUsers] = useState<UserProfile[]>(() => DataService.getUsers());
  const [telemetry, setTelemetry] = useState<Record<string, MemberTelemetry>>({});
  const [cloudFeed, setCloudFeed] = useState<ActivityLog[]>([]);
  const [localLogs, setLocalLogs] = useState<ActivityLog[]>(() => DataService.getActivityLogs());
  const [search, setSearch] = useState('');
  const [moduleFilter, setModuleFilter] = useState('all');
  const [loading, setLoading] = useState(false);

  const loadTelemetry = async () => {
    setLoading(true);
    try {
      await DataService.syncFromSupabase();
      setUsers(DataService.getUsers());
      setLocalLogs(DataService.getActivityLogs());

      const res = await fetch('/api/telemetry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'fetch' }),
      });
      if (res.ok) {
        const data = (await res.json()) as {
          ok?: boolean;
          telemetry?: Record<string, MemberTelemetry>;
          feed?: ActivityLog[];
        };
        if (data.ok) {
          if (data.telemetry) setTelemetry(data.telemetry);
          if (Array.isArray(data.feed)) setCloudFeed(data.feed);
        }
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTelemetry();
  }, []);

  const memberRows = useMemo(() => {
    return users
      .map((u) => {
        const byEmail = telemetry[(u.email || '').trim().toLowerCase()];
        const byId = telemetry[(u.id || '').trim().toLowerCase()];
        const t = byEmail || byId;
        return {
          user: u,
          telemetry: t,
          lastLoginAt: t?.lastLoginAt,
          lastActiveAt: t?.lastActiveAt,
          totalSeconds: t?.totalSeconds || 0,
          lecturesCount: t?.lecturesCount || 0,
          lecturesWatched: t?.lecturesWatched || [],
          lastTab: t?.lastTab,
          points: u.points && u.points > 0 ? u.points : 100,
        };
      })
      .filter((row) => {
        const q = search.trim().toLowerCase();
        if (!q) return true;
        return (
          row.user.fullName.toLowerCase().includes(q) ||
          row.user.email.toLowerCase().includes(q) ||
          row.user.memberId.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        const ta = a.lastActiveAt ? new Date(a.lastActiveAt).getTime() : 0;
        const tb = b.lastActiveAt ? new Date(b.lastActiveAt).getTime() : 0;
        return tb - ta;
      });
  }, [users, telemetry, search]);

  const combinedFeed = useMemo(() => {
    const map = new Map<string, ActivityLog>();
    [...cloudFeed, ...localLogs].forEach((item) => {
      map.set(item.id, item);
    });
    return Array.from(map.values()).sort(
      (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );
  }, [cloudFeed, localLogs]);

  const filteredLogs = combinedFeed.filter((log) => {
    const q = search.trim().toLowerCase();
    const matchesSearch =
      q === '' ||
      log.userName.toLowerCase().includes(q) ||
      log.action.toLowerCase().includes(q) ||
      log.details.toLowerCase().includes(q);
    const matchesModule = moduleFilter === 'all' || log.module === moduleFilter;
    return matchesSearch && matchesModule;
  });

  const analytics = useMemo(() => {
    const now = Date.now();
    const onlineCount = memberRows.filter(
      (r) => r.lastActiveAt && now - new Date(r.lastActiveAt).getTime() < 120_000
    ).length;
    const activeTodayCount = memberRows.filter(
      (r) => r.lastActiveAt && now - new Date(r.lastActiveAt).getTime() < 86_400_000
    ).length;
    const totalSeconds = memberRows.reduce((acc, r) => acc + r.totalSeconds, 0);
    const totalLectures = memberRows.reduce((acc, r) => acc + r.lecturesCount, 0);

    const topByTime = [...memberRows]
      .sort((a, b) => b.totalSeconds - a.totalSeconds)
      .slice(0, 6);
    const maxSec = Math.max(60, ...topByTime.map((r) => r.totalSeconds));

    // Daily events for last 14 days
    const countsByDay: Record<string, number> = {};
    for (const log of combinedFeed) {
      const k = String(log.timestamp || '').slice(0, 10);
      if (k) countsByDay[k] = (countsByDay[k] || 0) + 1;
    }
    const last14: Array<{ date: string; day: string; count: number }> = [];
    for (let i = 13; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const k = d.toISOString().slice(0, 10);
      last14.push({
        date: k,
        day: d.toLocaleDateString('en-US', { day: 'numeric' }),
        count: countsByDay[k] || 0,
      });
    }
    const maxDayCount = Math.max(5, ...last14.map((d) => d.count));

    return {
      onlineCount,
      activeTodayCount,
      totalSeconds,
      totalLectures,
      topByTime,
      maxSec,
      last14,
      maxDayCount,
    };
  }, [memberRows, combinedFeed]);

  const modules = ['all', ...Array.from(new Set(combinedFeed.map((l) => l.module)))];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-white">Member Activity &amp; Audit Logs</h2>
          <p className="text-xs text-[#9CA3AF] mt-0.5">
            Track last logins, active dashboard time, lectures watched, and point history across all devices.
          </p>
        </div>

        <button
          onClick={loadTelemetry}
          disabled={loading}
          className="px-3.5 py-2 rounded-xl bg-white/[0.04] hover:bg-white/10 text-white border border-white/10 text-xs font-mono flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
        >
          <RotateCcw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>{loading ? 'Syncing...' : 'Refresh Activity'}</span>
        </button>
      </div>

      {/* Executive KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl border border-white/10 bg-[#090B10] space-y-1">
          <div className="flex items-center justify-between text-xs text-[#9CA3AF]">
            <span>Online Now</span>
            <Users className="w-4 h-4 text-[#38BDF8]" />
          </div>
          <p className="text-2xl font-extrabold text-white tabular-nums">{analytics.onlineCount}</p>
          <p className="text-[11px] font-mono text-[#38BDF8]">
            {analytics.activeTodayCount} active today
          </p>
        </div>

        <div className="p-5 rounded-2xl border border-white/10 bg-[#090B10] space-y-1">
          <div className="flex items-center justify-between text-xs text-[#9CA3AF]">
            <span>Total Team Time</span>
            <Clock className="w-4 h-4 text-[#38BDF8]" />
          </div>
          <p className="text-2xl font-extrabold text-white tabular-nums">
            {formatDuration(analytics.totalSeconds)}
          </p>
          <p className="text-[11px] font-mono text-[#9CA3AF]">
            Across {memberRows.length} members
          </p>
        </div>

        <div className="p-5 rounded-2xl border border-white/10 bg-[#090B10] space-y-1">
          <div className="flex items-center justify-between text-xs text-[#9CA3AF]">
            <span>Lectures Watched</span>
            <PlayCircle className="w-4 h-4 text-[#38BDF8]" />
          </div>
          <p className="text-2xl font-extrabold text-white tabular-nums">
            {analytics.totalLectures}
          </p>
          <p className="text-[11px] font-mono text-[#9CA3AF]">Learn by HackLab completions</p>
        </div>

        <div className="p-5 rounded-2xl border border-white/10 bg-[#090B10] space-y-1">
          <div className="flex items-center justify-between text-xs text-[#9CA3AF]">
            <span>Logged Events</span>
            <Activity className="w-4 h-4 text-[#38BDF8]" />
          </div>
          <p className="text-2xl font-extrabold text-white tabular-nums">{combinedFeed.length}</p>
          <p className="text-[11px] font-mono text-[#9CA3AF]">Audit &amp; point events</p>
        </div>
      </div>

      {/* Graphs Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Top Builders by Dashboard Time */}
        <div className="p-5 rounded-2xl border border-white/10 bg-[#090B10] space-y-3.5">
          <div>
            <h3 className="text-sm font-bold text-white">Top Builders by Time Logged</h3>
            <p className="text-[11px] text-[#9CA3AF]">Who spent the most time active on the portal.</p>
          </div>
          <div className="space-y-3">
            {analytics.topByTime.map((row) => {
              const pct = row.totalSeconds > 0 ? Math.max(4, Math.round((row.totalSeconds / analytics.maxSec) * 100)) : 2;
              return (
                <div key={row.user.id} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-white truncate">
                      {row.user.fullName}{' '}
                      <span className="text-[10px] font-mono text-[#9CA3AF] font-normal">
                        {row.user.memberId}
                      </span>
                    </span>
                    <span className="font-mono text-[#38BDF8] text-[11px] shrink-0">
                      {formatDuration(row.totalSeconds)}
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-white/[0.05] overflow-hidden">
                    <div
                      style={{ width: `${pct}%` }}
                      className="h-full rounded-full bg-gradient-to-r from-[#0055FF] to-[#38BDF8] transition-all duration-500"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 14-Day Team Activity Bar Graph */}
        <div className="p-5 rounded-2xl border border-white/10 bg-[#090B10] flex flex-col justify-between gap-4">
          <div>
            <h3 className="text-sm font-bold text-white">Daily Team Activity (Last 14 Days)</h3>
            <p className="text-[11px] text-[#9CA3AF]">Total actions &amp; sessions logged per day.</p>
          </div>
          <div className="h-40 flex items-end gap-2">
            {analytics.last14.map((d) => {
              const pct = d.count > 0 ? Math.max(8, Math.round((d.count / analytics.maxDayCount) * 100)) : 4;
              return (
                <div key={d.date} className="flex-1 h-full flex flex-col items-center justify-end gap-1 group">
                  <span className="text-[9px] font-mono text-[#38BDF8] opacity-0 group-hover:opacity-100 transition-opacity">
                    {d.count}
                  </span>
                  <div className="w-full flex-1 flex items-end justify-center">
                    <div
                      style={{ height: `${pct}%` }}
                      className={`w-full max-w-[20px] rounded-t transition-all ${
                        d.count > 0
                          ? 'bg-gradient-to-t from-[#0055FF] to-[#38BDF8] group-hover:brightness-110'
                          : 'bg-white/[0.06]'
                      }`}
                    />
                  </div>
                  <span className="text-[9px] font-mono text-[#9CA3AF]">{d.day}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Sub-Tabs */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setSubTab('members')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-2 border cursor-pointer transition-all ${
            subTab === 'members'
              ? 'bg-[#0066FF]/15 border-[#0066FF]/40 text-white'
              : 'bg-white/[0.02] border-white/10 text-[#9CA3AF] hover:text-white'
          }`}
        >
          <Users className="w-3.5 h-3.5 text-[#38BDF8]" />
          <span>Member Telemetry ({memberRows.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setSubTab('feed')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-2 border cursor-pointer transition-all ${
            subTab === 'feed'
              ? 'bg-[#0066FF]/15 border-[#0066FF]/40 text-white'
              : 'bg-white/[0.02] border-white/10 text-[#9CA3AF] hover:text-white'
          }`}
        >
          <Activity className="w-3.5 h-3.5 text-[#38BDF8]" />
          <span>Full Activity &amp; Points Feed ({combinedFeed.length})</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-2xl border border-white/10 bg-[#0B0B0E] flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-[#9CA3AF] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder={
              subTab === 'members'
                ? 'Search member name, ID, email...'
                : 'Search by user, action, details...'
            }
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none focus:border-[#0066FF]"
          />
        </div>

        {subTab === 'feed' && (
          <select
            value={moduleFilter}
            onChange={(e) => setModuleFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none cursor-pointer"
          >
            {modules.map((m) => (
              <option key={m} value={m} className="bg-[#0B0B0E]">
                Module: {m.toUpperCase()}
              </option>
            ))}
          </select>
        )}
      </div>

      {subTab === 'members' ? (
        <div className="rounded-2xl border border-white/10 bg-[#0B0B0E] overflow-x-auto shadow-xl">
          <table className="w-full text-left text-xs min-w-[720px]">
            <thead className="border-b border-white/10 bg-white/[0.02] text-[#9CA3AF] font-mono uppercase text-[10px]">
              <tr>
                <th className="py-3 px-4">Builder</th>
                <th className="py-3 px-4">Last Login / Seen</th>
                <th className="py-3 px-4">Dashboard Time</th>
                <th className="py-3 px-4">Lectures Watched</th>
                <th className="py-3 px-4">Last Tab</th>
                <th className="py-3 px-4 text-right">Hack Points</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06] text-white/90">
              {memberRows.map(({ user, lastLoginAt, lastActiveAt, totalSeconds, lecturesCount, lecturesWatched, lastTab, points }) => {
                const isOnline =
                  lastActiveAt && Date.now() - new Date(lastActiveAt).getTime() < 120_000;
                return (
                  <tr key={user.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="relative shrink-0">
                          <img
                            src={user.avatarUrl}
                            alt={user.fullName}
                            className="w-8 h-8 rounded-full object-cover border border-white/15"
                          />
                          {isOnline && (
                            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-[#0B0B0E]" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-white truncate">{user.fullName}</p>
                          <p className="text-[10px] font-mono text-[#9CA3AF]">
                            {user.memberId} • {user.email}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <p className={`text-xs font-mono ${isOnline ? 'text-emerald-400 font-bold' : 'text-white'}`}>
                        {formatRelative(lastActiveAt || lastLoginAt)}
                      </p>
                      {lastLoginAt && (
                        <p className="text-[10px] font-mono text-[#9CA3AF]">
                          {new Date(lastLoginAt).toLocaleString([], {
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </p>
                      )}
                    </td>
                    <td className="py-3 px-4 font-mono text-xs">
                      <span className="inline-flex items-center gap-1.5 text-zinc-200">
                        <Clock className="w-3.5 h-3.5 text-[#38BDF8]" />
                        <span>{formatDuration(totalSeconds)}</span>
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="space-y-1">
                        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-white/[0.04] border border-white/10 font-mono text-[11px] text-[#38BDF8]">
                          <PlayCircle className="w-3 h-3" />
                          <span>{lecturesCount} watched</span>
                        </span>
                        {lecturesWatched.length > 0 && (
                          <p className="text-[10px] text-[#9CA3AF] truncate max-w-[200px]" title={lecturesWatched.join(', ')}>
                            {lecturesWatched.join(', ')}
                          </p>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-4 font-mono text-[11px] text-[#9CA3AF] uppercase">
                      {lastTab || '—'}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-xs font-bold text-white">
                      <span className="inline-flex items-center gap-1">
                        <Coins className="w-3 h-3 text-[#38BDF8]" />
                        <span>{points}</span>
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="rounded-2xl border border-white/10 bg-[#0B0B0E] overflow-x-auto shadow-xl">
          <table className="w-full text-left text-xs min-w-[680px]">
            <thead className="border-b border-white/10 bg-white/[0.02] text-[#9CA3AF] font-mono uppercase text-[10px]">
              <tr>
                <th className="py-3 px-4">Timestamp</th>
                <th className="py-3 px-4">Operator / User</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4">Module</th>
                <th className="py-3 px-4">Action</th>
                <th className="py-3 px-4">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06] text-white/90">
              {filteredLogs.map((l) => (
                <tr key={l.id} className="hover:bg-white/[0.02] transition-colors font-mono">
                  <td className="py-3 px-4 text-[#9CA3AF] text-[11px] whitespace-nowrap">
                    {new Date(l.timestamp).toLocaleString([], {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </td>
                  <td className="py-3 px-4 font-bold text-white whitespace-nowrap">{l.userName}</td>
                  <td className="py-3 px-4">
                    <span className="text-[10px] px-2 py-0.5 rounded bg-white/[0.04] border border-white/10 text-[#9CA3AF]">
                      {l.userRole}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <span className="text-[10px] px-2 py-0.5 rounded bg-[#FFFFFF]/10 text-[#38BDF8] font-bold">
                      {l.module}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-white font-semibold">{l.action}</td>
                  <td className="py-3 px-4 text-[#9CA3AF] text-[11px] font-sans">{l.details}</td>
                </tr>
              ))}
              {filteredLogs.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-[#9CA3AF]">
                    No matching activity logs found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
