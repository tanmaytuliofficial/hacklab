import React, { useState } from 'react';
import { DataService } from '../../../services/dataService';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';
import { Division } from '../../../types';
import {
  Layers,
  Plus,
  Edit,
  Trash2,
  Users,
  FolderGit2,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';

export const DivisionManagementTab: React.FC = () => {
  const { canManageSystem } = useAuth();
  const { success, error } = useToast();

  const [divisions, setDivisions] = useState<Division[]>(() => DataService.getDivisions());
  const users = DataService.getUsers();

  const [showModal, setShowModal] = useState(false);
  const [editingDivision, setEditingDivision] = useState<Division | null>(null);

  // Form state
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [badge, setBadge] = useState('');
  const [focus, setFocus] = useState('');
  const [description, setDescription] = useState('');
  const [leadId, setLeadId] = useState('');
  const [activitiesText, setActivitiesText] = useState('');

  const refreshList = () => {
    setDivisions(DataService.getDivisions());
  };

  const handleOpenCreate = () => {
    setEditingDivision(null);
    setName('');
    setSlug('');
    setBadge('NEW TRACK');
    setFocus('Frontier Technology');
    setDescription('');
    setLeadId(users[0]?.id || '');
    setActivitiesText('Sprint Prototyping, Code Reviews, Competitions');
    setShowModal(true);
  };

  const handleOpenEdit = (div: Division) => {
    setEditingDivision(div);
    setName(div.name);
    setSlug(div.slug);
    setBadge(div.badge);
    setFocus(div.focus);
    setDescription(div.description);
    setLeadId(div.leadId);
    setActivitiesText(div.activities.join(', '));
    setShowModal(true);
  };

  const handleSaveDivision = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !description) {
      error('Missing Information', 'Division name and description are required.');
      return;
    }

    const leadUser = users.find((u) => u.id === leadId);
    const activities = activitiesText.split(',').map((a) => a.trim()).filter(Boolean);

    if (editingDivision) {
      DataService.updateDivision(editingDivision.id, {
        name,
        slug: slug || name.toLowerCase().replace(/\s+/g, '-'),
        badge,
        focus,
        description,
        leadId,
        leadName: leadUser?.fullName,
        leadAvatar: leadUser?.avatarUrl,
        activities,
      });
      success('Division Updated', `Changes to ${name} have been saved.`);
    } else {
      DataService.createDivision({
        name,
        slug: slug || name.toLowerCase().replace(/\s+/g, '-'),
        badge,
        focus,
        description,
        leadId,
        leadName: leadUser?.fullName,
        leadAvatar: leadUser?.avatarUrl,
        memberCount: 0,
        projectCount: 0,
        activities,
      });
      success('Division Created', `${name} has been initialized.`);
    }

    setShowModal(false);
    refreshList();
  };

  const handleDeleteDivision = (div: Division) => {
    if (!window.confirm(`Are you sure you want to delete division ${div.name}?`)) return;

    const ok = DataService.deleteDivision(div.id);
    if (ok) {
      success('Division Deleted', `${div.name} has been removed.`);
      refreshList();
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-white">Division Architecture</h2>
          <p className="text-xs text-[#9CA3AF] mt-0.5">
            Configure HackLab builder divisions, track leads, focus areas, and activities.
          </p>
        </div>

        {canManageSystem && (
          <button
            onClick={handleOpenCreate}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#FFFFFF] to-[#D4D4D8] text-black font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-[#FFFFFF]/20 hover:brightness-105 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Create New Division</span>
          </button>
        )}
      </div>

      {/* Divisions Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {divisions.map((div) => (
          <div
            key={div.id}
            className="p-6 rounded-2xl border border-white/10 bg-[#0B0B0E] flex flex-col justify-between space-y-4 hover:border-white/25 transition-all"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#FFFFFF]/10 text-[#FFFFFF] border border-[#FFFFFF]/20 font-bold">
                  {div.badge}
                </span>
                <span className="text-xs font-mono text-[#9CA3AF]">
                  {div.memberCount} Members
                </span>
              </div>

              <h3 className="text-xl font-bold text-white">{div.name}</h3>
              <p className="text-xs font-semibold text-[#FFFFFF]">{div.focus}</p>
              <p className="text-xs text-[#9CA3AF] leading-relaxed line-clamp-3">
                {div.description}
              </p>

              {/* Lead */}
              <div className="pt-2 flex items-center gap-2.5">
                <img
                  src={div.leadAvatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100'}
                  alt={div.leadName}
                  className="w-7 h-7 rounded-full object-cover border border-[#FFFFFF]/30"
                />
                <div>
                  <span className="text-[10px] font-mono text-[#9CA3AF] block uppercase">
                    Division Lead
                  </span>
                  <span className="text-xs font-bold text-white">{div.leadName}</span>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-white/[0.08] flex items-center justify-between">
              <span className="text-[10px] font-mono text-white/50">
                {div.activities.length} Workflows
              </span>

              {canManageSystem && (
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => handleOpenEdit(div)}
                    className="p-1.5 rounded-lg bg-white/[0.04] text-white hover:bg-white/10 transition-colors"
                    title="Edit Division"
                  >
                    <Edit className="w-3.5 h-3.5 text-blue-400" />
                  </button>
                  <button
                    onClick={() => handleDeleteDivision(div)}
                    className="p-1.5 rounded-lg bg-white/[0.04] text-red-400 hover:bg-red-500/10 transition-colors"
                    title="Delete Division"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Modal for Create / Edit */}
      {showModal && (
        <div
          onClick={() => setShowModal(false)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
        >
          <form
            onSubmit={handleSaveDivision}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl border border-white/15 bg-[#111115] p-6 sm:p-8 space-y-4 shadow-2xl relative"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-lg font-bold text-white">
                {editingDivision ? `Edit Division: ${editingDivision.name}` : 'Initialize New Division'}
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
                <label className="text-xs text-white/80 block mb-1">Division Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. HackLab Delta"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none focus:border-[#FFFFFF]/50"
                />
              </div>

              <div>
                <label className="text-xs text-white/80 block mb-1">Badge Tag</label>
                <input
                  type="text"
                  placeholder="e.g. QUANTUM COMPUTING"
                  value={badge}
                  onChange={(e) => setBadge(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none focus:border-[#FFFFFF]/50"
                />
              </div>

              <div className="col-span-2">
                <label className="text-xs text-white/80 block mb-1">Focus & Technology Domain *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Quantum Algorithms, Post-Quantum Cryptography & Simulation"
                  value={focus}
                  onChange={(e) => setFocus(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none focus:border-[#FFFFFF]/50"
                />
              </div>

              <div className="col-span-2">
                <label className="text-xs text-white/80 block mb-1">Assign Division Lead</label>
                <select
                  value={leadId}
                  onChange={(e) => setLeadId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none"
                >
                  {users.map((u) => (
                    <option key={u.id} value={u.id} className="bg-[#0B0B0E]">
                      {u.fullName} ({u.role}) — {u.designation}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-span-2">
                <label className="text-xs text-white/80 block mb-1">Division Description *</label>
                <textarea
                  required
                  rows={3}
                  placeholder="Detailed mission and technical scope of this division..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full p-3 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none focus:border-[#FFFFFF]/50"
                />
              </div>

              <div className="col-span-2">
                <label className="text-xs text-white/80 block mb-1">
                  Core Activities (Comma separated)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Circuit Emulation, Quantum Key Distribution, Paper Reviews"
                  value={activitiesText}
                  onChange={(e) => setActivitiesText(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none focus:border-[#FFFFFF]/50"
                />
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
                {editingDivision ? 'Save Updates' : 'Launch Division'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
