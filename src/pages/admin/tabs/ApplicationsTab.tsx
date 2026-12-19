import React, { useState } from 'react';
import { DataService } from '../../../services/dataService';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';
import { Application } from '../../../types';
import { Github, Linkedin } from '../../../components/common/Icons';
import {
  FileText,
  CheckCircle2,
  XCircle,
  ExternalLink,
  Clock,
  Sparkles,
  MessageSquare,
} from 'lucide-react';

export const ApplicationsTab: React.FC = () => {
  const { currentUser } = useAuth();
  const { success, error } = useToast();

  const [applications, setApplications] = useState<Application[]>(() => DataService.getApplications());
  const [selectedApp, setSelectedApp] = useState<Application | null>(null);
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('pending');
  const [reviewNote, setReviewNote] = useState('');

  const refreshList = () => {
    setApplications(DataService.getApplications());
  };

  const handleApprove = async (app: Application) => {
    const note = reviewNote || 'Approved for HackLab membership.';
    const ok = DataService.reviewApplication(
      app.id,
      'approved',
      note,
      currentUser?.id || 'ADMIN'
    );

    if (ok) {
      const createdMember = DataService.getUsers().find(
        (u) => u.email.toLowerCase() === app.email.toLowerCase()
      );
      if (createdMember) {
        try {
          const authRes = await fetch('/api/admin/create-member', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              email: createdMember.email,
              username: createdMember.username,
              fullName: createdMember.fullName,
              role: createdMember.role,
              designation: createdMember.designation,
              divisionId: createdMember.divisionId,
              memberId: createdMember.memberId,
              college: createdMember.college,
              course: createdMember.course,
              year: createdMember.year,
            }),
          });
          const authData = (await authRes.json().catch(() => ({}))) as {
            ok?: boolean;
            id?: string;
          };
          if (authRes.ok && authData.ok && authData.id && authData.id !== createdMember.id) {
            DataService.updateUser(createdMember.id, { id: authData.id });
          }
        } catch {
          // Non-fatal; update-member-password also auto-provisions if needed
        }
      }

      try {
        await fetch('/api/applications/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            decision: 'approved',
            id: app.id,
            fullName: app.fullName,
            email: app.email,
            reviewNote: note,
          }),
        });
      } catch {
        // Non-fatal if offline
      }
      success('Application Approved', `${app.fullName} approved & acceptance email sent.`);
      setSelectedApp(null);
      setReviewNote('');
      refreshList();
    }
  };

  const handleReject = async (app: Application) => {
    const note = reviewNote || 'Keep shipping and feel free to apply again in the next cohort.';
    const ok = DataService.reviewApplication(
      app.id,
      'rejected',
      note,
      currentUser?.id || 'ADMIN'
    );

    if (ok) {
      try {
        await fetch('/api/applications/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            decision: 'rejected',
            id: app.id,
            fullName: app.fullName,
            email: app.email,
            reviewNote: note,
          }),
        });
      } catch {
        // Non-fatal if offline
      }
      success('Application Rejected', `Marked ${app.fullName} as rejected & notified via email.`);
      setSelectedApp(null);
      setReviewNote('');
      refreshList();
    }
  };

  const filtered = applications.filter((a) => {
    if (filter === 'all') return true;
    return a.status === filter;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-white">Membership Applications</h2>
          <p className="text-xs text-[#9CA3AF] mt-0.5">
            Review incoming student builder applications, inspect GitHub portfolios, and approve admission.
          </p>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[#0B0B0E] border border-white/10 self-start">
          {(['pending', 'approved', 'rejected', 'all'] as const).map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer ${
                filter === status
                  ? 'bg-[#FFFFFF] text-black font-bold'
                  : 'text-[#9CA3AF] hover:text-white'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Grid: Applications List and Detail Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left List */}
        <div className="lg:col-span-5 space-y-3">
          {filtered.length > 0 ? (
            filtered.map((app) => (
              <div
                key={app.id}
                onClick={() => setSelectedApp(app)}
                className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                  selectedApp?.id === app.id
                    ? 'bg-[#141418] border-[#FFFFFF]/50 shadow-md shadow-[#FFFFFF]/10'
                    : 'bg-[#0B0B0E] border-white/10 hover:border-white/20'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white">{app.fullName}</span>
                  <span
                    className={`text-[9px] font-mono px-2 py-0.5 rounded font-bold uppercase ${
                      app.status === 'pending'
                        ? 'bg-yellow-500/15 text-yellow-400 border border-yellow-500/30'
                        : app.status === 'approved'
                        ? 'bg-white/15 text-zinc-200 border border-white/30'
                        : 'bg-red-500/15 text-red-400 border border-red-500/30'
                    }`}
                  >
                    {app.status}
                  </span>
                </div>

                <p className="text-xs text-[#9CA3AF] mt-1 truncate">{app.college}</p>
                <p className="text-[11px] text-white/50 font-mono mt-0.5">{app.course} ({app.year})</p>

                <div className="mt-3 flex items-center justify-between text-[11px] font-mono text-[#9CA3AF]">
                  <span>{new Date(app.createdAt).toLocaleDateString()}</span>
                  <span className="text-[#FFFFFF] flex items-center gap-1">
                    <span>Inspect</span>
                    <ExternalLink className="w-3 h-3" />
                  </span>
                </div>
              </div>
            ))
          ) : (
            <div className="p-8 text-center border border-white/10 rounded-2xl bg-[#0B0B0E] text-xs text-[#9CA3AF]">
              No applications in this category.
            </div>
          )}
        </div>

        {/* Right Detail Pane */}
        <div className="lg:col-span-7">
          {selectedApp ? (
            <div className="p-6 sm:p-8 rounded-3xl border border-white/10 bg-[#0B0B0E] space-y-6">
              <div className="flex items-start justify-between border-b border-white/10 pb-4">
                <div>
                  <span className="text-[10px] font-mono text-[#FFFFFF] uppercase font-bold">
                    APPLICATION #{selectedApp.id}
                  </span>
                  <h3 className="text-xl font-bold text-white mt-1">{selectedApp.fullName}</h3>
                  <p className="text-xs text-[#9CA3AF]">{selectedApp.email} • {selectedApp.phone}</p>
                </div>

                <div className="flex items-center gap-2">
                  <a
                    href={selectedApp.github}
                    target="_blank"
                    rel="noreferrer"
                    className="p-2 rounded-xl bg-white/[0.04] text-white hover:text-[#FFFFFF] border border-white/10 transition-colors"
                    title="View GitHub"
                  >
                    <Github className="w-4 h-4" />
                  </a>
                  {selectedApp.linkedin && (
                    <a
                      href={selectedApp.linkedin}
                      target="_blank"
                      rel="noreferrer"
                      className="p-2 rounded-xl bg-white/[0.04] text-white hover:text-[#FFFFFF] border border-white/10 transition-colors"
                      title="View LinkedIn"
                    >
                      <Linkedin className="w-4 h-4" />
                    </a>
                  )}
                </div>
              </div>

              {/* Education details */}
              <div className="grid grid-cols-2 gap-3 text-xs p-3.5 rounded-xl bg-white/[0.02] border border-white/[0.06]">
                <div>
                  <span className="text-white/40 block text-[10px] font-mono uppercase">College</span>
                  <span className="text-white font-medium">{selectedApp.college}</span>
                </div>
                <div>
                  <span className="text-white/40 block text-[10px] font-mono uppercase">Course & Year</span>
                  <span className="text-white font-medium">{selectedApp.course} ({selectedApp.year})</span>
                </div>
              </div>

              {/* Skills and Interests */}
              <div className="space-y-3">
                <div>
                  <span className="text-[10px] font-mono uppercase text-[#9CA3AF] block mb-1.5">
                    Skills Demonstrated
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedApp.skills.map((s) => (
                      <span
                        key={s}
                        className="text-[11px] font-mono px-2 py-0.5 rounded bg-white/[0.04] text-[#FFFFFF] border border-white/10"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="text-[10px] font-mono uppercase text-[#9CA3AF] block mb-1.5">
                    Interests & Division Tracks
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedApp.interests.map((i) => (
                      <span
                        key={i}
                        className="text-[11px] font-mono px-2 py-0.5 rounded bg-white/[0.04] text-white/80"
                      >
                        {i}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Why join statement */}
              <div className="space-y-2">
                <span className="text-[10px] font-mono uppercase text-[#9CA3AF] block">
                  Proof of Work / Motivation Statement:
                </span>
                <div className="p-4 rounded-xl bg-white/[0.02] border border-white/10 text-xs text-white/90 leading-relaxed max-h-44 overflow-y-auto">
                  {selectedApp.whyJoin}
                </div>
              </div>

              {/* Actions & Decision */}
              {selectedApp.status === 'pending' ? (
                <div className="pt-4 border-t border-white/10 space-y-3">
                  <input
                    type="text"
                    placeholder="Reviewer note (optional, e.g. Assigned to HackLab Beta)..."
                    value={reviewNote}
                    onChange={(e) => setReviewNote(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none focus:border-[#FFFFFF]/50"
                  />

                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => handleApprove(selectedApp)}
                      className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-[#FFFFFF] to-[#D4D4D8] text-black font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-[#FFFFFF]/20 hover:brightness-105 active:scale-95 transition-all cursor-pointer"
                    >
                      <CheckCircle2 className="w-4 h-4 stroke-[2.5]" />
                      <span>Approve & Issue Account</span>
                    </button>

                    <button
                      onClick={() => handleReject(selectedApp)}
                      className="px-5 py-2.5 rounded-xl border border-red-500/30 text-red-400 hover:bg-red-500/10 font-semibold text-xs flex items-center gap-2 transition-colors cursor-pointer"
                    >
                      <XCircle className="w-4 h-4" />
                      <span>Reject</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="p-3.5 rounded-xl bg-white/[0.02] border border-white/10 text-xs text-[#9CA3AF] space-y-1">
                  <p>
                    DECISION: <strong className="text-white uppercase">{selectedApp.status}</strong>
                  </p>
                  {selectedApp.notes && <p className="italic">"{selectedApp.notes}"</p>}
                  {selectedApp.reviewedAt && (
                    <p className="text-[10px] font-mono text-white/40">
                      Reviewed on {new Date(selectedApp.reviewedAt).toLocaleString()}
                    </p>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="p-12 text-center rounded-3xl border border-white/10 bg-[#0B0B0E] text-xs text-[#9CA3AF] space-y-2">
              <FileText className="w-8 h-8 text-[#9CA3AF] mx-auto opacity-50" />
              <p>Select an application from the list to review details and take action.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
