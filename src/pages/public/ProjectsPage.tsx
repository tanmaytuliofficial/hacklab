import React, { useState } from 'react';
import { DataService } from '../../services/dataService';
import { Project } from '../../types';
import { Github } from '../../components/common/Icons';
import {
  ExternalLink,
  Star,
  Search,
  Filter,
  Layers,
  ArrowRight,
  Code2,
} from 'lucide-react';

interface ProjectsPageProps {
  onNavigate: (page: string) => void;
}

export const ProjectsPage: React.FC<ProjectsPageProps> = ({ onNavigate }) => {
  const allProjects = DataService.getProjects();
  const divisions = DataService.getDivisions();

  const [divisionFilter, setDivisionFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const filteredProjects = allProjects.filter((project) => {
    const matchesDivision = divisionFilter === 'all' || project.divisionId === divisionFilter;
    const matchesStatus = statusFilter === 'all' || project.status === statusFilter;
    const matchesSearch =
      searchQuery === '' ||
      project.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      project.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      project.techStack.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));

    return matchesDivision && matchesStatus && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-[#050507] text-white py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-12">
        {/* Header */}
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FFFFFF]/10 border border-[#FFFFFF]/25 text-[#FFFFFF] text-xs font-mono tracking-widest uppercase">
            <span>OPEN SOURCE & SYSTEMS REPOSITORY</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight">
            Proof of Work.
          </h1>
          <p className="text-base text-[#9CA3AF] leading-relaxed">
            Every project in HackLab is built with real production standards, formal tests, and published code. Explore our software, hardware, and research repos.
          </p>
        </div>

        {/* Filter and Search Bar */}
        <div className="p-4 rounded-2xl border border-white/10 bg-[#0B0B0E] flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Search */}
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-[#9CA3AF] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by name, tech stack..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white placeholder-[#9CA3AF] focus:outline-none focus:border-[#FFFFFF]/50 transition-colors"
            />
          </div>

          {/* Division Filter */}
          <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
            <button
              onClick={() => setDivisionFilter('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                divisionFilter === 'all'
                  ? 'bg-[#FFFFFF] text-black font-bold'
                  : 'bg-white/[0.04] text-[#9CA3AF] hover:text-white'
              }`}
            >
              All Divisions
            </button>
            {divisions.map((d) => (
              <button
                key={d.id}
                onClick={() => setDivisionFilter(d.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  divisionFilter === d.id
                    ? 'bg-[#FFFFFF] text-black font-bold'
                    : 'bg-white/[0.04] text-[#9CA3AF] hover:text-white'
                }`}
              >
                {d.name}
              </button>
            ))}
          </div>

          {/* Status Filter */}
          <div className="flex items-center gap-2 self-end md:self-auto">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none cursor-pointer"
            >
              <option value="all" className="bg-[#0B0B0E]">All Statuses</option>
              <option value="in_progress" className="bg-[#0B0B0E]">In Progress</option>
              <option value="completed" className="bg-[#0B0B0E]">Completed</option>
              <option value="planning" className="bg-[#0B0B0E]">Planning</option>
            </select>
          </div>
        </div>

        {/* Projects Grid */}
        {filteredProjects.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProjects.map((p) => (
              <div
                key={p.id}
                className="rounded-2xl border border-white/10 bg-[#0B0B0E] overflow-hidden hover:border-[#FFFFFF]/40 hover:shadow-[0_0_25px_-5px_rgba(255,255,255,0.15)] transition-all flex flex-col justify-between group"
              >
                <div>
                  <div className="relative h-44 overflow-hidden bg-white/5">
                    <img
                      src={p.bannerUrl}
                      alt={p.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute top-3 left-3 px-2 py-0.5 rounded bg-black/80 backdrop-blur-md border border-white/10 text-[10px] font-mono text-[#FFFFFF]">
                      {p.divisionName}
                    </div>
                    <div className="absolute top-3 right-3 px-2 py-0.5 rounded bg-black/80 backdrop-blur-md border border-white/10 text-[10px] font-mono text-white/90 uppercase">
                      {p.status}
                    </div>
                  </div>

                  <div className="p-5 space-y-3">
                    <h3 className="text-lg font-bold text-white group-hover:text-[#FFFFFF] transition-colors">
                      {p.title}
                    </h3>
                    <p className="text-xs text-[#FFFFFF] font-mono">{p.tagline}</p>
                    <p className="text-xs text-[#9CA3AF] leading-relaxed line-clamp-3">
                      {p.description}
                    </p>

                    {/* Tech Stack Pills */}
                    <div className="flex flex-wrap gap-1.5 pt-2">
                      {p.techStack.map((tech) => (
                        <span
                          key={tech}
                          className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/[0.04] text-[#9CA3AF] border border-white/[0.06]"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Footer of Card */}
                <div className="p-5 pt-3 border-t border-white/[0.06] flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-xs text-[#9CA3AF] font-mono">
                    <Star className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
                    <span>{p.starsCount || 0}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <a
                      href={p.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3 py-1.5 rounded-lg bg-white/[0.04] hover:bg-white/10 text-xs text-white font-medium flex items-center gap-1.5 transition-colors"
                    >
                      <Github className="w-3.5 h-3.5" />
                      <span>Code</span>
                    </a>

                    {p.demoUrl && (
                      <a
                        href={p.demoUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="px-3 py-1.5 rounded-lg bg-[#FFFFFF]/10 hover:bg-[#FFFFFF]/20 text-xs text-[#FFFFFF] font-medium flex items-center gap-1.5 transition-colors"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Demo</span>
                      </a>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 border border-white/10 rounded-2xl bg-[#0B0B0E] space-y-3">
            <Code2 className="w-8 h-8 text-[#9CA3AF] mx-auto" />
            <h3 className="text-base font-bold text-white">No projects found matching criteria</h3>
            <p className="text-xs text-[#9CA3AF]">Try clearing search or filters.</p>
          </div>
        )}
      </div>
    </div>
  );
};
