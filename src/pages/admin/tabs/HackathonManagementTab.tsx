import React, { useState } from 'react';
import { DataService } from '../../../services/dataService';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';
import { Hackathon } from '../../../types';
import { compressImageToDataUrl } from '../../../utils/imageUpload';
import {
  Trophy,
  Plus,
  Edit,
  Trash2,
  Calendar,
  Award,
  Medal,
  CheckCircle2,
  Upload,
  X,
} from 'lucide-react';

export const HackathonManagementTab: React.FC = () => {
  const { isCoreCouncil } = useAuth();
  const { success, error } = useToast();

  const [hackathons, setHackathons] = useState<Hackathon[]>(() => DataService.getHackathons());
  const [showModal, setShowModal] = useState(false);
  const [editingHackathon, setEditingHackathon] = useState<Hackathon | null>(null);

  // Form State
  const [name, setName] = useState('');
  const [organizer, setOrganizer] = useState('');
  const [date, setDate] = useState('2026-10-15');
  const [location, setLocation] = useState('San Francisco, CA');
  const [mode, setMode] = useState<Hackathon['mode']>('in_person');
  const [projectTitle, setProjectTitle] = useState('');
  const [teamName, setTeamName] = useState('HackLab Taskforce');
  const [result, setResult] = useState<Hackathon['result']>('winner');
  const [prize, setPrize] = useState('');
  const [badge, setBadge] = useState('');
  const [story, setStory] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  const refreshList = () => {
    setHackathons(DataService.getHackathons());
  };

  const handleOpenCreate = () => {
    setEditingHackathon(null);
    setName('');
    setOrganizer('');
    setDate('2026-10-15');
    setLocation('Cambridge, MA');
    setMode('in_person');
    setProjectTitle('');
    setTeamName('HackLab Vanguard');
    setResult('winner');
    setPrize('$15,000 Grand Prize');
    setBadge('1ST PLACE OVERALL');
    setStory('');
    setPhotoUrl('');
    setShowModal(true);
  };

  const handleOpenEdit = (h: Hackathon) => {
    setEditingHackathon(h);
    setName(h.name);
    setOrganizer(h.organizer);
    setDate(h.date);
    setLocation(h.location);
    setMode(h.mode);
    setProjectTitle(h.projectTitle);
    setTeamName(h.teamName);
    setResult(h.result);
    setPrize(h.prize || '');
    setBadge(h.badge || '');
    setStory(h.story || '');
    setPhotoUrl(h.photoUrl || '');
    setShowModal(true);
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPhoto(true);
    try {
      const dataUrl = await compressImageToDataUrl(file);
      setPhotoUrl(dataUrl);
      success('Photo Attached', 'Hackathon photo ready to save.');
    } catch (err: any) {
      error('Upload Failed', err?.message || 'Could not process image.');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !projectTitle) {
      error('Error', 'Hackathon name and project title are required.');
      return;
    }

    if (editingHackathon) {
      DataService.updateHackathon(editingHackathon.id, {
        name,
        organizer,
        date,
        location,
        mode,
        projectTitle,
        teamName,
        result,
        prize,
        badge,
        story,
        photoUrl: photoUrl.trim() || undefined,
      });
      success('Hackathon Updated', `Record for ${name} saved.`);
    } else {
      DataService.createHackathon({
        name,
        organizer,
        date,
        location,
        mode,
        projectTitle,
        teamName,
        teamMemberIds: [],
        result,
        prize,
        badge,
        story,
        photoUrl: photoUrl.trim() || undefined,
      });
      success('Hackathon Logged', `${name} added to HackLab history.`);
    }

    setShowModal(false);
    refreshList();
  };

  const handleDelete = (h: Hackathon) => {
    if (!window.confirm(`Delete hackathon "${h.name}"?`)) return;
    DataService.deleteHackathon(h.id);
    success('Hackathon Deleted', `${h.name} record removed.`);
    refreshList();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-white">Hackathon Management</h2>
          <p className="text-xs text-[#9CA3AF] mt-0.5">
            Log competitive hackathon participations, track podium victories, and record cash bounties won.
          </p>
        </div>

        {isCoreCouncil && (
          <button
            onClick={handleOpenCreate}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#FFFFFF] to-[#D4D4D8] text-black font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-[#FFFFFF]/20 hover:brightness-105 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Add Hackathon Record</span>
          </button>
        )}
      </div>

      {/* Hackathons Table */}
      <div className="rounded-2xl border border-white/10 bg-[#0B0B0E] overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-white/10 bg-white/[0.02] text-[#9CA3AF] font-mono uppercase text-[10px]">
              <tr>
                <th className="py-3 px-4">Hackathon & Organizer</th>
                <th className="py-3 px-4">Date & Mode</th>
                <th className="py-3 px-4">Project & Team</th>
                <th className="py-3 px-4">Result & Badge</th>
                <th className="py-3 px-4">Prize Capital</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06] text-white/90">
              {hackathons.map((h) => (
                <tr key={h.id} className="hover:bg-white/[0.02] transition-colors">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      {h.photoUrl && (
                        <img
                          src={h.photoUrl}
                          alt={h.name}
                          className="w-10 h-10 rounded-lg object-cover border border-white/10 shrink-0"
                        />
                      )}
                      <div>
                        <span className="font-bold text-white block">{h.name}</span>
                        <span className="text-[11px] text-[#9CA3AF]">{h.organizer}</span>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4 font-mono text-[#9CA3AF]">
                    <span className="text-white block">{h.date}</span>
                    <span className="text-[10px] uppercase text-white/50">{h.mode}</span>
                  </td>
                  <td className="py-3 px-4">
                    <span className="text-[#FFFFFF] font-medium block">{h.projectTitle}</span>
                    <span className="text-[11px] text-[#9CA3AF]">{h.teamName}</span>
                  </td>
                  <td className="py-3 px-4">
                    <span className="inline-block px-2 py-0.5 rounded bg-[#FFFFFF]/10 text-[#FFFFFF] border border-[#FFFFFF]/20 text-[10px] font-mono font-bold uppercase">
                      {h.badge || h.result}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-mono font-semibold text-white">
                    {h.prize || '—'}
                  </td>
                  <td className="py-3 px-4 text-right">
                    {isCoreCouncil && (
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => handleOpenEdit(h)}
                          className="p-1.5 rounded-lg bg-white/[0.04] text-white hover:bg-white/10"
                        >
                          <Edit className="w-3.5 h-3.5 text-blue-400" />
                        </button>
                        <button
                          onClick={() => handleDelete(h)}
                          className="p-1.5 rounded-lg bg-white/[0.04] text-red-400 hover:bg-red-500/10"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal for Create/Edit */}
      {showModal && (
        <div
          onClick={() => setShowModal(false)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
        >
          <form
            onSubmit={handleSave}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl border border-white/15 bg-[#111115] p-6 sm:p-8 space-y-4 shadow-2xl relative max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-lg font-bold text-white">
                {editingHackathon ? `Edit: ${editingHackathon.name}` : 'Log Hackathon Record'}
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
              <div>
                <label className="text-xs text-white/80 block mb-1">Hackathon Name *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none focus:border-[#FFFFFF]/50"
                />
              </div>

              <div>
                <label className="text-xs text-white/80 block mb-1">Organizer</label>
                <input
                  type="text"
                  value={organizer}
                  onChange={(e) => setOrganizer(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none focus:border-[#FFFFFF]/50"
                />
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

              <div>
                <label className="text-xs text-white/80 block mb-1">Location & Mode</label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs text-white/80 block mb-1">Project Built *</label>
                <input
                  type="text"
                  required
                  value={projectTitle}
                  onChange={(e) => setProjectTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none focus:border-[#FFFFFF]/50"
                />
              </div>

              <div>
                <label className="text-xs text-white/80 block mb-1">Team Name</label>
                <input
                  type="text"
                  value={teamName}
                  onChange={(e) => setTeamName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs text-white/80 block mb-1">Result Standing</label>
                <select
                  value={result}
                  onChange={(e) => setResult(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none"
                >
                  <option value="winner" className="bg-[#0B0B0E]">Winner (1st Place)</option>
                  <option value="1st_runner_up" className="bg-[#0B0B0E]">1st Runner Up (2nd Place)</option>
                  <option value="2nd_runner_up" className="bg-[#0B0B0E]">2nd Runner Up (3rd Place)</option>
                  <option value="finalist" className="bg-[#0B0B0E]">Finalist</option>
                  <option value="participant" className="bg-[#0B0B0E]">Participant</option>
                  <option value="upcoming" className="bg-[#0B0B0E]">Upcoming</option>
                </select>
              </div>

              <div>
                <label className="text-xs text-white/80 block mb-1">Prize Award Amount</label>
                <input
                  type="text"
                  placeholder="e.g. $25,000 Cash Grant"
                  value={prize}
                  onChange={(e) => setPrize(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none"
                />
              </div>

              <div className="col-span-2">
                <label className="text-xs text-white/80 block mb-1">Badge Title</label>
                <input
                  type="text"
                  placeholder="e.g. 1ST PLACE OVERALL & BEST INFRASTRUCTURE"
                  value={badge}
                  onChange={(e) => setBadge(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none"
                />
              </div>

              <div className="col-span-2">
                <label className="text-xs text-white/80 block mb-1">Brief Hackathon Summary Story</label>
                <textarea
                  rows={2}
                  value={story}
                  onChange={(e) => setStory(e.target.value)}
                  className="w-full p-3 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none"
                />
              </div>

              <div className="col-span-2">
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
                    <img src={photoUrl} alt="Hackathon preview" className="w-full h-full object-cover" />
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
                Save Hackathon
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
