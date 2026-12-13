import React, { useState } from 'react';
import { DataService } from '../../../services/dataService';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';
import { Project } from '../../../types';
import { compressImageToDataUrl } from '../../../utils/imageUpload';
import { Github } from '../../../components/common/Icons';
import {
  FolderGit2,
  Plus,
  Edit,
  Trash2,
  ExternalLink,
  Star,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';

export const ProjectManagementTab: React.FC = () => {
  const { isCoreCouncil, currentUser } = useAuth();
  const { success, error } = useToast();

  const [projects, setProjects] = useState<Project[]>(() => DataService.getProjects());
  const divisions = DataService.getDivisions();
  const users = DataService.getUsers();

  const [showModal, setShowModal] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);

  // Form State
  const [title, setTitle] = useState('');
  const [tagline, setTagline] = useState('');
  const [description, setDescription] = useState('');
  const [divisionId, setDivisionId] = useState('beta');
  const [contributorIds, setContributorIds] = useState<string[]>([]);
  const [techStackText, setTechStackText] = useState('TypeScript, Python, Docker');
  const [githubUrl, setGithubUrl] = useState('');
  const [demoUrl, setDemoUrl] = useState('');
  const [bannerUrl, setBannerUrl] = useState('');
  const [uploadingBanner, setUploadingBanner] = useState(false);
  const [status, setStatus] = useState<Project['status']>('in_progress');
  const [featured, setFeatured] = useState(true);

  const refreshList = () => {
    setProjects(DataService.getProjects());
  };

  const handleOpenCreate = () => {
    setEditingProject(null);
    setTitle('');
    setTagline('');
    setDescription('');
    setDivisionId(divisions[0]?.id || 'beta');
    setContributorIds(currentUser?.id ? [currentUser.id] : users[0]?.id ? [users[0].id] : []);
    setTechStackText('React, Node.js, TailwindCSS');
    setGithubUrl('https://github.com/hacklab-community/');
    setDemoUrl('');
    setBannerUrl('https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200&auto=format&fit=crop&q=80');
    setStatus('in_progress');
    setFeatured(true);
    setShowModal(true);
  };

  const handleOpenEdit = (proj: Project) => {
    setEditingProject(proj);
    setTitle(proj.title);
    setTagline(proj.tagline);
    setDescription(proj.description);
    setDivisionId(proj.divisionId);
    const existingIds =
      proj.contributorIds && proj.contributorIds.length > 0
        ? proj.contributorIds
        : proj.leadId
          ? [proj.leadId]
          : [];
    setContributorIds(existingIds);
    setTechStackText(proj.techStack.join(', '));
    setGithubUrl(proj.githubUrl);
    setDemoUrl(proj.demoUrl || '');
    setBannerUrl(proj.bannerUrl);
    setStatus(proj.status);
    setFeatured(proj.featured);
    setShowModal(true);
  };

  const handleBannerUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingBanner(true);
    try {
      const dataUrl = await compressImageToDataUrl(file);
      setBannerUrl(dataUrl);
      success('Cover Attached', 'Project cover image ready to save.');
    } catch (err: any) {
      error('Upload Failed', err?.message || 'Could not process image.');
    } finally {
      setUploadingBanner(false);
    }
  };

  const toggleContributor = (id: string) => {
    setContributorIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleSaveProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description || !githubUrl) {
      error('Error', 'Project title, description, and GitHub URL are required.');
      return;
    }

    const div = divisions.find((d) => d.id === divisionId);
    const primaryMember = users.find((u) => u.id === contributorIds[0]);
    const teamNames = contributorIds
      .map((id) => users.find((u) => u.id === id)?.fullName)
      .filter(Boolean)
      .join(', ');
    const techStack = techStackText.split(',').map((t) => t.trim()).filter(Boolean);

    if (editingProject) {
      DataService.updateProject(editingProject.id, {
        title,
        tagline,
        description,
        divisionId,
        divisionName: div?.name,
        leadId: primaryMember?.id || '',
        leadName: teamNames || primaryMember?.fullName || 'Unassigned',
        contributorIds,
        techStack,
        githubUrl,
        demoUrl,
        bannerUrl,
        status,
        featured,
      });
      success('Project Updated', `${title} has been updated.`);
    } else {
      DataService.createProject({
        title,
        slug: title.toLowerCase().replace(/\s+/g, '-'),
        tagline,
        description,
        divisionId,
        divisionName: div?.name,
        leadId: primaryMember?.id || '',
        leadName: teamNames || primaryMember?.fullName || 'Unassigned',
        contributorIds,
        techStack,
        githubUrl,
        demoUrl,
        bannerUrl,
        status,
        featured,
        starsCount: 120,
      });
      success('Project Created', `${title} has been added to the registry.`);
    }

    setShowModal(false);
    refreshList();
  };

  const handleDelete = (proj: Project) => {
    if (!window.confirm(`Delete project "${proj.title}"?`)) return;
    const ok = DataService.deleteProject(proj.id);
    if (ok) {
      success('Project Removed', `${proj.title} has been deleted.`);
      refreshList();
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-white">Project Registry</h2>
          <p className="text-xs text-[#9CA3AF] mt-0.5">
            Manage open-source repos, sprint deliverables, and hardware/software architectures.
          </p>
        </div>

        {isCoreCouncil && (
          <button
            onClick={handleOpenCreate}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#FFFFFF] to-[#D4D4D8] text-black font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-[#FFFFFF]/20 hover:brightness-105 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Create New Project</span>
          </button>
        )}
      </div>

      {/* Projects Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {projects.map((proj) => (
          <div
            key={proj.id}
            className="rounded-2xl border border-white/10 bg-[#0B0B0E] overflow-hidden flex flex-col justify-between hover:border-white/20 transition-all"
          >
            <div>
              <div className="relative h-40 overflow-hidden bg-white/5">
                <img
                  src={proj.bannerUrl}
                  alt={proj.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-3 left-3 px-2 py-0.5 rounded bg-black/80 backdrop-blur-md border border-white/10 text-[10px] font-mono text-[#FFFFFF]">
                  {proj.divisionName}
                </div>
                <div className="absolute top-3 right-3 px-2 py-0.5 rounded bg-black/80 backdrop-blur-md border border-white/10 text-[10px] font-mono text-white uppercase">
                  {proj.status}
                </div>
              </div>

              <div className="p-5 space-y-2">
                <h3 className="text-base font-bold text-white">{proj.title}</h3>
                <p className="text-xs text-[#FFFFFF] font-mono">{proj.tagline}</p>
                <p className="text-xs text-[#9CA3AF] line-clamp-2 leading-relaxed">
                  {proj.description}
                </p>

                <div className="flex flex-wrap gap-1.5 pt-2">
                  {proj.techStack.map((tech) => (
                    <span
                      key={tech}
                      className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/[0.04] text-[#9CA3AF]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-5 pt-3 border-t border-white/[0.06] flex items-center justify-between gap-3">
              <span className="text-[10px] font-mono text-[#9CA3AF] truncate">
                Team Members:{' '}
                <strong className="text-white">
                  {(proj.contributorIds && proj.contributorIds.length > 0
                    ? proj.contributorIds
                        .map((id) => users.find((u) => u.id === id)?.fullName)
                        .filter(Boolean)
                        .join(', ')
                    : '') ||
                    proj.leadName ||
                    'Unassigned'}
                </strong>
              </span>

              {isCoreCouncil && (
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => handleOpenEdit(proj)}
                    className="p-1.5 rounded-lg bg-white/[0.04] text-white hover:bg-white/10 transition-colors"
                  >
                    <Edit className="w-3.5 h-3.5 text-blue-400" />
                  </button>
                  <button
                    onClick={() => handleDelete(proj)}
                    className="p-1.5 rounded-lg bg-white/[0.04] text-red-400 hover:bg-red-500/10 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Modal for Create/Edit */}
      {showModal && (
        <div
          onClick={() => setShowModal(false)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
        >
          <form
            onSubmit={handleSaveProject}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl rounded-2xl border border-white/15 bg-[#111115] p-6 sm:p-8 space-y-4 shadow-2xl relative max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-lg font-bold text-white">
                {editingProject ? `Edit Project: ${editingProject.title}` : 'Initialize New Project'}
              </h3>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="text-[#9CA3AF] hover:text-white text-xs font-mono"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2">
                <label className="text-xs text-white/80 block mb-1">Project Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Synthetix Engine"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none focus:border-[#FFFFFF]/50"
                />
              </div>

              <div className="col-span-2">
                <label className="text-xs text-white/80 block mb-1">Tagline</label>
                <input
                  type="text"
                  placeholder="e.g. Recursive reasoning multi-agent orchestration runtime"
                  value={tagline}
                  onChange={(e) => setTagline(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none focus:border-[#FFFFFF]/50"
                />
              </div>

              <div>
                <label className="text-xs text-white/80 block mb-1">Division Track</label>
                <select
                  value={divisionId}
                  onChange={(e) => setDivisionId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none"
                >
                  {divisions.map((d) => (
                    <option key={d.id} value={d.id} className="bg-[#0B0B0E]">{d.name}</option>
                  ))}
                </select>
              </div>

              <div className="col-span-2">
                <label className="text-xs text-white/80 block mb-1.5">
                  Team Members ({contributorIds.length} selected)
                </label>
                <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto p-2.5 rounded-xl bg-white/[0.04] border border-white/10">
                  {users.map((u) => {
                    const selected = contributorIds.includes(u.id);
                    return (
                      <button
                        key={u.id}
                        type="button"
                        onClick={() => toggleContributor(u.id)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-colors cursor-pointer ${
                          selected
                            ? 'bg-[#0055FF]/25 border-[#38BDF8] text-white'
                            : 'bg-white/[0.03] border-white/10 text-[#9CA3AF] hover:text-white'
                        }`}
                      >
                        {u.fullName}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="col-span-2">
                <label className="text-xs text-white/80 block mb-1">Description *</label>
                <textarea
                  required
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full p-3 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none focus:border-[#FFFFFF]/50"
                />
              </div>

              <div className="col-span-2">
                <label className="text-xs text-white/80 block mb-1">Tech Stack (Comma separated)</label>
                <input
                  type="text"
                  value={techStackText}
                  onChange={(e) => setTechStackText(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none focus:border-[#FFFFFF]/50"
                />
              </div>

              <div>
                <label className="text-xs text-white/80 block mb-1">GitHub Repo URL *</label>
                <input
                  type="url"
                  required
                  value={githubUrl}
                  onChange={(e) => setGithubUrl(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none focus:border-[#FFFFFF]/50"
                />
              </div>

              <div>
                <label className="text-xs text-white/80 block mb-1">Live Demo / Documentation URL</label>
                <input
                  type="url"
                  value={demoUrl}
                  onChange={(e) => setDemoUrl(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none focus:border-[#FFFFFF]/50"
                />
              </div>

              <div className="col-span-2">
                <label className="text-xs text-white/80 block mb-1.5">Project Cover / Background Image</label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <label className="px-3.5 py-2 rounded-xl bg-[#0055FF]/15 border border-[#0066FF]/40 text-xs font-semibold text-[#38BDF8] hover:bg-[#0055FF]/25 cursor-pointer inline-flex items-center justify-center gap-2 shrink-0">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploadingBanner ? 'Processing...' : 'Upload Image'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleBannerUpload}
                      className="hidden"
                    />
                  </label>
                  <input
                    type="text"
                    placeholder="Or paste https://... cover image URL"
                    value={bannerUrl}
                    onChange={(e) => setBannerUrl(e.target.value)}
                    className="flex-1 px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none focus:border-[#FFFFFF]/50"
                  />
                </div>
                {bannerUrl && (
                  <div className="mt-2 relative h-32 rounded-xl overflow-hidden border border-white/10 bg-black/40">
                    <img src={bannerUrl} alt="Project cover preview" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => setBannerUrl('')}
                      className="absolute top-2 right-2 p-1 rounded-lg bg-black/80 text-white hover:text-red-400 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>

              <div>
                <label className="text-xs text-white/80 block mb-1">Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none"
                >
                  <option value="in_progress" className="bg-[#0B0B0E]">In Progress</option>
                  <option value="completed" className="bg-[#0B0B0E]">Completed</option>
                  <option value="planning" className="bg-[#0B0B0E]">Planning</option>
                  <option value="archived" className="bg-[#0B0B0E]">Archived</option>
                </select>
              </div>

              <div className="flex items-center gap-2 pt-6">
                <input
                  type="checkbox"
                  id="featured-check"
                  checked={featured}
                  onChange={(e) => setFeatured(e.target.checked)}
                  className="accent-[#FFFFFF]"
                />
                <label htmlFor="featured-check" className="text-xs text-white/80">
                  Feature on Public Homepage
                </label>
              </div>
            </div>

            <div className="pt-3 border-t border-white/10 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="px-4 py-2 rounded-xl border border-white/10 text-xs text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-[#FFFFFF] text-black font-bold text-xs"
              >
                Save Project
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
