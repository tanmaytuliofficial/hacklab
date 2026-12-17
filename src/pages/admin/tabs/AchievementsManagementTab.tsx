import React, { useState } from 'react';
import { DataService } from '../../../services/dataService';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';
import { Achievement } from '../../../types';
import { compressImageToDataUrl } from '../../../utils/imageUpload';
import {
  Trophy,
  Plus,
  Edit,
  Trash2,
  ShieldCheck,
  Award,
  Upload,
  X,
} from 'lucide-react';

export const AchievementsManagementTab: React.FC = () => {
  const { canManageSystem } = useAuth();
  const { success, error } = useToast();

  const [achievements, setAchievements] = useState<Achievement[]>(() => DataService.getAchievements());
  const [showModal, setShowModal] = useState(false);
  const [editingAch, setEditingAch] = useState<Achievement | null>(null);

  // Form State
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<Achievement['category']>('hackathon');
  const [date, setDate] = useState('2026-03-01');
  const [description, setDescription] = useState('');
  const [awardAmount, setAwardAmount] = useState('');
  const [verified, setVerified] = useState(true);
  const [photoUrl, setPhotoUrl] = useState('');
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  const refreshList = () => {
    setAchievements(DataService.getAchievements());
  };

  const handleOpenCreate = () => {
    setEditingAch(null);
    setTitle('');
    setCategory('hackathon');
    setDate('2026-03-01');
    setDescription('');
    setAwardAmount('$10,000');
    setVerified(true);
    setPhotoUrl('');
    setShowModal(true);
  };

  const handleOpenEdit = (ach: Achievement) => {
    setEditingAch(ach);
    setTitle(ach.title);
    setCategory(ach.category);
    setDate(ach.date);
    setDescription(ach.description);
    setAwardAmount(ach.awardAmount || '');
    setVerified(ach.verified);
    setPhotoUrl(ach.photoUrl || '');
    setShowModal(true);
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPhoto(true);
    try {
      const dataUrl = await compressImageToDataUrl(file);
      setPhotoUrl(dataUrl);
      success('Photo Attached', 'Achievement photo ready to save.');
    } catch (err: any) {
      error('Upload Failed', err?.message || 'Could not process image.');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description) {
      error('Error', 'Title and description are required.');
      return;
    }

    if (editingAch) {
      DataService.updateAchievement(editingAch.id, {
        title,
        category,
        date,
        description,
        awardAmount,
        verified,
        photoUrl: photoUrl.trim() || undefined,
      });
      success('Achievement Updated', `${title} has been updated.`);
    } else {
      DataService.createAchievement({
        title,
        category,
        date,
        description,
        memberIds: [],
        awardAmount,
        verified,
        photoUrl: photoUrl.trim() || undefined,
      });
      success('Achievement Created', `${title} recorded.`);
    }

    setShowModal(false);
    refreshList();
  };

  const handleDelete = (ach: Achievement) => {
    if (!window.confirm(`Delete achievement "${ach.title}"?`)) return;
    DataService.deleteAchievement(ach.id);
    success('Achievement Removed', `${ach.title} deleted.`);
    refreshList();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-white">Achievements & Medals</h2>
          <p className="text-xs text-[#9CA3AF] mt-0.5">
            Log competitive awards, patents, grants, and community milestones.
          </p>
        </div>

        {canManageSystem && (
          <button
            onClick={handleOpenCreate}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#FFFFFF] to-[#D4D4D8] text-black font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-[#FFFFFF]/20 hover:brightness-105 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Add Achievement</span>
          </button>
        )}
      </div>

      {/* Grid */}
      <div className="space-y-3">
        {achievements.map((ach) => (
          <div
            key={ach.id}
            className="p-5 rounded-2xl border border-white/10 bg-[#0B0B0E] flex flex-col md:flex-row md:items-center justify-between gap-4 hover:border-white/20 transition-all"
          >
            <div className="flex items-start gap-4 flex-1">
              {ach.photoUrl && (
                <img
                  src={ach.photoUrl}
                  alt={ach.title}
                  className="w-16 h-16 rounded-xl object-cover border border-white/10 shrink-0"
                />
              )}
              <div className="space-y-1.5 flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#FFFFFF]/10 text-[#FFFFFF] font-bold uppercase">
                    {ach.category}
                  </span>
                  <span className="text-xs font-mono text-[#9CA3AF]">{ach.date}</span>
                  {ach.verified && (
                    <span className="flex items-center gap-1 text-[11px] text-[#FFFFFF] font-mono">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>VERIFIED</span>
                    </span>
                  )}
                </div>
                <h3 className="text-base font-bold text-white">{ach.title}</h3>
                <p className="text-xs text-[#9CA3AF] leading-relaxed max-w-2xl">{ach.description}</p>
              </div>
            </div>

            <div className="flex items-center justify-between md:justify-end gap-4 shrink-0">
              {ach.awardAmount && (
                <span className="text-sm font-mono font-bold text-[#FFFFFF]">
                  {ach.awardAmount}
                </span>
              )}

              {canManageSystem && (
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => handleOpenEdit(ach)}
                    className="p-1.5 rounded-lg bg-white/[0.04] text-white hover:bg-white/10"
                  >
                    <Edit className="w-3.5 h-3.5 text-blue-400" />
                  </button>
                  <button
                    onClick={() => handleDelete(ach)}
                    className="p-1.5 rounded-lg bg-white/[0.04] text-red-400 hover:bg-red-500/10"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {showModal && (
        <div
          onClick={() => setShowModal(false)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
        >
          <form
            onSubmit={handleSave}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl border border-white/15 bg-[#111115] p-6 space-y-4 shadow-2xl relative"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-lg font-bold text-white">
                {editingAch ? `Edit: ${editingAch.title}` : 'Record Achievement'}
              </h3>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="text-[#9CA3AF] hover:text-white text-xs font-mono"
              >
                ✕
              </button>
            </div>

            <div>
              <label className="text-xs text-white/80 block mb-1">Title *</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none focus:border-[#FFFFFF]/50"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-white/80 block mb-1">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none"
                >
                  <option value="hackathon" className="bg-[#0B0B0E]">Hackathon Win</option>
                  <option value="grant" className="bg-[#0B0B0E]">Grant / Bounty</option>
                  <option value="milestone" className="bg-[#0B0B0E]">Community Milestone</option>
                  <option value="startup" className="bg-[#0B0B0E]">Startup Spinout</option>
                  <option value="publication" className="bg-[#0B0B0E]">Research Publication</option>
                </select>
              </div>

              <div>
                <label className="text-xs text-white/80 block mb-1">Date</label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="text-xs text-white/80 block mb-1">Award Amount (Optional)</label>
              <input
                type="text"
                placeholder="e.g. $25,000 Cash Grant"
                value={awardAmount}
                onChange={(e) => setAwardAmount(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs text-white/80 block mb-1">Description *</label>
              <textarea
                required
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full p-3 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs text-white/80 block mb-1.5">Attach Photo (Optional)</label>
              <div className="flex flex-col sm:flex-row gap-2">
                <label className="px-3.5 py-2 rounded-xl bg-[#0055FF]/15 border border-[#0066FF]/40 text-xs font-semibold text-[#38BDF8] hover:bg-[#0055FF]/25 cursor-pointer inline-flex items-center justify-center gap-2 shrink-0">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{uploadingPhoto ? 'Processing...' : 'Upload Photo'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                </label>
                <input
                  type="text"
                  placeholder="Or paste https://... photo URL"
                  value={photoUrl}
                  onChange={(e) => setPhotoUrl(e.target.value)}
                  className="flex-1 px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none"
                />
              </div>
              {photoUrl && (
                <div className="mt-2 relative h-32 rounded-xl overflow-hidden border border-white/10 bg-black/40">
                  <img src={photoUrl} alt="Achievement preview" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => setPhotoUrl('')}
                    className="absolute top-2 right-2 p-1 rounded-lg bg-black/80 text-white hover:text-red-400 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 pt-2">
              <input
                type="checkbox"
                id="verified-check"
                checked={verified}
                onChange={(e) => setVerified(e.target.checked)}
                className="accent-[#FFFFFF]"
              />
              <label htmlFor="verified-check" className="text-xs text-white/80">
                Mark as Verified Proof of Work
              </label>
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
                Save
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
