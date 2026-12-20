import React, { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../../../context/AuthContext';
import { DataService } from '../../../services/dataService';
import { ActivityLog } from '../../../types';
import {
  Activity,
  Clock,
  Coins,
  Flame,
  PlayCircle,
  RotateCcw,
} from 'lucide-react';

interface MemberTelemetry {
  userId: string;
  email: string;
  memberId: string;
  fullName: string;
  lastLoginAt?: string;
  lastActiveAt?: string;
  totalSeconds: number;
  lecturesCount: number;
  lecturesWatched: string[];
  lastTab?: string;
}

function formatDuration(totalSeconds: number): string {
  if (!totalSeconds || totalSeconds <= 0) return '0m';
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  if (hrs > 0) return `${hrs}h ${mins}m`;
  return `${Math.max(1, mins)}m`;
}

function toDateKey(d: Date): string {
  return d.toISOString().slice(0, 10);
}

export const MyActivityTab: React.FC = () => {
  const { currentUser } = useAuth();
  const [telemetry, setTelemetry] = useState<MemberTelemetry | null>(null);
  const [cloudFeed, setCloudFeed] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(false);

  const loadMyActivity = async () => {
    if (!currentUser) return;
    setLoading(true);
    try {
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
          const allTelemetry = Object.values(data.telemetry || {});
          const mine = allTelemetry.find(
            (t) =>
              t.email?.toLowerCase() === currentUser.email.toLowerCase() ||
              t.userId === currentUser.id ||
              t.memberId === currentUser.memberId
          );
          if (mine) setTelemetry(mine);

          const myFeed = (data.feed || []).filter(
            (f: any) =>
              f.userId === currentUser.id ||
              f.email?.toLowerCase() === currentUser.email.toLowerCase() ||
              f.userName === currentUser.fullName
          );
          setCloudFeed(myFeed);
        }
      }
    } catch {
      // Fallback to local logs
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMyActivity();
  }, [currentUser?.id]);

  const allMyLogs = useMemo(() => {
    if (!currentUser) return [];
    const local = DataService.getActivityLogs().filter(
      (l) =>
        l.userId === currentUser.id ||
        l.userName === currentUser.fullName
    );
    const merged = [...cloudFeed, ...local];
    const seen = new Set<string>();
    return merged
      .filter((item) => {
        const key = `${item.id}-${item.timestamp}`;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      })
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }, [cloudFeed, currentUser]);

  // Build 84-day (12 weeks) heatmap + 14-day bar chart data
  const { heatmapDays, last14Days, activeDaysCount, streakDays } = useMemo(() => {
    const countsByDay: Record<string, { actions: number; minutes: number }> = {};
    for (const log of allMyLogs) {
      const key = String(log.timestamp || '').slice(0, 10);
      if (!key) continue;
      if (!countsByDay[key]) countsByDay[key] = { actions: 0, minutes: 0 };
      countsByDay[key].actions += 1;
      countsByDay[key].minutes += 8;
    }

    const todayKey = toDateKey(new Date());
    const todayMinsFromTelemetry = Math.round((telemetry?.totalSeconds || 0) / 60);
    if (!countsByDay[todayKey]) countsByDay[todayKey] = { actions: 1, minutes: 0 };
    countsByDay[todayKey].minutes = Math.max(countsByDay[todayKey].minutes, todayMinsFromTelemetry);

    const days84: Array<{ date: string; label: string; actions: number; minutes: number }> = [];
    for (let i = 83; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = toDateKey(d);
      const entry = countsByDay[key] || { actions: 0, minutes: 0 };
      days84.push({
        date: key,
        label: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        actions: entry.actions,
        minutes: entry.minutes,
      });
    }

    let streak = 0;
    for (let i = days84.length - 1; i >= 0; i--) {
      if (days84[i].actions > 0 || days84[i].minutes > 0) streak += 1;
      else break;
    }

    const activeCount = days84.filter((d) => d.actions > 0 || d.minutes > 0).length;
    return {
      heatmapDays: days84,
      last14Days: days84.slice(-14),
      activeDaysCount: activeCount,
      streakDays: streak,
    };
  }, [allMyLogs, telemetry]);

  const maxMinutes14 = Math.max(30, ...last14Days.map((d) => d.minutes));

  const getHeatColor = (minutes: number, actions: number) => {
    const score = minutes + actions * 5;
    if (score <= 0) return 'bg-white/[0.04] border-white/[0.05]';
    if (score < 15) return 'bg-[#0055FF]/30 border-[#0055FF]/40';
    if (score < 45) return 'bg-[#0066FF]/55 border-[#38BDF8]/40';
    if (score < 90) return 'bg-[#0088FF]/80 border-[#38BDF8]/60';
    return 'bg-[#38BDF8] border-[#67E8F9] shadow-[0_0_8px_rgba(56,189,248,0.45)]';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-white flex items-center gap-2.5">
            <Activity className="w-6 h-6 text-[#38BDF8]" />
            <span>My Activity &amp; Sessions</span>
          </h2>
          <p className="text-xs text-[#9CA3AF] mt-0.5">
            Track your login time, daily work streaks, activity heatmap, and recent actions.
          </p>
        </div>

        <button
          type="button"
          onClick={loadMyActivity}
          disabled={loading}
          className="px-4 py-2 rounded-xl bg-white/[0.04] hover:bg-white/10 border border-white/10 text-xs font-semibold text-white inline-flex items-center gap-2 cursor-pointer self-start sm:self-auto"
        >
          <RotateCcw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl border border-white/10 bg-[#0B0B0E] space-y-1">
          <div className="flex items-center justify-between text-xs text-[#9CA3AF]">
            <span>Total Time Logged</span>
            <Clock className="w-4 h-4 text-[#38BDF8]" />
          </div>
          <p className="text-2xl font-extrabold text-white tabular-nums">
            {formatDuration(telemetry?.totalSeconds || 0)}
          </p>
          <p className="text-[11px] font-mono text-emerald-400">Session active now</p>
        </div>

        <div className="p-5 rounded-2xl border border-white/10 bg-[#0B0B0E] space-y-1">
          <div className="flex items-center justify-between text-xs text-[#9CA3AF]">
            <span>Current Streak</span>
            <Flame className="w-4 h-4 text-amber-400" />
          </div>
          <p className="text-2xl font-extrabold text-white tabular-nums">
            {streakDays} {streakDays === 1 ? 'day' : 'days'}
          </p>
          <p className="text-[11px] font-mono text-[#9CA3AF]">{activeDaysCount} active days (84d)</p>
        </div>

        <div className="p-5 rounded-2xl border border-white/10 bg-[#0B0B0E] space-y-1">
          <div className="flex items-center justify-between text-xs text-[#9CA3AF]">
            <span>Lectures Watched</span>
            <PlayCircle className="w-4 h-4 text-[#38BDF8]" />
          </div>
          <p className="text-2xl font-extrabold text-white tabular-nums">
            {telemetry?.lecturesCount || 0}
          </p>
          <p className="text-[11px] font-mono text-[#9CA3AF]">+10 Hack Points each</p>
        </div>

        <div className="p-5 rounded-2xl border border-white/10 bg-[#0B0B0E] space-y-1">
          <div className="flex items-center justify-between text-xs text-[#9CA3AF]">
            <span>Hack Points</span>
            <Coins className="w-4 h-4 text-[#38BDF8]" />
          </div>
          <p className="text-2xl font-extrabold text-white tabular-nums">
            {currentUser?.points || 100} pts
          </p>
          <p className="text-[11px] font-mono text-[#9CA3AF]">
            ID: {currentUser?.memberId}
          </p>
        </div>
      </div>

      {/* 12-Week Activity Heatmap */}
      <div className="p-6 rounded-2xl border border-white/10 bg-[#0B0B0E] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-white">12-Week Activity Heatmap</h3>
            <p className="text-[11px] text-[#9CA3AF]">
              Daily login time &amp; workspace contributions over the last 84 days.
            </p>
          </div>
          <div className="flex items-center gap-1.5 text-[10px] font-mono text-[#9CA3AF]">
            <span>Less</span>
            <span className="w-3 h-3 rounded bg-white/[0.04] border border-white/[0.05]" />
            <span className="w-3 h-3 rounded bg-[#0055FF]/30" />
            <span className="w-3 h-3 rounded bg-[#0066FF]/55" />
            <span className="w-3 h-3 rounded bg-[#0088FF]/80" />
            <span className="w-3 h-3 rounded bg-[#38BDF8]" />
            <span>More</span>
          </div>
        </div>

        <div className="grid grid-cols-12 sm:grid-cols-14 md:grid-cols-21 lg:grid-cols-28 gap-1.5">
          {heatmapDays.map((day) => (
            <div
              key={day.date}
              title={`${day.label}: ${day.minutes}m worked, ${day.actions} actions`}
              className={`aspect-square rounded-[4px] border transition-transform hover:scale-110 ${getHeatColor(
                day.minutes,
                day.actions
              )}`}
            />
          ))}
        </div>
      </div>

      {/* 14-Day Daily Work Time Bar Chart */}
      <div className="p-6 rounded-2xl border border-white/10 bg-[#0B0B0E] space-y-4">
        <div>
          <h3 className="text-sm font-bold text-white">Daily Work Time (Last 14 Days)</h3>
          <p className="text-[11px] text-[#9CA3AF]">Minutes spent logged in &amp; shipping.</p>
        </div>

        <div className="h-44 flex items-end gap-2 pt-4">
          {last14Days.map((day) => {
            const pct = Math.max(6, Math.round((day.minutes / maxMinutes14) * 100));
            return (
              <div key={day.date} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end group">
                <span className="text-[9px] font-mono text-[#38BDF8] opacity-0 group-hover:opacity-100 transition-opacity">
                  {day.minutes}m
                </span>
                <div className="w-full max-w-[26px] flex-1 flex items-end">
                  <div
                    style={{ height: `${day.minutes > 0 ? pct : 4}%` }}
                    className={`w-full rounded-t-md transition-all ${
                      day.minutes > 0
                        ? 'bg-gradient-to-t from-[#0055FF] to-[#38BDF8] group-hover:brightness-110'
                        : 'bg-white/[0.06]'
                    }`}
                  />
                </div>
                <span className="text-[9px] font-mono text-[#9CA3AF] truncate">
                  {day.label.split(' ')[1]}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Recent Session Actions */}
      <div className="p-6 rounded-2xl border border-white/10 bg-[#0B0B0E] space-y-3">
        <h3 className="text-sm font-bold text-white">Recent Session Actions</h3>
        {allMyLogs.length === 0 ? (
          <p className="text-xs text-[#9CA3AF] py-4">
            No recorded actions yet — watch a lecture, update a project, or explore tabs to see your timeline.
          </p>
        ) : (
          <div className="divide-y divide-white/[0.06]">
            {allMyLogs.slice(0, 12).map((log, i) => (
              <div key={`${log.id}-${i}`} className="py-2.5 flex items-center justify-between gap-4 text-xs">
                <div className="min-w-0">
                  <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-[#0055FF]/15 text-[#38BDF8] mr-2">
                    {log.module || 'SESSION'}
                  </span>
                  <span className="text-white/90">{log.details || log.action}</span>
                </div>
                <span className="text-[10px] font-mono text-[#9CA3AF] shrink-0">
                  {new Date(log.timestamp).toLocaleString('en-IN', {
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
