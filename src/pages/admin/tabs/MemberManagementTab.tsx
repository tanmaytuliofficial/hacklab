import React, { useEffect, useState } from 'react';
import { DataService } from '../../../services/dataService';
import { compareMemberId } from '../../../lib/utils';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';
import { UserProfile, UserRole } from '../../../types';
import { MemberIdCard } from '../../../components/member/MemberIdCard';
import {
  Users,
  UserPlus,
  Search,
  Filter,
  MoreVertical,
  Shield,
  Edit,
  Trash2,
  Coins,
  CheckCircle2,
  XCircle,
  IdCard,
  Lock,
  RotateCcw,
} from 'lucide-react';

export const MemberManagementTab: React.FC = () => {
  const { isPresident, canManageSystem, currentUser, refreshUserData } = useAuth();
  const { success, error } = useToast();

  const resizeImageFile = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const size = 360;
          canvas.width = size;
          canvas.height = size;
          const ctx = canvas.getContext('2d');
          if (!ctx) return resolve(String(reader.result));
          const minDim = Math.min(img.width, img.height);
          const sx = (img.width - minDim) / 2;
          const sy = (img.height - minDim) / 2;
          ctx.drawImage(img, sx, sy, minDim, minDim, 0, 0, size, size);
          resolve(canvas.toDataURL('image/jpeg', 0.85));
        };
        img.onerror = () => reject(new Error('Invalid image'));
        img.src = String(reader.result);
      };
      reader.onerror = () => reject(new Error('Failed to read image'));
      reader.readAsDataURL(file);
    });

  const [users, setUsers] = useState<UserProfile[]>(() => DataService.getUsers());
  const divisions = DataService.getDivisions();

  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [divisionFilter, setDivisionFilter] = useState('all');

  // Modal states
  const [editingMember, setEditingMember] = useState<UserProfile | null>(null);
  const [editPassword, setEditPassword] = useState('');
  const [inspectingMember, setInspectingMember] = useState<UserProfile | null>(null);
  const [adjustingPointsMember, setAdjustingPointsMember] = useState<UserProfile | null>(null);
  const [pointsAmount, setPointsAmount] = useState<number>(100);
  const [pointsReason, setPointsReason] = useState<string>('Hackathon Victory Bonus');
  const [showAddModal, setShowAddModal] = useState(false);

  // New Member Form State
  const [newFullName, setNewFullName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newUsername, setNewUsername] = useState('');
  const [newRole, setNewRole] = useState<UserRole>('TEAM_MEMBER');
  const [newDesignation, setNewDesignation] = useState('Software Engineer');
  const [newDivisionId, setNewDivisionId] = useState('beta');
  const [newCollege, setNewCollege] = useState('Imperial Institute of Technology');
  const [newCourse, setNewCourse] = useState('B.Tech Computer Science');
  const [newYear, setNewYear] = useState('2nd Year');
  const [removedMembers, setRemovedMembers] = useState<Array<{ id?: string; email?: string }>>([]);

  const fetchRemovedMembers = () => {
    fetch('/api/admin/delete-member', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ listRemoved: true }),
    })
      .then((res) => res.json())
      .then((data: { ok?: boolean; removed?: Array<{ id?: string; email?: string }> }) => {
        if (data.ok && Array.isArray(data.removed)) {
          setRemovedMembers(data.removed);
        }
      })
      .catch(() => {});
  };

  useEffect(() => {
    if (canManageSystem) fetchRemovedMembers();
  }, [canManageSystem]);

  const handleRestoreMember = async (item: { id?: string; email?: string }) => {
    try {
      const res = await fetch('/api/admin/delete-member', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ restore: true, id: item.id, email: item.email }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        removed?: Array<{ id?: string; email?: string }>;
      };
      if (res.ok && data.ok) {
        if (Array.isArray(data.removed)) setRemovedMembers(data.removed);
        await DataService.syncFromSupabase();
        refreshList();
        success('Member Unblocked', `${item.email || item.id} removed from blocklist and synced.`);
      }
    } catch {
      error('Restore Failed', 'Unable to reach /api/admin/delete-member.');
    }
  };

  const refreshList = () => {
    setUsers(DataService.getUsers());
  };

  const handleCreateMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFullName || !newEmail) {
      error('Error', 'Full name and email are required.');
      return;
    }

    const div = divisions.find((d) => d.id === newDivisionId);

    const created = DataService.createUser({
      fullName: newFullName,
      email: newEmail,
      username: newUsername.trim() || undefined,
      avatarUrl: `https://ui-avatars.com/api/?name=${encodeURIComponent(newFullName)}&background=0055FF&color=FFFFFF`,
      role: newRole,
      designation: newDesignation,
      divisionId: newDivisionId,
      divisionName: div?.name || 'HackLab Beta',
      college: newCollege,
      course: newCourse,
      year: newYear,
      skills: ['TypeScript', 'Full-Stack'],
      bio: 'Newly appointed member of HackLab Community.',
      status: 'active',
      points: 250,
    });

    // Also provision in centralized Supabase Auth + profiles when configured
    try {
      const res = await fetch('/api/admin/create-member', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: newEmail,
          username: newUsername.trim() || undefined,
          fullName: newFullName,
          role: newRole,
          designation: newDesignation,
          divisionId: newDivisionId,
          memberId: created.memberId,
          college: newCollege,
          course: newCourse,
          year: newYear,
        }),
      });
      const createPayload = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        id?: string;
        error?: string;
      };
      if (res.ok && createPayload.ok) {
        if (createPayload.id && createPayload.id !== created.id) {
          DataService.updateUser(created.id, { id: createPayload.id });
        }
        success('Member Registered', `${created.fullName} (${created.memberId}) added to centralized HackLab Auth.`);
      } else {
        error('Cloud Registration Failed', createPayload.error || 'Could not create member in Supabase.');
      }
    } catch {
      error('Cloud Registration Failed', 'Unable to reach /api/admin/create-member.');
    }

    setShowAddModal(false);
    setNewFullName('');
    setNewEmail('');
    setNewUsername('');
    refreshList();
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMember) return;

    const div = divisions.find((d) => d.id === editingMember.divisionId);
    const updatedPayload = {
      ...editingMember,
      divisionName: div?.name,
    };

    DataService.updateUser(editingMember.id, updatedPayload);

    try {
      const updateRes = await fetch('/api/admin/update-member', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedPayload),
      });
      if (!updateRes.ok) {
        const errData = (await updateRes.json().catch(() => ({}))) as { error?: string };
        error('Cloud Sync Failed', errData.error || 'Could not save member changes to database.');
      }
    } catch {
      error('Cloud Sync Failed', 'Unable to reach member update endpoint.');
    }

    if (canManageSystem && editPassword.trim()) {
      try {
        const res = await fetch('/api/admin/update-member-password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId: editingMember.id,
            email: editingMember.email,
            newPassword: editPassword.trim(),
            fullName: editingMember.fullName,
            role: editingMember.role,
            memberId: editingMember.memberId,
          }),
        });
        const data = (await res.json()) as { ok?: boolean; error?: string };
        if (!res.ok || !data.ok) {
          error('Password Update Failed', data.error || 'Could not update Supabase password.');
        } else {
          success('Password Updated', `New password set for ${editingMember.fullName}.`);
        }
      } catch {
        error('Password Update Failed', 'Unable to reach password update endpoint.');
      }
    }

    DataService.logActivity(
      currentUser?.id || 'ADMIN',
      currentUser?.fullName || 'Admin',
      'PRESIDENT',
      'UPDATED_MEMBER',
      'MEMBERS',
      `Updated member ${editingMember.fullName} (${editingMember.memberId})`
    );

    success('Member Updated', `Profile settings for ${editingMember.fullName} saved.`);
    setEditingMember(null);
    setEditPassword('');
    refreshList();
    await refreshUserData();
  };

  const handleDeleteMember = async (member: UserProfile) => {
    if (!isPresident && member.role === 'PRESIDENT') {
      error('Restricted', 'Only the President can remove the President account.');
      return;
    }
    if (!window.confirm(`Are you sure you want to permanently remove ${member.fullName} (${member.memberId})?`)) {
      return;
    }

    try {
      const delRes = await fetch('/api/admin/delete-member', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: member.id, email: member.email }),
      });
      const delPayload = (await delRes.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
      };
      if (!delRes.ok || !delPayload.ok) {
        error('Cloud Delete Failed', delPayload.error || 'Could not delete member from Supabase.');
        return;
      }
    } catch {
      error('Cloud Delete Failed', 'Unable to reach /api/admin/delete-member.');
      return;
    }

    const ok = DataService.deleteUser(member.id);
    if (ok) {
      DataService.logActivity(
        currentUser?.id || 'ADMIN',
        currentUser?.fullName || 'Admin',
        'PRESIDENT',
        'DELETED_MEMBER',
        'MEMBERS',
        `Removed member ${member.fullName} (${member.memberId})`
      );
      success('Member Removed', `${member.fullName} has been permanently deleted.`);
      refreshList();
      fetchRemovedMembers();
    }
  };

  const handleAdjustPoints = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjustingPointsMember) return;

    const newPoints = Math.max(0, (adjustingPointsMember.points ?? 0) + pointsAmount);

    DataService.addPoints(
      adjustingPointsMember.id,
      pointsAmount,
      pointsReason,
      currentUser?.id || 'ADMIN'
    );

    try {
      const res = await fetch('/api/admin/update-member', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: adjustingPointsMember.id,
          email: adjustingPointsMember.email,
          points: newPoints,
        }),
      });
      if (!res.ok) {
        error('Cloud Sync Failed', 'Points saved locally, but failed to sync to database.');
      } else {
        fetch('/api/telemetry', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'event',
            userId: currentUser?.id || 'ADMIN',
            email: currentUser?.email || adjustingPointsMember.email,
            memberId: currentUser?.memberId,
            fullName: currentUser?.fullName || 'President',
            role: currentUser?.role || 'PRESIDENT',
            module: 'POINTS',
            eventAction: 'POINTS_ADJUSTED',
            details: `${pointsAmount >= 0 ? '+' : ''}${pointsAmount} pts for ${adjustingPointsMember.fullName} (${adjustingPointsMember.memberId}) — ${pointsReason}`,
          }),
        }).catch(() => {});
      }
    } catch {
      error('Cloud Sync Failed', 'Unable to sync points to database.');
    }

    success('Hack Points Adjusted', `${pointsAmount >= 0 ? '+' : ''}${pointsAmount} pts to ${adjustingPointsMember.fullName}`);
    setAdjustingPointsMember(null);
    refreshList();
    await refreshUserData();
  };

  const filteredUsers = users.filter((u) => {
    const matchesSearch =
      search === '' ||
      u.fullName.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase()) ||
      u.memberId.toLowerCase().includes(search.toLowerCase()) ||
      u.designation.toLowerCase().includes(search.toLowerCase());

    const matchesRole = roleFilter === 'all' || u.role === roleFilter;
    const matchesDiv = divisionFilter === 'all' || u.divisionId === divisionFilter;

    return matchesSearch && matchesRole && matchesDiv;
  }).sort((a, b) => compareMemberId(a.memberId, b.memberId));

  return (
    <div className="space-y-6">
      {/* Title Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-white">Member Management</h2>
          <p className="text-xs text-[#9CA3AF] mt-0.5">
            Manage official builder credentials, role-based permissions, and division assignments.
          </p>
        </div>

        {canManageSystem && (
          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#FFFFFF] to-[#D4D4D8] text-black font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-[#FFFFFF]/20 hover:brightness-105 transition-all cursor-pointer"
          >
            <UserPlus className="w-4 h-4 stroke-[2.5]" />
            <span>Add New Member</span>
          </button>
        )}
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-2xl border border-white/10 bg-[#0B0B0E] flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-[#9CA3AF] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by name, ID (e.g. HL-0001), email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white placeholder-[#9CA3AF] focus:outline-none focus:border-[#FFFFFF]/50"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none cursor-pointer"
          >
            <option value="all" className="bg-[#0B0B0E]">All Roles</option>
            <option value="PRESIDENT" className="bg-[#0B0B0E]">President</option>
            <option value="VICE_PRESIDENT" className="bg-[#0B0B0E]">Vice President</option>
            <option value="CORE_COUNCIL" className="bg-[#0B0B0E]">Core Council</option>
            <option value="DIVISION_LEAD" className="bg-[#0B0B0E]">Division Lead</option>
            <option value="TEAM_MEMBER" className="bg-[#0B0B0E]">Team Member</option>
          </select>

          <select
            value={divisionFilter}
            onChange={(e) => setDivisionFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none cursor-pointer"
          >
            <option value="all" className="bg-[#0B0B0E]">All Divisions</option>
            {divisions.map((d) => (
              <option key={d.id} value={d.id} className="bg-[#0B0B0E]">{d.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Members Table */}
      <div className="rounded-2xl border border-white/10 bg-[#0B0B0E] overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-white/10 bg-white/[0.02] text-[#9CA3AF] font-mono uppercase text-[10px]">
              <tr>
                <th className="py-3 px-4">Member</th>
                <th className="py-3 px-4">HackLab ID</th>
                <th className="py-3 px-4">Role & Designation</th>
                <th className="py-3 px-4">Division</th>
                <th className="py-3 px-4">Hack Points</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06] text-white/90">
              {filteredUsers.map((m) => (
                <tr key={m.id} className="hover:bg-white/[0.02] transition-colors">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={m.avatarUrl}
                        alt={m.fullName}
                        className="w-8 h-8 rounded-full object-cover border border-white/10"
                      />
                      <div>
                        <span className="font-bold text-white block">{m.fullName}</span>
                        <span className="text-[11px] text-[#9CA3AF]">{m.email}</span>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4 font-mono font-bold text-[#FFFFFF]">
                    {m.memberId}
                  </td>
                  <td className="py-3 px-4">
                    <span className="text-white font-medium block">{m.designation}</span>
                    <span className="text-[10px] font-mono text-[#9CA3AF] uppercase">{m.role.replace(/_/g, ' ')}</span>
                  </td>
                  <td className="py-3 px-4 font-mono text-white/80">
                    {m.divisionName || '—'}
                  </td>
                  <td className="py-3 px-4">
                    <button
                      onClick={() => {
                        setAdjustingPointsMember(m);
                        setPointsAmount(100);
                      }}
                      className="px-2 py-0.5 rounded bg-white/[0.04] hover:bg-[#FFFFFF]/10 hover:text-[#FFFFFF] text-white font-mono font-semibold transition-colors flex items-center gap-1 cursor-pointer"
                    >
                      <Coins className="w-3 h-3 text-[#FFFFFF]" />
                      <span>{m.points} pts</span>
                    </button>
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`inline-block px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase ${
                        m.status === 'active'
                          ? 'bg-white/15 text-zinc-200 border border-white/30'
                          : 'bg-red-500/15 text-red-400 border border-red-500/30'
                      }`}
                    >
                      {m.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => setInspectingMember(m)}
                        title="View Digital ID Card"
                        className="p-1.5 rounded-lg bg-white/[0.04] hover:bg-white/10 text-white transition-colors"
                      >
                        <IdCard className="w-3.5 h-3.5 text-[#FFFFFF]" />
                      </button>

                      {canManageSystem && (isPresident || m.role !== 'PRESIDENT') && (
                        <>
                          <button
                            onClick={() => setEditingMember({ ...m })}
                            title="Edit Role & Details"
                            className="p-1.5 rounded-lg bg-white/[0.04] hover:bg-white/10 text-white transition-colors"
                          >
                            <Edit className="w-3.5 h-3.5 text-blue-400" />
                          </button>
                          <button
                            onClick={() => handleDeleteMember(m)}
                            title="Delete Member"
                            className="p-1.5 rounded-lg bg-white/[0.04] hover:bg-red-500/20 text-red-400 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Removed / Blocklisted Members (1-click Restore) */}
      {canManageSystem && removedMembers.length > 0 && (
        <div className="rounded-2xl border border-white/10 bg-[#0B0B0E] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-white">Removed Members</h3>
              <p className="text-[11px] text-[#9CA3AF]">
                Previously removed emails. Click Restore to unblock and re-sync them into the roster.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {removedMembers.map((item, idx) => (
              <div
                key={`${item.email || item.id || idx}`}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl bg-white/[0.03] border border-white/10 text-xs"
              >
                <span className="font-mono text-zinc-200">{item.email || item.id}</span>
                <button
                  type="button"
                  onClick={() => handleRestoreMember(item)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#0055FF]/20 hover:bg-[#0055FF]/35 border border-[#0066FF]/40 text-[#38BDF8] text-[11px] font-semibold cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Restore</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Inspect Member ID Modal */}
      {inspectingMember && (
        <div
          onClick={() => setInspectingMember(null)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-3xl p-2 relative"
          >
            <MemberIdCard member={inspectingMember} />
            <button
              onClick={() => setInspectingMember(null)}
              className="mt-3 w-full py-2 rounded-xl bg-white/[0.06] text-xs font-mono text-white/80 hover:text-white"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Edit Member Modal */}
      {editingMember && (
        <div
          onClick={() => setEditingMember(null)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
        >
          <form
            onSubmit={handleSaveEdit}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl border border-white/15 bg-[#111115] p-6 space-y-4 shadow-2xl relative"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-base font-bold text-white">Edit Member: {editingMember.fullName}</h3>
              <button
                type="button"
                onClick={() => setEditingMember(null)}
                className="text-[#9CA3AF] hover:text-white text-xs font-mono cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Member Photo Upload / URL (Admin Control) */}
            <div className="flex items-center gap-4 p-3 rounded-xl bg-white/[0.03] border border-white/10">
              <img
                src={editingMember.avatarUrl}
                alt={editingMember.fullName}
                className="w-14 h-14 rounded-xl object-cover border border-white/20 shrink-0"
              />
              <div className="flex-1 space-y-1.5 min-w-0">
                <label className="inline-block px-3 py-1.5 rounded-lg bg-[#0066FF]/20 border border-[#0066FF]/40 text-[#38BDF8] text-[11px] font-semibold cursor-pointer hover:bg-[#0066FF]/30">
                  Upload Member Photo
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      try {
                        const dataUrl = await resizeImageFile(file);
                        setEditingMember({ ...editingMember, avatarUrl: dataUrl });
                      } catch {
                        error('Invalid Image', 'Please choose a valid image file.');
                      }
                    }}
                  />
                </label>
                <input
                  type="text"
                  value={editingMember.avatarUrl}
                  onChange={(e) => setEditingMember({ ...editingMember, avatarUrl: e.target.value })}
                  placeholder="Or paste photo URL"
                  className="w-full px-2.5 py-1.5 rounded-lg bg-white/[0.04] border border-white/10 text-[11px] text-white focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-white/80 block mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={editingMember.fullName}
                  onChange={(e) => setEditingMember({ ...editingMember, fullName: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs text-white/80 block mb-1">Member ID</label>
                <input
                  type="text"
                  required
                  disabled={!canManageSystem}
                  value={editingMember.memberId}
                  onChange={(e) => setEditingMember({ ...editingMember, memberId: e.target.value })}
                  placeholder="e.g. HL-0001 or #001"
                  className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white font-mono focus:outline-none disabled:opacity-50"
                />
              </div>

              <div>
                <label className="text-xs text-white/80 block mb-1">Username</label>
                <input
                  type="text"
                  disabled={!canManageSystem}
                  value={editingMember.username || ''}
                  onChange={(e) => setEditingMember({ ...editingMember, username: e.target.value })}
                  placeholder="e.g. tanmay@hacklab"
                  className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white font-mono focus:outline-none disabled:opacity-50"
                />
              </div>

              <div>
                <label className="text-xs text-white/80 block mb-1">Designation</label>
                <input
                  type="text"
                  required
                  value={editingMember.designation}
                  onChange={(e) => setEditingMember({ ...editingMember, designation: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-white/80 block mb-1">Role Assignment</label>
                <select
                  disabled={!canManageSystem || (!isPresident && editingMember.role === 'PRESIDENT')}
                  value={editingMember.role}
                  onChange={(e) => setEditingMember({ ...editingMember, role: e.target.value as UserRole })}
                  className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none disabled:opacity-50"
                >
                  {isPresident && <option value="PRESIDENT" className="bg-[#0B0B0E]">President</option>}
                  <option value="VICE_PRESIDENT" className="bg-[#0B0B0E]">Vice President</option>
                  <option value="CORE_COUNCIL" className="bg-[#0B0B0E]">Core Council</option>
                  <option value="DIVISION_LEAD" className="bg-[#0B0B0E]">Division Lead</option>
                  <option value="TEAM_MEMBER" className="bg-[#0B0B0E]">Team Member</option>
                </select>
              </div>

              <div>
                <label className="text-xs text-white/80 block mb-1">Division</label>
                <select
                  value={editingMember.divisionId || ''}
                  onChange={(e) => setEditingMember({ ...editingMember, divisionId: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none"
                >
                  <option value="" className="bg-[#0B0B0E]">Unassigned</option>
                  {divisions.map((d) => (
                    <option key={d.id} value={d.id} className="bg-[#0B0B0E]">{d.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="text-xs text-white/80 block mb-1">Skills (Comma separated)</label>
              <input
                type="text"
                value={editingMember.skills.join(', ')}
                onChange={(e) =>
                  setEditingMember({
                    ...editingMember,
                    skills: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                  })
                }
                placeholder="Full Stack Development, DevOps, AI"
                className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-white/80 block mb-1">LinkedIn URL</label>
                <input
                  type="url"
                  value={editingMember.linkedinUrl || ''}
                  onChange={(e) => setEditingMember({ ...editingMember, linkedinUrl: e.target.value })}
                  placeholder="https://linkedin.com/in/..."
                  className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs text-white/80 block mb-1">GitHub URL</label>
                <input
                  type="url"
                  value={editingMember.githubUrl || ''}
                  onChange={(e) => setEditingMember({ ...editingMember, githubUrl: e.target.value })}
                  placeholder="https://github.com/..."
                  className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs text-white/80 block mb-1">Instagram URL</label>
                <input
                  type="url"
                  value={editingMember.instagramUrl || ''}
                  onChange={(e) => setEditingMember({ ...editingMember, instagramUrl: e.target.value })}
                  placeholder="https://instagram.com/..."
                  className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs text-white/80 block mb-1">Portfolio URL</label>
                <input
                  type="url"
                  value={editingMember.portfolioUrl || ''}
                  onChange={(e) => setEditingMember({ ...editingMember, portfolioUrl: e.target.value })}
                  placeholder="https://..."
                  className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="text-xs text-white/80 block mb-1">Account Status</label>
              <select
                value={editingMember.status}
                onChange={(e) => setEditingMember({ ...editingMember, status: e.target.value as any })}
                className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none"
              >
                <option value="active" className="bg-[#0B0B0E]">Active</option>
                <option value="suspended" className="bg-[#0B0B0E]">Suspended</option>
                <option value="inactive" className="bg-[#0B0B0E]">Inactive</option>
              </select>
            </div>

            {canManageSystem && (
              <div>
                <label className="text-xs text-white/80 block mb-1">
                  Set New Password (optional)
                </label>
                <input
                  type="password"
                  value={editPassword}
                  onChange={(e) => setEditPassword(e.target.value)}
                  placeholder="Leave blank to keep current password"
                  minLength={6}
                  className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#FFFFFF]/50"
                />
              </div>
            )}

            <div className="pt-3 border-t border-white/10 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingMember(null)}
                className="px-4 py-2 rounded-xl border border-white/10 text-xs text-white hover:bg-white/5"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-[#FFFFFF] text-black font-bold text-xs hover:brightness-105"
              >
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Adjust Points Modal */}
      {adjustingPointsMember && (
        <div
          onClick={() => setAdjustingPointsMember(null)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
        >
          <form
            onSubmit={handleAdjustPoints}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-2xl border border-white/15 bg-[#111115] p-6 space-y-4 shadow-2xl relative"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-base font-bold text-white">Adjust Hack Points</h3>
              <button
                type="button"
                onClick={() => setAdjustingPointsMember(null)}
                className="text-[#9CA3AF] hover:text-white text-xs font-mono"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-[#9CA3AF]">
              Crediting or debiting points for <strong className="text-white">{adjustingPointsMember.fullName}</strong>. Current: {adjustingPointsMember.points} pts.
            </p>

            <div>
              <label className="text-xs text-white/80 block mb-1">Amount (Positive or Negative)</label>
              <input
                type="number"
                required
                value={pointsAmount}
                onChange={(e) => setPointsAmount(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none focus:border-[#FFFFFF]/50"
              />
            </div>

            <div>
              <label className="text-xs text-white/80 block mb-1">Reason / Reference</label>
              <input
                type="text"
                required
                value={pointsReason}
                onChange={(e) => setPointsReason(e.target.value)}
                placeholder="e.g. Code Review Bounty / Hackathon Prize"
                className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none focus:border-[#FFFFFF]/50"
              />
            </div>

            {canManageSystem && (
              <div>
                <label className="text-xs text-white/80 block mb-1">
                  Set New Password (optional)
                </label>
                <input
                  type="password"
                  value={editPassword}
                  onChange={(e) => setEditPassword(e.target.value)}
                  placeholder="Leave blank to keep current password"
                  minLength={6}
                  className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#FFFFFF]/50"
                />
              </div>
            )}

            <div className="pt-3 border-t border-white/10 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setAdjustingPointsMember(null)}
                className="px-4 py-2 rounded-xl border border-white/10 text-xs text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-[#FFFFFF] text-black font-bold text-xs"
              >
                Update Points
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Add New Member Modal */}
      {showAddModal && (
        <div
          onClick={() => setShowAddModal(false)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
        >
          <form
            onSubmit={handleCreateMember}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl border border-white/15 bg-[#111115] p-6 sm:p-8 space-y-4 shadow-2xl relative"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-lg font-bold text-white">Enroll New Member</h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="text-[#9CA3AF] hover:text-white text-xs font-mono"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-white/80 block mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Brandon Stark"
                  value={newFullName}
                  onChange={(e) => setNewFullName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none focus:border-[#FFFFFF]/50"
                />
              </div>

              <div>
                <label className="text-xs text-white/80 block mb-1">Email *</label>
                <input
                  type="email"
                  required
                  placeholder="e.g. brandon@student.edu"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none focus:border-[#FFFFFF]/50"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="text-xs text-white/80 block mb-1">Username (Constant Login Handle)</label>
                <input
                  type="text"
                  placeholder="e.g. ansh@hacklab"
                  value={newUsername}
                  onChange={(e) => setNewUsername(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white font-mono placeholder-zinc-500 focus:outline-none focus:border-[#FFFFFF]/50"
                />
              </div>

              <div>
                <label className="text-xs text-white/80 block mb-1">Role</label>
                <select
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value as UserRole)}
                  className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none"
                >
                  <option value="TEAM_MEMBER" className="bg-[#0B0B0E]">Team Member</option>
                  <option value="DIVISION_LEAD" className="bg-[#0B0B0E]">Division Lead</option>
                  <option value="CORE_COUNCIL" className="bg-[#0B0B0E]">Core Council</option>
                  <option value="VICE_PRESIDENT" className="bg-[#0B0B0E]">Vice President</option>
                </select>
              </div>

              <div>
                <label className="text-xs text-white/80 block mb-1">Division</label>
                <select
                  value={newDivisionId}
                  onChange={(e) => setNewDivisionId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none"
                >
                  {divisions.map((d) => (
                    <option key={d.id} value={d.id} className="bg-[#0B0B0E]">{d.name}</option>
                  ))}
                </select>
              </div>

              <div className="col-span-2">
                <label className="text-xs text-white/80 block mb-1">Designation</label>
                <input
                  type="text"
                  placeholder="e.g. Embedded Firmware Engineer"
                  value={newDesignation}
                  onChange={(e) => setNewDesignation(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none focus:border-[#FFFFFF]/50"
                />
              </div>

              <div>
                <label className="text-xs text-white/80 block mb-1">College</label>
                <input
                  type="text"
                  value={newCollege}
                  onChange={(e) => setNewCollege(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none focus:border-[#FFFFFF]/50"
                />
              </div>

              <div>
                <label className="text-xs text-white/80 block mb-1">Course</label>
                <input
                  type="text"
                  value={newCourse}
                  onChange={(e) => setNewCourse(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none focus:border-[#FFFFFF]/50"
                />
              </div>

              <div>
                <label className="text-xs text-white/80 block mb-1">Year</label>
                <select
                  value={newYear}
                  onChange={(e) => setNewYear(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none focus:border-[#FFFFFF]/50"
                >
                  <option value="1st Year" className="bg-[#0B0B0E]">1st Year</option>
                  <option value="2nd Year" className="bg-[#0B0B0E]">2nd Year</option>
                  <option value="3rd Year" className="bg-[#0B0B0E]">3rd Year</option>
                  <option value="4th Year" className="bg-[#0B0B0E]">4th Year</option>
                  <option value="Alumni / Graduate" className="bg-[#0B0B0E]">Alumni / Graduate</option>
                </select>
              </div>
            </div>

            <div className="pt-4 border-t border-white/10 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="px-4 py-2 rounded-xl border border-white/10 text-xs text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-[#FFFFFF] text-black font-bold text-xs"
              >
                Create Member & Issue ID
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
