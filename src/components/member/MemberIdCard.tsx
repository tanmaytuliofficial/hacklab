import React, { useState } from 'react';
import { UserProfile } from '../../types';
import { QRCodeSVG } from 'qrcode.react';
import { HackLabMark } from '../common/Logo';
import { Github, Linkedin, Instagram } from '../common/Icons';
import { ArrowRight, Globe, RotateCw } from 'lucide-react';

interface MemberIdCardProps {
  member: UserProfile;
  showDownload?: boolean;
}

export const MemberIdCard: React.FC<MemberIdCardProps> = ({ member, showDownload = true }) => {
  const [isFlipped, setIsFlipped] = useState(false);

  const publicOrigin = import.meta.env.VITE_PUBLIC_PORTAL_URL || 'https://hacklab.scalyth.tech';
  const cardPath = `/card/${encodeURIComponent(member.memberId)}`;
  const verificationUrl = `${publicOrigin.replace(/\/+$/, '')}${cardPath}`;

  const displayRole = (member.designation || member.role.replace(/_/g, ' ')).toUpperCase();
  const displaySkills = member.skills.slice(0, 3);

  const socials = [
    { label: 'GitHub', url: member.githubUrl, icon: Github },
    { label: 'LinkedIn', url: member.linkedinUrl, icon: Linkedin },
    { label: 'Instagram', url: member.instagramUrl, icon: Instagram },
    { label: 'Website', url: member.portfolioUrl, icon: Globe },
  ];

  const handleOpenCardPage = (e: React.MouseEvent) => {
    e.stopPropagation();
    window.history.pushState(null, '', cardPath);
    window.dispatchEvent(new PopStateEvent('popstate'));
  };

  return (
    <div className="w-full max-w-[340px] mx-auto select-none">
      {/* Hanging Lanyard Strap + Metal Clasp */}
      <div className="flex flex-col items-center">
        <div className="w-7 h-12 bg-gradient-to-b from-[#0a0c12] to-[#161b26] border-x border-white/10 relative flex justify-center shadow-inner">
          <div className="w-1 h-full bg-gradient-to-b from-[#0055FF] to-[#38BDF8] opacity-90" />
        </div>
        <div className="w-6 h-3.5 rounded-t-md bg-gradient-to-b from-zinc-300 to-zinc-500 border border-zinc-400 shadow-sm flex items-center justify-center">
          <div className="w-3 h-1 rounded-full bg-zinc-800" />
        </div>
        <div className="w-3.5 h-3 -mt-0.5 rounded-b-sm border-2 border-zinc-400 bg-transparent z-10" />
      </div>

      {/* Vertical Lanyard Card */}
      <div
        onClick={() => setIsFlipped(!isFlipped)}
        className="keep-dark relative -mt-1.5 rounded-2xl overflow-hidden bg-[#0B0D14] text-white shadow-[0_28px_60px_-15px_rgba(0,0,0,0.95),0_0_32px_-8px_rgba(0,102,255,0.35)] border border-white/15 transition-transform duration-300 -rotate-1 hover:rotate-0 cursor-pointer"
      >
        {/* Punch-hole slot at top */}
        <div className="pt-3 flex justify-center">
          <div className="w-12 h-2.5 rounded-full bg-[#050507] border border-white/15 shadow-inner" />
        </div>

        {!isFlipped ? (
          /* FRONT OF HANGING BADGE */
          <div className="flex flex-col justify-between">
            <div className="px-6 pt-3 pb-6 space-y-4">
              {/* Header: HACKLAB + Member ID */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <HackLabMark className="w-5 h-5 shrink-0" />
                  <span className="font-mono text-xs font-bold tracking-[0.22em] text-zinc-400">
                    HACKLAB
                  </span>
                </div>
                <span className="font-mono text-xs font-bold text-[#38BDF8] tracking-wider">
                  {member.memberId}
                </span>
              </div>

              {/* Member Photo (set by Admin / President) */}
              <div>
                <img
                  src={member.avatarUrl}
                  alt={member.fullName}
                  className="w-24 h-24 rounded-2xl object-cover bg-[#050507] border border-white/15 shadow-sm"
                />
              </div>

              {/* Bold Uppercase Name */}
              <div>
                <h3 className="text-2xl sm:text-[26px] font-black uppercase tracking-tight leading-[1.05] text-white break-words">
                  {member.fullName}
                </h3>
                {member.username && (
                  <p className="text-[11px] font-mono text-zinc-400 mt-1">
                    {member.username}
                  </p>
                )}
              </div>

              {/* Optional Skill Chips */}
              {displaySkills.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {displaySkills.map((skill) => (
                    <span
                      key={skill}
                      className="inline-block px-2.5 py-1 rounded-md bg-white/[0.06] border border-white/10 font-mono text-[11px] text-zinc-200 leading-tight"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              )}

              {/* All Socials */}
              <div
                className="grid grid-cols-2 gap-2 pt-0.5"
                onClick={(e) => e.stopPropagation()}
              >
                {socials.map(({ label, url, icon: Icon }) =>
                  url ? (
                    <a
                      key={label}
                      href={url}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-white/[0.08] hover:bg-[#0066FF]/20 border border-white/15 hover:border-[#38BDF8]/50 text-xs font-medium text-white transition-colors"
                      title={label}
                    >
                      <Icon className="w-3.5 h-3.5 text-[#38BDF8] shrink-0" />
                      <span className="truncate">{label}</span>
                    </a>
                  ) : (
                    <span
                      key={label}
                      className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-white/[0.02] border border-white/[0.07] text-xs font-medium text-zinc-500"
                      title={`${label} not linked`}
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0 opacity-60" />
                      <span className="truncate">{label}</span>
                    </span>
                  )
                )}
              </div>
            </div>

            {/* Cobalt-Blue Footer Banner */}
            <div className="bg-gradient-to-r from-[#0055FF] to-[#0099FF] px-6 py-3.5 flex items-center justify-between text-white">
              <span className="text-xs font-black tracking-wider uppercase truncate pr-2">
                {displayRole}
              </span>
              <button
                type="button"
                onClick={handleOpenCardPage}
                className="inline-flex items-center gap-1 text-xs font-bold shrink-0 hover:underline cursor-pointer"
              >
                <span>Profile</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ) : (
          /* BACK OF HANGING BADGE */
          <div className="flex flex-col justify-between">
            <div className="px-6 pt-4 pb-6 flex-1 flex flex-col items-center justify-center space-y-5">
              <div className="w-full flex items-center justify-between text-[11px] font-mono text-zinc-400">
                <span className="text-[#38BDF8] font-bold">{member.memberId}</span>
                <span className="inline-flex items-center gap-1">
                  <span>QR PASS</span>
                  <RotateCw className="w-3 h-3" />
                </span>
              </div>

              <div className="p-3 rounded-2xl bg-white border border-white/20 shadow-sm">
                <QRCodeSVG
                  value={verificationUrl}
                  size={150}
                  level="H"
                  fgColor="#050507"
                  bgColor="#ffffff"
                />
              </div>

              <div className="text-center space-y-1 font-mono text-[11px] text-zinc-300">
                <p className="font-bold text-white">{member.fullName}</p>
                {member.college && <p className="text-[10px] text-zinc-400">{member.college}</p>}
                <p className="text-[10px] text-zinc-400">
                  JOINED: {new Date(member.joinedAt).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: '2-digit' })}
                </p>
              </div>
            </div>

            <div className="bg-gradient-to-r from-[#0055FF] to-[#0099FF] px-6 py-3.5 flex items-center justify-between text-white">
              <span className="text-xs font-black tracking-wider uppercase">
                {member.role.replace(/_/g, ' ')}
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-bold">
                <span>Front</span>
                <RotateCw className="w-3.5 h-3.5" />
              </span>
            </div>
          </div>
        )}
      </div>

      {showDownload && (
        <div className="mt-4 text-center">
          <button
            type="button"
            onClick={() => setIsFlipped(!isFlipped)}
            className="text-[11px] font-mono text-[#9CA3AF] hover:text-white transition-colors cursor-pointer"
          >
            TAP CARD TO FLIP
          </button>
        </div>
      )}
    </div>
  );
};
