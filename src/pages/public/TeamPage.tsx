import React, { useState } from 'react';
import { DataService } from '../../services/dataService';
import { UserProfile } from '../../types';
import { Github, Linkedin, Instagram } from '../../components/common/Icons';

interface TeamPageProps {
  onNavigate: (page: string) => void;
}

export const TeamPage: React.FC<TeamPageProps> = ({ onNavigate }) => {
  const users = DataService.getUsers().filter((u) => u.status === 'active');
  const [selectedMember, setSelectedMember] = useState<UserProfile | null>(null);

  // Group team members by hierarchy
  const president = users.find((u) => u.role === 'PRESIDENT' || u.role === 'SUPER_ADMIN');
  const vicePresident = users.find((u) => u.role === 'VICE_PRESIDENT');
  const coreCouncil = users.filter((u) => u.role === 'CORE_COUNCIL');
  const divisionLeads = users.filter((u) => u.role === 'DIVISION_LEAD');
  const generalMembers = users.filter((u) => u.role === 'TEAM_MEMBER');

  const renderMemberCard = (member: UserProfile, isFeatured = false) => (
    <div
      key={member.id}
      onClick={() => setSelectedMember(member)}
      className={`p-6 rounded-2xl border transition-all duration-300 cursor-pointer group flex flex-col justify-between ${
        isFeatured
          ? 'bg-gradient-to-b from-[#141418] to-[#0B0B0E] border-[#FFFFFF]/30 hover:border-[#FFFFFF]/60 shadow-[0_0_30px_-10px_rgba(255,255,255,0.15)]'
          : 'bg-[#0B0B0E] border-white/10 hover:border-white/25 hover:bg-[#0e1411]'
      }`}
    >
      <div>
        <div className="flex items-start justify-between">
          <div className="relative">
            <img
              src={member.avatarUrl}
              alt={member.fullName}
              className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover border-2 border-white/10 group-hover:border-[#FFFFFF]/50 transition-colors shadow-lg"
            />
            <span className="absolute -bottom-1 -right-1 px-1.5 py-0.5 rounded bg-black/90 border border-white/20 text-[9px] font-mono text-[#FFFFFF]">
              {member.memberId}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            {member.githubUrl && (
              <a
                href={member.githubUrl}
                target="_blank"
                rel="noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="p-1.5 rounded-lg bg-white/[0.04] text-[#9CA3AF] hover:text-white transition-colors"
              >
                <Github className="w-3.5 h-3.5" />
              </a>
            )}
            {member.linkedinUrl && (
              <a
                href={member.linkedinUrl}
                target="_blank"
                rel="noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="p-1.5 rounded-lg bg-white/[0.04] text-[#9CA3AF] hover:text-white transition-colors"
              >
                <Linkedin className="w-3.5 h-3.5" />
              </a>
            )}
            {member.instagramUrl && (
              <a
                href={member.instagramUrl}
                target="_blank"
                rel="noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="p-1.5 rounded-lg bg-white/[0.04] text-[#9CA3AF] hover:text-white transition-colors"
              >
                <Instagram className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
        </div>

        <div className="mt-4">
          <h3 className="text-base sm:text-lg font-bold text-white group-hover:text-[#FFFFFF] transition-colors">
            {member.fullName}
          </h3>
          <p className="text-xs font-semibold text-[#FFFFFF] mt-0.5">{member.designation}</p>
          {member.divisionName && (
            <p className="text-[11px] text-white/50 font-mono mt-0.5">{member.divisionName}</p>
          )}

          {member.bio && (
            <p className="text-xs text-[#9CA3AF] mt-3 line-clamp-2 leading-relaxed">
              {member.bio}
            </p>
          )}
        </div>
      </div>

      {member.skills.length > 0 && (
        <div className="mt-5 pt-3 border-t border-white/[0.06] flex flex-wrap gap-1.5">
          {member.skills.slice(0, 3).map((skill) => (
            <span
              key={skill}
              className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/[0.04] text-[#9CA3AF] border border-white/[0.06]"
            >
              {skill}
            </span>
          ))}
          {member.skills.length > 3 && (
            <span className="text-[10px] font-mono text-[#9CA3AF] self-center">
              +{member.skills.length - 3}
            </span>
          )}
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-[#050507] text-white py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-16">
        {/* Header */}
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FFFFFF]/10 border border-[#FFFFFF]/25 text-[#FFFFFF] text-xs font-mono tracking-widest uppercase">
            <span>COUNCIL & BUILDERS</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight">
            Meet the Builders Behind HackLab.
          </h1>
          <p className="text-base text-[#9CA3AF] leading-relaxed">
            A collective of exceptional student software engineers, autonomous systems researchers, and hackathon competitors.
          </p>
        </div>

        {/* 1. Executive Leadership (President & Vice President) */}
        <div className="space-y-6">
          <div className="border-b border-white/10 pb-2">
            <h2 className="text-xs font-mono font-bold uppercase tracking-widest text-[#FFFFFF]">
              Executive Leadership
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {president && renderMemberCard(president, true)}
            {vicePresident && renderMemberCard(vicePresident, true)}
          </div>
        </div>

        {/* 2. Core Council */}
        {coreCouncil.length > 0 && (
          <div className="space-y-6">
            <div className="border-b border-white/10 pb-2">
              <h2 className="text-xs font-mono font-bold uppercase tracking-widest text-[#FFFFFF]">
                Core Council & Strategy
              </h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {coreCouncil.map((m) => renderMemberCard(m))}
            </div>
          </div>
        )}

        {/* 3. Division Leads */}
        {divisionLeads.length > 0 && (
          <div className="space-y-6">
            <div className="border-b border-white/10 pb-2">
              <h2 className="text-xs font-mono font-bold uppercase tracking-widest text-[#FFFFFF]">
                Division Leads
              </h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {divisionLeads.map((m) => renderMemberCard(m))}
            </div>
          </div>
        )}

        {/* 4. Active Team Members */}
        {generalMembers.length > 0 && (
          <div className="space-y-6">
            <div className="border-b border-white/10 pb-2">
              <h2 className="text-xs font-mono font-bold uppercase tracking-widest text-[#FFFFFF]">
                Active Builders & Engineers
              </h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {generalMembers.map((m) => renderMemberCard(m))}
            </div>
          </div>
        )}

        {/* Join CTA */}
        <div className="text-center pt-10 border-t border-white/10 space-y-4">
          <h3 className="text-xl font-bold text-white">Want your profile in the HackLab roster?</h3>
          <p className="text-xs text-[#9CA3AF]">
            We accept ambitious students who demonstrate verifiable technical proof of work.
          </p>
          <button
            onClick={() => onNavigate('join')}
            className="px-7 py-3 rounded-xl bg-[#FFFFFF] text-black font-bold text-sm shadow-lg shadow-[#FFFFFF]/20 hover:brightness-105 transition-all cursor-pointer"
          >
            Apply to Join the Team
          </button>
        </div>
      </div>

      {/* Member Profile Modal */}
      {selectedMember && (
        <div
          onClick={() => setSelectedMember(null)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl border border-white/15 bg-[#111115] p-6 sm:p-8 space-y-6 shadow-2xl relative"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-4">
                <img
                  src={selectedMember.avatarUrl}
                  alt={selectedMember.fullName}
                  className="w-16 h-16 rounded-2xl object-cover border-2 border-[#FFFFFF]/40"
                />
                <div>
                  <h3 className="text-xl font-bold text-white">{selectedMember.fullName}</h3>
                  <p className="text-xs font-semibold text-[#FFFFFF]">{selectedMember.designation}</p>
                  <p className="text-[11px] font-mono text-[#9CA3AF]">{selectedMember.memberId}</p>
                </div>
              </div>

              <button
                onClick={() => setSelectedMember(null)}
                className="text-[#9CA3AF] hover:text-white p-1 rounded transition-colors text-sm font-mono"
              >
                ESC ✕
              </button>
            </div>

            <div className="space-y-3 text-xs text-[#9CA3AF]">
              {selectedMember.bio && (
                <p className="text-white/90 leading-relaxed">{selectedMember.bio}</p>
              )}
              {(selectedMember.college || selectedMember.course || selectedMember.year) && (
                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/10 text-[11px]">
                  {selectedMember.college && (
                    <div>
                      <span className="text-white/40 block">COLLEGE</span>
                      <span className="text-white">{selectedMember.college}</span>
                    </div>
                  )}
                  {(selectedMember.course || selectedMember.year) && (
                    <div>
                      <span className="text-white/40 block">COURSE &amp; YEAR</span>
                      <span className="text-white">
                        {[selectedMember.course, selectedMember.year].filter(Boolean).join(' • ')}
                      </span>
                    </div>
                  )}
                </div>
              )}
            </div>

            {selectedMember.skills.length > 0 && (
              <div>
                <h4 className="text-[10px] font-mono text-white/50 uppercase tracking-widest mb-2">
                  Technical Skills &amp; Tools
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {selectedMember.skills.map((s) => (
                    <span
                      key={s}
                      className="text-xs font-mono px-2.5 py-1 rounded bg-[#FFFFFF]/10 text-[#FFFFFF] border border-[#FFFFFF]/20"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="pt-4 border-t border-white/10 flex items-center justify-between">
              <span className="text-xs font-mono text-[#9CA3AF]">
                Hack Points: <strong className="text-white">{selectedMember.points} pts</strong>
              </span>

              <div className="flex flex-wrap items-center justify-end gap-2">
                {selectedMember.githubUrl && (
                  <a
                    href={selectedMember.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3 py-1.5 rounded-lg bg-white/[0.06] hover:bg-white/10 text-xs text-white font-medium flex items-center gap-1.5 transition-colors"
                  >
                    <Github className="w-3.5 h-3.5" />
                    <span>GitHub</span>
                  </a>
                )}
                {selectedMember.linkedinUrl && (
                  <a
                    href={selectedMember.linkedinUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3 py-1.5 rounded-lg bg-[#FFFFFF]/10 hover:bg-[#FFFFFF]/20 text-xs text-[#FFFFFF] font-medium flex items-center gap-1.5 transition-colors"
                  >
                    <Linkedin className="w-3.5 h-3.5" />
                    <span>LinkedIn</span>
                  </a>
                )}
                {selectedMember.instagramUrl && (
                  <a
                    href={selectedMember.instagramUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3 py-1.5 rounded-lg bg-white/[0.06] hover:bg-white/10 text-xs text-white font-medium flex items-center gap-1.5 transition-colors"
                  >
                    <Instagram className="w-3.5 h-3.5" />
                    <span>Instagram</span>
                  </a>
                )}
                {selectedMember.portfolioUrl && (
                  <a
                    href={selectedMember.portfolioUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3 py-1.5 rounded-lg bg-[#0055FF]/15 hover:bg-[#0055FF]/25 border border-[#38BDF8]/30 text-xs text-[#38BDF8] font-medium flex items-center gap-1.5 transition-colors"
                  >
                    <span>Portfolio</span>
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
