import React, { useState } from 'react';
import { DataService } from '../../services/dataService';
import { Achievement, Hackathon } from '../../types';
import {
  Trophy,
  Award,
  ShieldCheck,
  Calendar,
  Sparkles,
  DollarSign,
  Medal,
  Users,
  CheckCircle2,
} from 'lucide-react';

interface AchievementsPageProps {
  onNavigate: (page: string) => void;
}

export const AchievementsPage: React.FC<AchievementsPageProps> = ({ onNavigate }) => {
  const cms = DataService.getCMS();
  const achievements = DataService.getAchievements();
  const hackathons = DataService.getHackathons();

  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [previewPhoto, setPreviewPhoto] = useState<{ url: string; title: string } | null>(null);

  const filteredAchievements = achievements.filter((a) => {
    if (activeCategory === 'all') return true;
    return a.category === activeCategory;
  });

  return (
    <div className="min-h-screen bg-[#050507] text-white py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-16">
        {/* Header */}
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FFFFFF]/10 border border-[#FFFFFF]/25 text-[#FFFFFF] text-xs font-mono tracking-widest uppercase">
            <span>TRACK RECORD & MEDALS</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight">
            Victories & Milestones.
          </h1>
          <p className="text-base text-[#9CA3AF] leading-relaxed">
            We track every major hackathon victory, finalist finish, grant disbursement, and community milestone shipped by HackLab squads.
          </p>
        </div>

        {/* Global Summary Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-5 rounded-2xl border border-white/10 bg-[#0B0B0E] text-center">
            <p className="text-xs font-mono text-[#9CA3AF] uppercase">Hackathon Wins</p>
            <p className="text-3xl font-extrabold text-[#FFFFFF] mt-1">
              {Math.max(1, Number(cms.stats.hackathonWins) || 0)}+
            </p>
            <p className="text-[11px] text-[#9CA3AF] mt-1">1st Place & Track Champions</p>
          </div>
          <div className="p-5 rounded-2xl border border-white/10 bg-[#0B0B0E] text-center">
            <p className="text-xs font-mono text-[#9CA3AF] uppercase">Hackathons Participated</p>
            <p className="text-3xl font-extrabold text-white mt-1">
              {Math.max(9, hackathons.length)}+
            </p>
            <p className="text-[11px] text-[#9CA3AF] mt-1">National & Global Level</p>
          </div>
          <div className="p-5 rounded-2xl border border-white/10 bg-[#0B0B0E] text-center">
            <p className="text-xs font-mono text-[#9CA3AF] uppercase">Total Cash Prizes Won</p>
            <p className="text-3xl font-extrabold text-[#FFFFFF] mt-1">{cms.stats.prizesWon || '₹0'}</p>
            <p className="text-[11px] text-[#9CA3AF] mt-1">Non-dilutive student capital</p>
          </div>
          <div className="p-5 rounded-2xl border border-white/10 bg-[#0B0B0E] text-center">
            <p className="text-xs font-mono text-[#9CA3AF] uppercase">Tracked Milestones</p>
            <p className="text-3xl font-extrabold text-white mt-1">{achievements.length}</p>
            <p className="text-[11px] text-[#9CA3AF] mt-1">Verified community records</p>
          </div>
        </div>

        {/* Filter categories */}
        <div className="flex items-center justify-center gap-2 overflow-x-auto pb-2">
          {['all', 'hackathon', 'grant', 'milestone', 'startup'].map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer ${
                activeCategory === cat
                  ? 'bg-[#FFFFFF] text-black font-bold shadow-md shadow-[#FFFFFF]/20'
                  : 'bg-white/[0.04] text-[#9CA3AF] hover:text-white border border-white/10'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Achievements Timeline List */}
        <div className="space-y-4">
          {filteredAchievements.map((ach) => (
            <div
              key={ach.id}
              className="p-6 rounded-2xl border border-white/10 bg-[#0B0B0E] hover:border-[#FFFFFF]/30 hover:bg-[#0c1410] transition-all flex flex-col md:flex-row md:items-center justify-between gap-6"
            >
              <div className="flex items-start gap-5 flex-1">
                {ach.photoUrl && (
                  <button
                    type="button"
                    onClick={() => setPreviewPhoto({ url: ach.photoUrl!, title: ach.title })}
                    className="w-24 h-20 sm:w-28 sm:h-24 rounded-xl overflow-hidden border border-white/10 shrink-0 hover:border-[#38BDF8]/60 transition-all cursor-pointer"
                    title="View photo"
                  >
                    <img
                      src={ach.photoUrl}
                      alt={ach.title}
                      className="w-full h-full object-cover"
                    />
                  </button>
                )}
                <div className="space-y-2 flex-1">
                  <div className="flex items-center gap-3">
                    <span className="text-[10px] font-mono px-2.5 py-0.5 rounded bg-[#FFFFFF]/10 text-[#FFFFFF] border border-[#FFFFFF]/25 font-bold uppercase">
                      {ach.category}
                    </span>
                    <span className="text-xs font-mono text-[#9CA3AF]">{ach.date}</span>
                    {ach.verified && (
                      <span className="flex items-center gap-1 text-[11px] text-[#FFFFFF] font-mono">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>VERIFIED PROOF</span>
                      </span>
                    )}
                  </div>

                  <h3 className="text-xl font-bold text-white">{ach.title}</h3>
                  <p className="text-xs sm:text-sm text-[#9CA3AF] leading-relaxed max-w-3xl">
                    {ach.description}
                  </p>

                  {ach.memberNames && ach.memberNames.length > 0 && (
                    <div className="flex items-center gap-2 pt-1 text-xs text-white/60">
                      <span className="text-white/40">Builders:</span>
                      <span>{ach.memberNames.join(', ')}</span>
                    </div>
                  )}
                </div>
              </div>

              {ach.awardAmount && (
                <div className="text-left md:text-right shrink-0 p-3 rounded-xl bg-white/[0.02] border border-white/[0.06] md:min-w-36">
                  <span className="text-[10px] font-mono text-[#9CA3AF] block uppercase">
                    Bounty / Award
                  </span>
                  <span className="text-lg font-extrabold text-[#FFFFFF]">
                    {ach.awardAmount}
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Hackathon History Table */}
        <div className="space-y-4 pt-6 border-t border-white/10">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-white">Full Hackathon History</h2>
              <p className="text-xs text-[#9CA3AF] mt-1">Detailed record of competitive submissions.</p>
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#0B0B0E] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-white/10 bg-white/[0.02] text-[#9CA3AF] font-mono uppercase text-[10px]">
                  <tr>
                    <th className="py-3 px-4">Event & Organizer</th>
                    <th className="py-3 px-4">Date</th>
                    <th className="py-3 px-4">Project & Team</th>
                    <th className="py-3 px-4">Result</th>
                    <th className="py-3 px-4">Prize</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06] text-white/90">
                  {hackathons.map((h) => (
                    <tr key={h.id} className="hover:bg-white/[0.02] transition-colors">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          {h.photoUrl && (
                            <button
                              type="button"
                              onClick={() => setPreviewPhoto({ url: h.photoUrl!, title: h.name })}
                              className="w-10 h-10 rounded-lg overflow-hidden border border-white/10 shrink-0 hover:border-[#38BDF8]/60 cursor-pointer"
                              title="View photo"
                            >
                              <img src={h.photoUrl} alt={h.name} className="w-full h-full object-cover" />
                            </button>
                          )}
                          <div>
                            <span className="font-bold text-white block">{h.name}</span>
                            <span className="text-[11px] text-[#9CA3AF]">{h.organizer}</span>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 font-mono text-[#9CA3AF]">{h.date}</td>
                      <td className="py-3 px-4">
                        <span className="text-[#FFFFFF] block font-medium">{h.projectTitle}</span>
                        <span className="text-[11px] text-[#9CA3AF]">{h.teamName}</span>
                      </td>
                      <td className="py-3 px-4">
                        <span className="inline-block px-2 py-0.5 rounded bg-white/[0.06] border border-white/10 text-[10px] font-mono font-semibold uppercase">
                          {h.result.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-mono text-[#FFFFFF] font-medium">
                        {h.prize || '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {previewPhoto && (
        <div
          onClick={() => setPreviewPhoto(null)}
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-3xl w-full rounded-2xl border border-white/15 bg-[#0B0B0E] overflow-hidden shadow-2xl"
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
              <span className="text-sm font-bold text-white truncate">{previewPhoto.title}</span>
              <button
                type="button"
                onClick={() => setPreviewPhoto(null)}
                className="text-xs text-[#9CA3AF] hover:text-white cursor-pointer"
              >
                Close
              </button>
            </div>
            <div className="bg-black flex items-center justify-center max-h-[75vh]">
              <img src={previewPhoto.url} alt={previewPhoto.title} className="max-h-[75vh] w-auto object-contain" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
