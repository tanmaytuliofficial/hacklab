import React, { useState } from 'react';
import { DataService } from '../../services/dataService';
import { Achievement, Hackathon } from '../../types';
import { AchievementFlexModal } from '../../components/common/AchievementFlexModal';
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
  Share2,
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
  const [shareAchievement, setShareAchievement] = useState<Achievement | null>(null);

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

        {/* Achievements Photo Cards Grid */}
        {filteredAchievements.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredAchievements.map((ach) => (
              <div
                key={ach.id}
                className="rounded-2xl border border-white/10 bg-[#090B10] overflow-hidden hover:border-[#0066FF]/45 hover:shadow-[0_0_28px_-6px_rgba(0,102,255,0.28)] transition-all flex flex-col justify-between group"
              >
                <div>
                  <div
                    onClick={() => ach.photoUrl && setPreviewPhoto({ url: ach.photoUrl, title: ach.title })}
                    className={`relative h-52 overflow-hidden bg-[#0D1018] ${ach.photoUrl ? 'cursor-pointer' : ''}`}
                  >
                    {ach.photoUrl ? (
                      <img
                        src={ach.photoUrl}
                        alt={ach.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-[#0055FF]/20 via-[#0B0D14] to-[#050507] flex items-center justify-center">
                        <Trophy className="w-10 h-10 text-[#38BDF8]/40" />
                      </div>
                    )}
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#090B10]/85 via-transparent to-transparent" />
                    <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-md bg-black/80 backdrop-blur-md border border-white/15 text-[10px] font-mono font-bold text-[#38BDF8] uppercase tracking-wider">
                      {ach.category}
                    </span>
                    {ach.awardAmount && (
                      <span className="absolute top-3 right-3 px-2.5 py-0.5 rounded-md bg-[#0055FF]/85 backdrop-blur-md text-[10px] font-mono font-bold text-white">
                        {ach.awardAmount}
                      </span>
                    )}
                  </div>

                  <div className="p-6 space-y-2.5">
                    <div className="flex items-center justify-between text-[11px] font-mono text-[#9CA3AF]">
                      <span>{ach.date}</span>
                      {ach.verified && (
                        <span className="flex items-center gap-1 text-[#38BDF8]">
                          <ShieldCheck className="w-3.5 h-3.5" />
                          <span>VERIFIED</span>
                        </span>
                      )}
                    </div>

                    <h3 className="text-lg font-bold text-white group-hover:text-[#38BDF8] transition-colors">
                      {ach.title}
                    </h3>
                    <p className="text-xs text-[#9CA3AF] leading-relaxed line-clamp-3">
                      {ach.description}
                    </p>
                  </div>
                </div>

                <div className="px-6 py-3.5 border-t border-white/[0.07] flex items-center justify-between gap-3">
                  <div className="text-[11px] text-[#9CA3AF] truncate min-w-0">
                    {ach.memberNames && ach.memberNames.length > 0 ? (
                      <>
                        <span className="text-white/40">Builders: </span>
                        <span className="text-white/80">{ach.memberNames.join(', ')}</span>
                      </>
                    ) : (
                      <span className="text-white/40 font-mono">HackLab Verified</span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => setShareAchievement(ach)}
                    className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0055FF]/15 hover:bg-[#0055FF]/25 border border-[#38BDF8]/35 text-[11px] font-bold text-[#38BDF8] transition-colors cursor-pointer"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span>Share Card</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-12 rounded-2xl border border-white/10 bg-[#090B10] text-center space-y-2">
            <Trophy className="w-8 h-8 text-[#38BDF8]/60 mx-auto" />
            <p className="text-sm font-bold text-white">No achievements in this category yet</p>
            <p className="text-xs text-[#9CA3AF]">New wins & milestones added from the Command Center appear here.</p>
          </div>
        )}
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
      {shareAchievement && (
        <AchievementFlexModal
          achievement={shareAchievement}
          onClose={() => setShareAchievement(null)}
        />
      )}
    </div>
  );
};
