import React, { useEffect, useMemo, useState } from 'react';
import { DataService } from '../../../services/dataService';
import { useAuth } from '../../../context/AuthContext';
import { UserProfile } from '../../../types';
import {
  Award,
  Coins,
  Crown,
  GitCommit,
  PlayCircle,
  RefreshCw,
  Search,
  Sparkles,
  Trophy,
  Zap,
} from 'lucide-react';

export const LeaderboardTab: React.FC = () => {
  const { currentUser } = useAuth();
  const [users, setUsers] = useState<UserProfile[]>(() => DataService.getUsers());
  const [search, setSearch] = useState('');
  const [syncing, setSyncing] = useState(false);

  const handleSync = async () => {
    setSyncing(true);
    try {
      await DataService.syncFromSupabase();
      setUsers(DataService.getUsers());
    } finally {
      setSyncing(false);
    }
  };

  useEffect(() => {
    handleSync();
  }, []);

  const rankedMembers = useMemo(() => {
    return users
      .filter((u) => u.status === 'active')
      .map((u) => ({
        ...u,
        effectivePoints: u.points && u.points > 0 ? u.points : 100,
      }))
      .sort((a, b) => {
        if (b.effectivePoints !== a.effectivePoints) {
          return b.effectivePoints - a.effectivePoints;
        }
        return new Date(a.joinedAt).getTime() - new Date(b.joinedAt).getTime();
      });
  }, [users]);

  const filteredRanked = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return rankedMembers.map((m, idx) => ({ ...m, rank: idx + 1 }));
    return rankedMembers
      .map((m, idx) => ({ ...m, rank: idx + 1 }))
      .filter(
        (m) =>
          m.fullName.toLowerCase().includes(q) ||
          m.memberId.toLowerCase().includes(q) ||
          m.designation.toLowerCase().includes(q)
      );
  }, [rankedMembers, search]);

  const myRankIndex = rankedMembers.findIndex(
    (m) => m.id === currentUser?.id || m.email.toLowerCase() === (currentUser?.email || '').toLowerCase()
  );
  const myEntry = myRankIndex >= 0 ? rankedMembers[myRankIndex] : null;
  const aboveEntry = myRankIndex > 0 ? rankedMembers[myRankIndex - 1] : null;
  const topThree = rankedMembers.slice(0, 3);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2.5">
            <Trophy className="w-6 h-6 text-[#38BDF8]" />
            <span>HackLab Leaderboard</span>
          </h1>
          <p className="text-xs text-[#9CA3AF] mt-1">
            Live Hack Points standings across all active builders. Every member starts with +100 Welcome Bonus.
          </p>
        </div>

        <button
          type="button"
          onClick={handleSync}
          disabled={syncing}
          className="self-start sm:self-auto px-3.5 py-2 rounded-xl bg-white/[0.04] hover:bg-white/10 border border-white/10 text-xs font-semibold text-white inline-flex items-center gap-2 cursor-pointer disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-[#38BDF8] ${syncing ? 'animate-spin' : ''}`} />
          <span>{syncing ? 'Syncing...' : 'Refresh Ranks'}</span>
        </button>
      </div>

      {/* Your Standing Banner */}
      {myEntry && (
        <div className="p-5 rounded-2xl border border-[#0066FF]/35 bg-[#0066FF]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-[#0055FF] text-white font-mono font-black text-base flex items-center justify-center shrink-0">
              #{myRankIndex + 1}
            </div>
            <div>
              <p className="text-xs font-mono uppercase tracking-wider text-[#38BDF8]">
                Your Current Rank
              </p>
              <p className="text-base font-bold text-white">
                {myEntry.fullName} <span className="text-xs font-mono text-[#9CA3AF]">({myEntry.memberId})</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-5">
            {aboveEntry && aboveEntry.effectivePoints > myEntry.effectivePoints && (
              <div className="text-right hidden sm:block">
                <p className="text-[11px] text-[#9CA3AF]">To reach #{myRankIndex}</p>
                <p className="text-xs font-mono font-bold text-white">
                  +{aboveEntry.effectivePoints - myEntry.effectivePoints} pts
                </p>
              </div>
            )}
            <div className="px-4 py-2 rounded-xl bg-white/[0.06] border border-white/15 text-right">
              <p className="text-[10px] font-mono text-[#9CA3AF] uppercase">Hack Points</p>
              <p className="text-lg font-black text-white font-mono">{myEntry.effectivePoints} PTS</p>
            </div>
          </div>
        </div>
      )}

      {/* Top 3 Podium */}
      {topThree.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {topThree.map((member, index) => {
            const podiumStyles = [
              {
                ring: 'border-amber-400/40 bg-amber-500/[0.06]',
                badge: 'bg-amber-400 text-black',
                label: 'RANK #1',
              },
              {
                ring: 'border-zinc-300/30 bg-white/[0.03]',
                badge: 'bg-zinc-200 text-black',
                label: 'RANK #2',
              },
              {
                ring: 'border-orange-400/35 bg-orange-500/[0.05]',
                badge: 'bg-orange-400 text-black',
                label: 'RANK #3',
              },
            ][index];

            return (
              <div
                key={member.id}
                className={`rounded-2xl border p-5 flex items-center gap-4 ${podiumStyles.ring}`}
              >
                <div className="relative shrink-0">
                  <img
                    src={member.avatarUrl}
                    alt={member.fullName}
                    className="w-14 h-14 rounded-2xl object-cover border border-white/15"
                  />
                  <span
                    className={`absolute -top-2 -left-2 w-6 h-6 rounded-lg text-[11px] font-black flex items-center justify-center shadow ${podiumStyles.badge}`}
                  >
                    {index === 0 ? <Crown className="w-3.5 h-3.5" /> : index + 1}
                  </span>
                </div>

                <div className="min-w-0 flex-1">
                  <span className="text-[10px] font-mono font-bold text-[#38BDF8]">
                    {podiumStyles.label} • {member.memberId}
                  </span>
                  <h2 className="text-sm font-bold text-white truncate">{member.fullName}</h2>
                  <p className="text-[11px] text-[#9CA3AF] truncate">{member.designation}</p>
                  <p className="text-sm font-mono font-black text-white mt-1.5">
                    {member.effectivePoints} <span className="text-[10px] text-[#38BDF8]">PTS</span>
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Main Grid: Full Rankings + Scoring Rules */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Full Leaderboard Table */}
        <div className="lg:col-span-8 rounded-2xl border border-white/10 bg-[#0B0B0E] overflow-hidden">
          <div className="p-4 border-b border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="text-sm font-bold text-white">All Builders ({rankedMembers.length})</h2>
            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 text-[#9CA3AF] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search builder or ID..."
                className="w-full pl-8 pr-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none focus:border-[#0066FF]"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/[0.06] text-[10px] font-mono uppercase tracking-wider text-[#9CA3AF]">
                  <th className="py-3 px-4">Rank</th>
                  <th className="py-3 px-4">Builder</th>
                  <th className="py-3 px-4 hidden sm:table-cell">Role</th>
                  <th className="py-3 px-4 text-right">Hack Points</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05]">
                {filteredRanked.map((m) => {
                  const isMe = m.id === currentUser?.id;
                  return (
                    <tr
                      key={m.id}
                      className={`transition-colors ${
                        isMe ? 'bg-[#0066FF]/10' : 'hover:bg-white/[0.02]'
                      }`}
                    >
                      <td className="py-3 px-4 font-mono text-xs font-bold text-white">
                        #{m.rank}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={m.avatarUrl}
                            alt={m.fullName}
                            className="w-8 h-8 rounded-full object-cover border border-white/15 shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-white truncate">
                              {m.fullName} {isMe && <span className="text-[#38BDF8]">(You)</span>}
                            </p>
                            <p className="text-[10px] font-mono text-[#9CA3AF]">{m.memberId}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 hidden sm:table-cell text-xs text-[#9CA3AF]">
                        {m.designation}
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-xs font-black text-white">
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/[0.04] border border-white/10">
                          <Coins className="w-3 h-3 text-[#38BDF8]" />
                          <span>{m.effectivePoints}</span>
                        </span>
                      </td>
                    </tr>
                  );
                })}
                {filteredRanked.length === 0 && (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-xs text-[#9CA3AF]">
                      No builders match your search.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Scoring Structure Card */}
        <div className="lg:col-span-4 rounded-2xl border border-white/10 bg-[#0B0B0E] p-5 space-y-4 self-start">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#38BDF8]" />
            <h2 className="text-sm font-bold text-white">Hack Points Structure</h2>
          </div>
          <p className="text-xs text-[#9CA3AF]">
            Earn Hack Points as you learn, ship, and contribute to HackLab.
          </p>

          <div className="space-y-2.5">
            <div className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.07] flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <Award className="w-4 h-4 text-emerald-400 shrink-0" />
                <div>
                  <p className="text-xs font-semibold text-white">Welcome Bonus</p>
                  <p className="text-[10px] text-[#9CA3AF]">Every HackLab member</p>
                </div>
              </div>
              <span className="font-mono text-xs font-bold text-emerald-400">+100 PTS</span>
            </div>

            <div className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.07] flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <PlayCircle className="w-4 h-4 text-[#38BDF8] shrink-0" />
                <div>
                  <p className="text-xs font-semibold text-white">Lecture Completed</p>
                  <p className="text-[10px] text-[#9CA3AF]">Courses &amp; Lectures tab</p>
                </div>
              </div>
              <span className="font-mono text-xs font-bold text-[#38BDF8]">+10 PTS</span>
            </div>

            <div className="p-3 rounded-xl bg-white/[0.02] border border-white/[0.06] flex items-center justify-between gap-2 opacity-75">
              <div className="flex items-center gap-2.5">
                <GitCommit className="w-4 h-4 text-zinc-400 shrink-0" />
                <div>
                  <p className="text-xs font-semibold text-white">GitHub Commits &amp; PRs</p>
                  <p className="text-[10px] text-[#9CA3AF]">Automated scoring</p>
                </div>
              </div>
              <span className="font-mono text-[10px] text-[#9CA3AF]">Soon</span>
            </div>

            <div className="p-3 rounded-xl bg-white/[0.02] border border-white/[0.06] flex items-center justify-between gap-2 opacity-75">
              <div className="flex items-center gap-2.5">
                <Zap className="w-4 h-4 text-zinc-400 shrink-0" />
                <div>
                  <p className="text-xs font-semibold text-white">Tasks &amp; Project Ships</p>
                  <p className="text-[10px] text-[#9CA3AF]">Division deliverables</p>
                </div>
              </div>
              <span className="font-mono text-[10px] text-[#9CA3AF]">Soon</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
