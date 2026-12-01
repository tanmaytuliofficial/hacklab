import React, { useState } from 'react';
import { DataService } from '../../../services/dataService';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';
import { Announcement } from '../../../types';
import {
  Bell,
  Plus,
  Trash2,
  Pin,
  AlertCircle,
  Sparkles,
} from 'lucide-react';

export const AnnouncementsTab: React.FC = () => {
  const { canManageContent, currentUser } = useAuth();
  const { success, error } = useToast();

  const [announcements, setAnnouncements] = useState<Announcement[]>(() => DataService.getAnnouncements());
  const [showModal, setShowModal] = useState(false);

  // Form
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [priority, setPriority] = useState<Announcement['priority']>('normal');
  const [pinned, setPinned] = useState(false);

  const refreshList = () => {
    setAnnouncements(DataService.getAnnouncements());
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !content) return;

    DataService.createAnnouncement({
      title,
      content,
      priority,
      authorId: currentUser?.id || 'usr-001',
      authorName: currentUser?.fullName || 'Ethan Carter',
      authorRole: currentUser?.designation || 'President',
      pinned,
    });

    success('Announcement Broadcasted', 'The announcement is now visible on member dashboards.');
    setShowModal(false);
    setTitle('');
    setContent('');
    refreshList();
  };

  const handleDelete = (id: string) => {
    DataService.deleteAnnouncement(id);
    success('Announcement Removed', 'Deleted from feed.');
    refreshList();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-white">Community Announcements</h2>
          <p className="text-xs text-[#9CA3AF] mt-0.5">
            Broadcast official decrees, grant disbursement notices, and hackathon alerts to members.
          </p>
        </div>

        {canManageContent && (
          <button
            onClick={() => setShowModal(true)}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#FFFFFF] to-[#D4D4D8] text-black font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-[#FFFFFF]/20 hover:brightness-105 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Broadcast Update</span>
          </button>
        )}
      </div>

      {/* Announcements List */}
      <div className="space-y-4">
        {announcements.map((ann) => (
          <div
            key={ann.id}
            className={`p-6 rounded-2xl border transition-all ${
              ann.pinned
                ? 'bg-[#141418] border-[#FFFFFF]/30 shadow-md shadow-[#FFFFFF]/10'
                : 'bg-[#0B0B0E] border-white/10 hover:border-white/20'
            }`}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-2 flex-1">
                <div className="flex items-center gap-2">
                  {ann.pinned && (
                    <span className="flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded bg-[#FFFFFF]/15 text-[#FFFFFF] font-bold">
                      <Pin className="w-3 h-3 rotate-45" />
                      <span>PINNED NOTICE</span>
                    </span>
                  )}
                  <span
                    className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold uppercase ${
                      ann.priority === 'urgent'
                        ? 'bg-red-500/15 text-red-400 border border-red-500/30'
                        : ann.priority === 'high'
                        ? 'bg-yellow-500/15 text-yellow-400 border border-yellow-500/30'
                        : 'bg-white/[0.04] text-[#9CA3AF]'
                    }`}
                  >
                    {ann.priority}
                  </span>
                  <span className="text-[11px] font-mono text-[#9CA3AF]">
                    {new Date(ann.createdAt).toLocaleDateString()}
                  </span>
                </div>

                <h3 className="text-base sm:text-lg font-bold text-white">{ann.title}</h3>
                <p className="text-xs sm:text-sm text-[#9CA3AF] leading-relaxed whitespace-pre-wrap">
                  {ann.content}
                </p>

                <div className="pt-2 text-[10px] font-mono text-white/50">
                  Broadcast by <strong className="text-white">{ann.authorName}</strong> ({ann.authorRole})
                </div>
              </div>

              {canManageContent && (
                <button
                  onClick={() => handleDelete(ann.id)}
                  className="p-1.5 rounded-lg bg-white/[0.04] text-red-400 hover:bg-red-500/10 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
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
            onSubmit={handleCreate}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl border border-white/15 bg-[#111115] p-6 space-y-4 shadow-2xl relative"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-base font-bold text-white">Broadcast Announcement</h3>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="text-[#9CA3AF] hover:text-white text-xs font-mono"
              >
                ✕
              </button>
            </div>

            <div>
              <label className="text-xs text-white/80 block mb-1">Headline *</label>
              <input
                type="text"
                required
                placeholder="e.g. 🚀 HackMIT Delegation Selected"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none focus:border-[#FFFFFF]/50"
              />
            </div>

            <div>
              <label className="text-xs text-white/80 block mb-1">Priority</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as any)}
                className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none"
              >
                <option value="normal" className="bg-[#0B0B0E]">Normal Priority</option>
                <option value="high" className="bg-[#0B0B0E]">High Priority</option>
                <option value="urgent" className="bg-[#0B0B0E]">Urgent Notice</option>
              </select>
            </div>

            <div>
              <label className="text-xs text-white/80 block mb-1">Content Body *</label>
              <textarea
                required
                rows={5}
                placeholder="Write the full announcement..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="w-full p-3 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none focus:border-[#FFFFFF]/50 leading-relaxed"
              />
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="pin-check"
                checked={pinned}
                onChange={(e) => setPinned(e.target.checked)}
                className="accent-[#FFFFFF]"
              />
              <label htmlFor="pin-check" className="text-xs text-white/80">
                Pin to top of member dashboards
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
                Publish Now
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
