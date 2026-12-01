import React, { useState } from 'react';
import { DataService } from '../../services/dataService';
import { Division } from '../../types';
import { Github } from '../../components/common/Icons';
import {
  Cpu,
  Bot,
  Terminal,
  Users,
  FolderGit2,
  CheckCircle2,
  ArrowRight,
  ExternalLink,
  Layers,
  Sparkles,
} from 'lucide-react';

interface DivisionsPageProps {
  onNavigate: (page: string) => void;
}

export const DivisionsPage: React.FC<DivisionsPageProps> = ({ onNavigate }) => {
  const divisions = DataService.getDivisions();
  const allProjects = DataService.getProjects();
  const allUsers = DataService.getUsers();

  const [activeTab, setActiveTab] = useState<string>(divisions[0]?.id || 'alpha');

  const selectedDivision = divisions.find((d) => d.id === activeTab) || divisions[0];
  const divisionProjects = allProjects.filter((p) => p.divisionId === selectedDivision?.id);
  const divisionMembers = allUsers.filter((u) => u.divisionId === selectedDivision?.id);

  return (
    <div className="min-h-screen bg-[#050507] text-white py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-16">
        {/* Header */}
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FFFFFF]/10 border border-[#FFFFFF]/25 text-[#FFFFFF] text-xs font-mono tracking-widest uppercase">
            <span>MULTI-DIVISION ARCHITECTURE</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight">
            Specialized Builder Divisions.
          </h1>
          <p className="text-base text-[#9CA3AF] leading-relaxed">
            HackLab is architected into autonomous divisions focused on specialized domains. Each operates with dedicated compute grants, hardware budgets, and independent leads.
          </p>
        </div>

        {/* Division Selector Tabs */}
        <div className="flex items-center justify-center">
          <div className="inline-flex p-1.5 rounded-xl bg-[#0B0B0E] border border-white/10 gap-1 overflow-x-auto max-w-full">
            {divisions.map((div) => {
              const isActive = div.id === activeTab;
              return (
                <button
                  key={div.id}
                  onClick={() => setActiveTab(div.id)}
                  className={`px-5 py-2.5 rounded-lg text-xs sm:text-sm font-semibold transition-all whitespace-nowrap cursor-pointer ${
                    isActive
                      ? 'bg-[#FFFFFF] text-black shadow-lg shadow-[#FFFFFF]/20'
                      : 'text-[#9CA3AF] hover:text-white hover:bg-white/[0.04]'
                  }`}
                >
                  {div.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Division Feature Showcase */}
        {selectedDivision && (
          <div className="space-y-12">
            {/* Division Banner & Overview */}
            <div className="p-8 sm:p-10 rounded-3xl border border-white/10 bg-[#0B0B0E] relative overflow-hidden">
              <div className="max-w-3xl space-y-4">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono px-2.5 py-0.5 rounded bg-[#FFFFFF]/10 text-[#FFFFFF] border border-[#FFFFFF]/30 font-bold">
                    {selectedDivision.badge}
                  </span>
                  <span className="text-xs text-[#9CA3AF] font-mono">
                    EST. {new Date(selectedDivision.createdAt).getFullYear()}
                  </span>
                </div>

                <h2 className="text-3xl sm:text-4xl font-extrabold text-white">
                  {selectedDivision.name}
                </h2>
                <p className="text-lg text-[#FFFFFF] font-medium font-mono">
                  {selectedDivision.focus}
                </p>
                <p className="text-sm sm:text-base text-[#9CA3AF] leading-relaxed">
                  {selectedDivision.description}
                </p>

                {/* Division Lead Tag */}
                <div className="pt-4 flex items-center gap-3">
                  <img
                    src={selectedDivision.leadAvatar}
                    alt={selectedDivision.leadName}
                    className="w-10 h-10 rounded-full object-cover border-2 border-[#FFFFFF]/50"
                  />
                  <div>
                    <span className="text-[10px] font-mono uppercase text-[#9CA3AF] block">
                      Division Lead
                    </span>
                    <span className="text-sm font-bold text-white">
                      {selectedDivision.leadName}
                    </span>
                  </div>
                </div>
              </div>

              {/* Stats badges */}
              <div className="mt-8 pt-6 border-t border-white/[0.08] grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="p-3 rounded-xl bg-white/[0.02] border border-white/[0.06]">
                  <p className="text-[10px] font-mono text-[#9CA3AF] uppercase">Active Builders</p>
                  <p className="text-xl font-bold text-white mt-0.5">
                    {divisionMembers.length || selectedDivision.memberCount}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-white/[0.02] border border-white/[0.06]">
                  <p className="text-[10px] font-mono text-[#9CA3AF] uppercase">Projects Shipped</p>
                  <p className="text-xl font-bold text-[#FFFFFF] mt-0.5">
                    {divisionProjects.length || selectedDivision.projectCount}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-white/[0.02] border border-white/[0.06]">
                  <p className="text-[10px] font-mono text-[#9CA3AF] uppercase">Hardware/Grant Status</p>
                  <p className="text-xl font-bold text-white mt-0.5">Active Tier-1</p>
                </div>
                <div className="p-3 rounded-xl bg-white/[0.02] border border-white/[0.06]">
                  <p className="text-[10px] font-mono text-[#9CA3AF] uppercase">Hackathon Status</p>
                  <p className="text-xl font-bold text-[#FFFFFF] mt-0.5">Scouting Sprints</p>
                </div>
              </div>
            </div>

            {/* Division Activities & Focus Areas */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="p-7 rounded-2xl border border-white/10 bg-[#0B0B0E] space-y-4">
                <h3 className="text-lg font-bold text-white">Division Sprints & Activities</h3>
                <p className="text-xs text-[#9CA3AF]">
                  Ongoing engineering workflows executed by members of {selectedDivision.name}.
                </p>
                <div className="space-y-3 pt-2">
                  {selectedDivision.activities.map((act) => (
                    <div key={act} className="flex items-start gap-3 text-xs sm:text-sm text-white/90">
                      <CheckCircle2 className="w-4 h-4 text-[#FFFFFF] shrink-0 mt-0.5" />
                      <span>{act}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Division Roster */}
              <div className="p-7 rounded-2xl border border-white/10 bg-[#0B0B0E] space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold text-white">Division Roster</h3>
                  <span className="text-xs font-mono text-[#9CA3AF]">
                    {divisionMembers.length} Members
                  </span>
                </div>
                <p className="text-xs text-[#9CA3AF]">
                  Builders currently assigned to this division track.
                </p>

                <div className="space-y-2 pt-2 max-h-56 overflow-y-auto pr-1">
                  {divisionMembers.map((m) => (
                    <div
                      key={m.id}
                      className="p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.06] flex items-center justify-between"
                    >
                      <div className="flex items-center gap-2.5">
                        <img
                          src={m.avatarUrl}
                          alt={m.fullName}
                          className="w-7 h-7 rounded-full object-cover"
                        />
                        <div>
                          <p className="text-xs font-bold text-white">{m.fullName}</p>
                          <p className="text-[10px] text-[#9CA3AF]">{m.designation}</p>
                        </div>
                      </div>
                      <span className="text-[10px] font-mono text-[#FFFFFF]">{m.memberId}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Division Projects */}
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <h3 className="text-xl font-bold text-white">
                  Active Projects in {selectedDivision.name}
                </h3>
                <button
                  onClick={() => onNavigate('projects')}
                  className="text-xs font-mono text-[#FFFFFF] hover:underline"
                >
                  All Projects →
                </button>
              </div>

              {divisionProjects.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {divisionProjects.map((p) => (
                    <div
                      key={p.id}
                      className="rounded-2xl border border-white/10 bg-[#0B0B0E] overflow-hidden flex flex-col justify-between"
                    >
                      <div>
                        <img
                          src={p.bannerUrl}
                          alt={p.title}
                          className="w-full h-40 object-cover"
                        />
                        <div className="p-5">
                          <h4 className="text-base font-bold text-white">{p.title}</h4>
                          <p className="text-xs text-[#9CA3AF] mt-2 line-clamp-3 leading-relaxed">
                            {p.description}
                          </p>
                        </div>
                      </div>

                      <div className="p-5 pt-0 border-t border-white/[0.06] flex items-center justify-between mt-3">
                        <span className="text-[10px] font-mono text-[#FFFFFF] uppercase">
                          {p.status}
                        </span>
                        <a
                          href={p.githubUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="p-1.5 rounded-lg bg-white/[0.04] text-white hover:text-[#FFFFFF] transition-colors"
                        >
                          <Github className="w-4 h-4" />
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 text-[#9CA3AF] text-sm">
                  New sprints are currently being planned for this division.
                </div>
              )}
            </div>
          </div>
        )}

        {/* Join Track CTA */}
        <div className="text-center pt-8 border-t border-white/10 space-y-4">
          <h3 className="text-xl font-bold text-white">Want to build inside a specific division?</h3>
          <p className="text-xs text-[#9CA3AF] max-w-md mx-auto">
            You can specify your division preference (Alpha, Beta, or Gamma) directly during the builder application.
          </p>
          <button
            onClick={() => onNavigate('join')}
            className="px-8 py-3 rounded-xl bg-gradient-to-r from-[#FFFFFF] to-[#D4D4D8] text-black font-bold text-sm shadow-lg shadow-[#FFFFFF]/20 transition-all cursor-pointer"
          >
            Apply to Join a Division
          </button>
        </div>
      </div>
    </div>
  );
};
