import React, { useEffect, useMemo, useRef, useState } from 'react';
import { DataService } from '../../../services/dataService';
import { compareMemberId } from '../../../lib/utils';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';
import { HackLabMark } from '../../../components/common/Logo';
import {
  Bold,
  CheckSquare,
  Edit3,
  ExternalLink,
  Eye,
  Heading2,
  History,
  Info,
  Italic,
  Link2,
  List,
  Mail,
  Plus,
  Search,
  Send,
  Square,
  Users,
  X,
} from 'lucide-react';

interface MailLogEntry {
  id: string;
  subject: string;
  recipients: string[];
  sentBy: string;
  sentAt: string;
  provider: string;
}

interface CustomMailTemplate {
  id: string;
  label: string;
  subject: string;
  message: string;
  ctaLabel?: string;
  ctaUrl?: string;
}

const TEMPLATES: Array<{
  label: string;
  subject: string;
  message: string;
  ctaLabel?: string;
  ctaUrl?: string;
}> = [
  {
    label: 'Welcome',
    subject: 'Welcome to HackLab Community, {name}!',
    message:
      'Hey {name},\n\nWelcome to **HackLab Community**! Your official HackLab builder account is now active.\n\n## Your Login Credentials\n- **Member ID:** {memberId}\n- **Username:** {username}\n- **Email:** {email}\n- **Password:** [Enter Password Here]\n\nYou can log in anytime to view your Digital ID Card, courses, tasks, and HackLab apps.\n\nSee you inside,\nHackLab Team',
    ctaLabel: 'Login to HackLab',
    ctaUrl: typeof window !== 'undefined' ? `${window.location.origin}/team` : '/team',
  },
  {
    label: 'Announcement',
    subject: 'HackLab Update: Important Community Announcement',
    message:
      'Hey {name},\n\nWe have an important update for everyone at HackLab Community.\n\n[Write your announcement details here]\n\nBest,\nHackLab Team',
  },
  {
    label: 'Event Invite',
    subject: 'You are invited: Upcoming HackLab Session',
    message:
      'Hey {name},\n\nJoin us for our upcoming HackLab session!\n\nDate: \nTime: \nLocation / Link: \n\nSee you there,\nHackLab Team',
  },
  {
    label: 'Sprint Reminder',
    subject: 'Weekly Sprint Check-in — HackLab',
    message:
      'Hey {name},\n\nQuick reminder to update your sprint tasks and project progress inside the HackLab Command Center before tonight.\n\nKeep building,\nHackLab Team',
  },
];

export const MailServiceTab: React.FC = () => {
  const { currentUser } = useAuth();
  const { success, error } = useToast();

  const users = useMemo(() => DataService.getUsers(), []);
  const divisions = useMemo(() => DataService.getDivisions(), []);

  const [search, setSearch] = useState('');
  const [divisionFilter, setDivisionFilter] = useState('all');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [customEmails, setCustomEmails] = useState<string[]>([]);
  const [customEmailInput, setCustomEmailInput] = useState('');

  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [ctaLabel, setCtaLabel] = useState('');
  const [ctaUrl, setCtaUrl] = useState('');
  const [showPreview, setShowPreview] = useState(false);
  const messageRef = useRef<HTMLTextAreaElement>(null);
  const [sending, setSending] = useState(false);

  const applyFormat = (prefix: string, suffix = '', placeholder = 'text') => {
    const el = messageRef.current;
    if (!el) {
      setMessage((prev) => `${prev}${prefix}${placeholder}${suffix}`);
      return;
    }
    const start = el.selectionStart ?? message.length;
    const end = el.selectionEnd ?? message.length;
    const selected = message.slice(start, end) || placeholder;
    const next = message.slice(0, start) + prefix + selected + suffix + message.slice(end);
    setMessage(next);
    setShowPreview(false);
    requestAnimationFrame(() => {
      el.focus();
      const cursorStart = start + prefix.length;
      el.setSelectionRange(cursorStart, cursorStart + selected.length);
    });
  };
  const [resendConfigured, setResendConfigured] = useState<boolean | null>(null);
  const [logs, setLogs] = useState<MailLogEntry[]>([]);
  const [customTemplates, setCustomTemplates] = useState<CustomMailTemplate[]>([]);
  const [savingTemplateOpen, setSavingTemplateOpen] = useState(false);
  const [newTemplateName, setNewTemplateName] = useState('');

  useEffect(() => {
    fetch('/api/admin/send-mail', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ history: true }),
    })
      .then((res) => res.json())
      .then(
        (data: {
          ok?: boolean;
          configured?: boolean;
          logs?: MailLogEntry[];
          templates?: CustomMailTemplate[];
        }) => {
          if (typeof data.configured === 'boolean') setResendConfigured(data.configured);
          if (Array.isArray(data.logs)) setLogs(data.logs);
          if (Array.isArray(data.templates)) setCustomTemplates(data.templates);
        }
      )
      .catch(() => {});
  }, []);

  const handleSaveTemplate = async () => {
    const label = newTemplateName.trim();
    if (!label) {
      error('Template Name Needed', 'Enter a short name for this template.');
      return;
    }
    if (!subject.trim() || !message.trim()) {
      error('Missing Content', 'Fill in Subject and Message before saving as a template.');
      return;
    }
    try {
      const res = await fetch('/api/admin/send-mail', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          saveTemplate: {
            label,
            subject: subject.trim(),
            message: message.trim(),
            ctaLabel: ctaLabel.trim() || undefined,
            ctaUrl: ctaUrl.trim() || undefined,
          },
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        templates?: CustomMailTemplate[];
        error?: string;
      };
      if (!res.ok || !data.ok) {
        error('Save Failed', data.error || 'Could not save template.');
        return;
      }
      if (Array.isArray(data.templates)) setCustomTemplates(data.templates);
      setNewTemplateName('');
      setSavingTemplateOpen(false);
      success('Template Saved', `"${label}" is now ready to reuse.`);
    } catch {
      error('Save Failed', 'Unable to reach /api/admin/send-mail.');
    }
  };

  const handleDeleteTemplate = async (id: string) => {
    try {
      const res = await fetch('/api/admin/send-mail', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ deleteTemplateId: id }),
      });
      const data = (await res.json()) as { ok?: boolean; templates?: CustomMailTemplate[] };
      if (res.ok && data.ok && Array.isArray(data.templates)) {
        setCustomTemplates(data.templates);
      }
    } catch {
      // Non-fatal
    }
  };

  const filteredUsers = users.filter((u) => {
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      u.fullName.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      u.memberId.toLowerCase().includes(q) ||
      u.role.toLowerCase().includes(q);
    const matchesDiv = divisionFilter === 'all' || u.divisionId === divisionFilter;
    return matchesSearch && matchesDiv;
  }).sort((a, b) => compareMemberId(a.memberId, b.memberId));

  const toggleUser = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const selectAllFiltered = () => {
    const ids = filteredUsers.map((u) => u.id);
    setSelectedIds((prev) => Array.from(new Set([...prev, ...ids])));
  };

  const selectLeadsOnly = () => {
    const leadIds = users
      .filter((u) => ['PRESIDENT', 'VICE_PRESIDENT', 'CORE_COUNCIL', 'DIVISION_LEAD'].includes(u.role))
      .map((u) => u.id);
    setSelectedIds(leadIds);
  };

  const clearSelection = () => {
    setSelectedIds([]);
    setCustomEmails([]);
  };

  const handleAddCustomEmail = () => {
    const email = customEmailInput.trim().toLowerCase();
    if (!email || !email.includes('@')) {
      error('Invalid Email', 'Enter a valid email address.');
      return;
    }
    if (!customEmails.includes(email)) {
      setCustomEmails((prev) => [...prev, email]);
    }
    setCustomEmailInput('');
  };

  const selectedRecipients = useMemo(() => {
    const memberRecipients = users
      .filter((u) => selectedIds.includes(u.id) && u.email)
      .map((u) => ({
        email: u.email,
        name: u.fullName,
        username: u.username || u.email,
        memberId: u.memberId,
      }));
    const extraRecipients = customEmails.map((email) => ({
      email,
      name: 'Builder',
      username: email,
      memberId: '',
    }));
    const seen = new Set<string>();
    return [...memberRecipients, ...extraRecipients].filter((r) => {
      const key = r.email.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }, [users, selectedIds, customEmails]);

  const handleSendMail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedRecipients.length === 0) {
      error('No Recipients', 'Select at least one HackLab member or add an email.');
      return;
    }
    if (!subject.trim() || !message.trim()) {
      error('Missing Fields', 'Subject and message body are required.');
      return;
    }

    setSending(true);
    try {
      const res = await fetch('/api/admin/send-mail', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: selectedRecipients,
          subject: subject.trim(),
          message: message.trim(),
          senderName: currentUser?.fullName || 'HackLab President',
          ctaLabel: ctaLabel.trim() || undefined,
          ctaUrl: ctaUrl.trim() || undefined,
        }),
      });
      const payload = (await res.json()) as {
        ok?: boolean;
        unconfigured?: boolean;
        sentCount?: number;
        error?: string;
      };

      if (payload.unconfigured) {
        setResendConfigured(false);
        error(
          'Mail API Key Needed',
          'Add RESEND_API_KEY in Cloudflare Pages, or click "Open in Email App (BCC)" below.'
        );
        return;
      }

      if (!res.ok || !payload.ok) {
        error('Send Failed', payload.error || 'Unable to send email.');
        return;
      }

      success(
        'Email Sent',
        `Delivered to ${payload.sentCount || selectedRecipients.length} recipient(s).`
      );
      setLogs((prev) => [
        {
          id: `mail-${Date.now()}`,
          subject: subject.trim(),
          recipients: selectedRecipients.map((r) => r.email),
          sentBy: currentUser?.fullName || 'Admin',
          sentAt: new Date().toISOString(),
          provider: 'Resend',
        },
        ...prev,
      ]);
      setSubject('');
      setMessage('');
      setCtaLabel('');
      setCtaUrl('');
      setShowPreview(false);
    } catch {
      error('Send Failed', 'Unable to reach /api/admin/send-mail.');
    } finally {
      setSending(false);
    }
  };

  const handleOpenMailto = () => {
    if (selectedRecipients.length === 0) {
      error('No Recipients', 'Select at least one recipient first.');
      return;
    }
    const bcc = selectedRecipients.map((r) => encodeURIComponent(r.email)).join(',');
    const mailtoUrl = `mailto:?bcc=${bcc}&subject=${encodeURIComponent(subject.trim())}&body=${encodeURIComponent(message.trim())}`;
    window.open(mailtoUrl, '_blank');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2.5">
            <Mail className="w-6 h-6 text-[#38BDF8]" />
            <span>Mail Service</span>
          </h1>
          <p className="text-xs text-[#9CA3AF] mt-1">
            Select HackLab members and send announcements, event invites, or personalized updates.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/[0.03] border border-white/10 text-xs font-mono">
          <Users className="w-3.5 h-3.5 text-[#38BDF8]" />
          <span className="text-white font-bold">{selectedRecipients.length}</span>
          <span className="text-[#9CA3AF]">selected</span>
        </div>
      </div>

      {resendConfigured === false && (
        <div className="p-4 rounded-2xl bg-[#0066FF]/10 border border-[#0066FF]/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <Info className="w-4 h-4 text-[#38BDF8] shrink-0 mt-0.5" />
            <div className="text-xs text-zinc-200 space-y-1">
              <p className="font-semibold text-white">One-time Setup for Direct In-App Email Delivery</p>
              <p className="text-zinc-400">
                Add <code className="text-[#38BDF8]">RESEND_API_KEY</code> (from resend.com) in Cloudflare Pages → Settings → Variables &amp; Secrets. Until then, you can still use <strong>Open in Email App (BCC)</strong> below.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Main 2-column grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Recipient Selector */}
        <div className="lg:col-span-5 rounded-2xl border border-white/10 bg-[#0B0B0E] p-5 flex flex-col space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-white">1. Select Recipients</h2>
            <div className="flex items-center gap-2 text-[11px] font-mono">
              <button
                type="button"
                onClick={selectAllFiltered}
                className="text-[#38BDF8] hover:underline cursor-pointer"
              >
                All
              </button>
              <span className="text-zinc-600">•</span>
              <button
                type="button"
                onClick={selectLeadsOnly}
                className="text-zinc-300 hover:text-white cursor-pointer"
              >
                Leads
              </button>
              <span className="text-zinc-600">•</span>
              <button
                type="button"
                onClick={clearSelection}
                className="text-red-400 hover:underline cursor-pointer"
              >
                Clear
              </button>
            </div>
          </div>

          {/* Search & Division Filter */}
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <Search className="w-3.5 h-3.5 text-[#9CA3AF] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search name, ID, email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-8 pr-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none focus:border-[#0066FF]"
              />
            </div>
            <select
              value={divisionFilter}
              onChange={(e) => setDivisionFilter(e.target.value)}
              className="px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none"
            >
              <option value="all" className="bg-[#0B0B0E]">All Divisions</option>
              {divisions.map((d) => (
                <option key={d.id} value={d.id} className="bg-[#0B0B0E]">{d.name}</option>
              ))}
            </select>
          </div>

          {/* Member Checklist */}
          <div className="max-h-[340px] overflow-y-auto space-y-1.5 pr-1">
            {filteredUsers.map((u) => {
              const isSelected = selectedIds.includes(u.id);
              return (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => toggleUser(u.id)}
                  className={`w-full flex items-center gap-3 p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#0066FF]/15 border-[#0066FF]/40'
                      : 'bg-white/[0.02] border-white/[0.06] hover:bg-white/[0.05]'
                  }`}
                >
                  {isSelected ? (
                    <CheckSquare className="w-4 h-4 text-[#38BDF8] shrink-0" />
                  ) : (
                    <Square className="w-4 h-4 text-zinc-500 shrink-0" />
                  )}
                  <img
                    src={u.avatarUrl}
                    alt={u.fullName}
                    className="w-8 h-8 rounded-full object-cover border border-white/15 shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-white truncate">{u.fullName}</span>
                      <span className="text-[10px] font-mono text-[#38BDF8] shrink-0">{u.memberId}</span>
                    </div>
                    <p className="text-[11px] text-[#9CA3AF] truncate">{u.email}</p>
                  </div>
                </button>
              );
            })}
            {filteredUsers.length === 0 && (
              <p className="text-xs text-[#9CA3AF] text-center py-6">No members match your filter.</p>
            )}
          </div>

          {/* Add Custom External Email */}
          <div className="pt-2 border-t border-white/10 space-y-2">
            <label className="text-[11px] font-mono text-[#9CA3AF] block">
              Add External Email (Optional)
            </label>
            <div className="flex gap-2">
              <input
                type="email"
                value={customEmailInput}
                onChange={(e) => setCustomEmailInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddCustomEmail();
                  }
                }}
                placeholder="guest@example.com"
                className="flex-1 px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none focus:border-[#0066FF]"
              />
              <button
                type="button"
                onClick={handleAddCustomEmail}
                className="px-3 py-2 rounded-xl bg-white/[0.08] hover:bg-white/15 text-xs font-semibold text-white inline-flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add</span>
              </button>
            </div>
            {customEmails.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {customEmails.map((em) => (
                  <span
                    key={em}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#0066FF]/15 border border-[#0066FF]/30 text-[11px] font-mono text-white"
                  >
                    {em}
                    <button
                      type="button"
                      onClick={() => setCustomEmails((prev) => prev.filter((x) => x !== em))}
                      className="text-zinc-400 hover:text-white cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: Compose Email */}
        <form
          onSubmit={handleSendMail}
          className="lg:col-span-7 rounded-2xl border border-white/10 bg-[#0B0B0E] p-5 flex flex-col space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-white">2. Compose Email</h2>
            <div className="flex flex-wrap items-center gap-1.5">
              {TEMPLATES.map((tpl) => (
                <button
                  key={tpl.label}
                  type="button"
                  onClick={() => {
                    setSubject(tpl.subject);
                    setMessage(tpl.message);
                    if (tpl.ctaLabel !== undefined) setCtaLabel(tpl.ctaLabel);
                    if (tpl.ctaUrl !== undefined) setCtaUrl(tpl.ctaUrl);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-white/[0.05] hover:bg-white/10 border border-white/10 text-[11px] text-zinc-300 hover:text-white transition-colors cursor-pointer"
                >
                  {tpl.label}
                </button>
              ))}
              {customTemplates.map((tpl) => (
                <span
                  key={tpl.id}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#0066FF]/15 border border-[#0066FF]/35 text-[11px] text-white"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setSubject(tpl.subject);
                      setMessage(tpl.message);
                      setCtaLabel(tpl.ctaLabel || '');
                      setCtaUrl(tpl.ctaUrl || '');
                    }}
                    className="hover:underline cursor-pointer"
                  >
                    {tpl.label}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteTemplate(tpl.id)}
                    className="text-zinc-400 hover:text-red-400 cursor-pointer"
                    title="Delete template"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
              <button
                type="button"
                onClick={() => setSavingTemplateOpen((v) => !v)}
                className="px-2.5 py-1 rounded-lg bg-white/[0.04] hover:bg-white/10 border border-dashed border-white/20 text-[11px] text-[#38BDF8] inline-flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3 h-3" />
                <span>Save Template</span>
              </button>
            </div>
          </div>

          {savingTemplateOpen && (
            <div className="p-3 rounded-xl bg-white/[0.03] border border-[#0066FF]/30 flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={newTemplateName}
                onChange={(e) => setNewTemplateName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleSaveTemplate();
                  }
                }}
                placeholder="Template name (e.g. Hackathon Reminder)"
                className="flex-1 min-w-[180px] px-3 py-1.5 rounded-lg bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none focus:border-[#0066FF]"
              />
              <button
                type="button"
                onClick={handleSaveTemplate}
                className="px-3 py-1.5 rounded-lg bg-[#0055FF] text-white text-xs font-semibold cursor-pointer"
              >
                Save
              </button>
              <button
                type="button"
                onClick={() => {
                  setSavingTemplateOpen(false);
                  setNewTemplateName('');
                }}
                className="px-2.5 py-1.5 rounded-lg border border-white/10 text-xs text-zinc-400 hover:text-white cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}

          <div>
            <label className="text-xs text-white/80 block mb-1">Subject *</label>
            <input
              type="text"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g. HackLab Build Night — This Friday 6 PM"
              className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none focus:border-[#0066FF]"
            />
          </div>

          <div className="flex-1 flex flex-col space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs text-white/80">Message *</label>

              {/* Formatting Toolbar + Preview Toggle */}
              <div className="flex flex-wrap items-center gap-1">
                <button
                  type="button"
                  onClick={() => applyFormat('**', '**', 'bold text')}
                  className="p-1.5 rounded-lg bg-white/[0.04] hover:bg-white/10 border border-white/10 text-zinc-300 hover:text-white cursor-pointer"
                  title="Bold (**text**)"
                >
                  <Bold className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => applyFormat('*', '*', 'italic text')}
                  className="p-1.5 rounded-lg bg-white/[0.04] hover:bg-white/10 border border-white/10 text-zinc-300 hover:text-white cursor-pointer"
                  title="Italic (*text*)"
                >
                  <Italic className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => applyFormat('## ', '', 'Section Heading')}
                  className="p-1.5 rounded-lg bg-white/[0.04] hover:bg-white/10 border border-white/10 text-zinc-300 hover:text-white cursor-pointer"
                  title="Heading (## text)"
                >
                  <Heading2 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => applyFormat('- ', '', 'List item')}
                  className="p-1.5 rounded-lg bg-white/[0.04] hover:bg-white/10 border border-white/10 text-zinc-300 hover:text-white cursor-pointer"
                  title="Bullet Item (- item)"
                >
                  <List className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => applyFormat('[', '](https://)', 'link text')}
                  className="p-1.5 rounded-lg bg-white/[0.04] hover:bg-white/10 border border-white/10 text-zinc-300 hover:text-white cursor-pointer"
                  title="Inline Link ([text](url))"
                >
                  <Link2 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => applyFormat('{name}', '', '')}
                  className="px-2 py-1 rounded-lg bg-white/[0.04] hover:bg-white/10 border border-white/10 text-[10px] font-mono text-[#38BDF8] cursor-pointer"
                  title="Insert recipient name"
                >
                  {'{name}'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowPreview((p) => !p)}
                  className={`px-2.5 py-1 rounded-lg border text-[11px] font-medium inline-flex items-center gap-1 cursor-pointer ${
                    showPreview
                      ? 'bg-[#0066FF]/20 border-[#0066FF]/40 text-[#38BDF8]'
                      : 'bg-white/[0.04] border-white/10 text-zinc-300 hover:text-white'
                  }`}
                >
                  {showPreview ? <Edit3 className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                  <span>{showPreview ? 'Edit' : 'Preview'}</span>
                </button>
              </div>
            </div>

            {showPreview ? (
              <div className="keep-dark rounded-2xl border border-white/15 bg-[#0B0D14] overflow-hidden">
                <div className="bg-gradient-to-r from-[#0055FF] to-[#0099FF] px-5 py-4 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-[#0B0D14] border border-white/20 flex items-center justify-center shrink-0">
                    <HackLabMark className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-white/85">
                      HACKLAB COMMUNITY
                    </p>
                    <p className="text-sm font-bold text-white truncate">
                      {subject || 'Email Subject Preview'}
                    </p>
                  </div>
                </div>
                <div className="p-5 space-y-3 text-xs text-zinc-200 leading-relaxed">
                  {(message || 'Your formatted message will appear here...').split(/\n{2,}/).map((block, idx) => (
                    <div key={idx} className="whitespace-pre-wrap">
                      {block.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g).map((part, pIdx) => {
                        if (part.startsWith('**') && part.endsWith('**')) {
                          return <strong key={pIdx} className="text-white font-bold">{part.slice(2, -2)}</strong>;
                        }
                        if (part.startsWith('*') && part.endsWith('*')) {
                          return <em key={pIdx}>{part.slice(1, -1)}</em>;
                        }
                        return <span key={pIdx}>{part}</span>;
                      })}
                    </div>
                  ))}
                  {ctaLabel.trim() && ctaUrl.trim() && (
                    <div className="pt-2">
                      <span className="inline-block px-4 py-2 rounded-lg bg-gradient-to-r from-[#0055FF] to-[#0099FF] text-white text-xs font-bold">
                        {ctaLabel.trim()} →
                      </span>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <textarea
                ref={messageRef}
                required
                rows={9}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Hey {name},&#10;&#10;Write your message here... Select text and click B / I / Link above to format."
                className="w-full flex-1 px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none focus:border-[#0066FF] resize-y"
              />
            )}
          </div>

          {/* Optional CTA Link Button Builder */}
          <div className="p-3.5 rounded-xl bg-white/[0.02] border border-white/[0.08] space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-white flex items-center gap-1.5">
                <Link2 className="w-3.5 h-3.5 text-[#38BDF8]" />
                <span>Action Button (Optional)</span>
              </span>
              <span className="text-[10px] font-mono text-[#9CA3AF]">
                Adds a clickable blue button inside email
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                type="text"
                value={ctaLabel}
                onChange={(e) => setCtaLabel(e.target.value)}
                placeholder="Button text (e.g. Join Session)"
                className="px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none focus:border-[#0066FF]"
              />
              <input
                type="text"
                value={ctaUrl}
                onChange={(e) => setCtaUrl(e.target.value)}
                placeholder="https://hacklab-5tg.pages.dev/team"
                className="px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none focus:border-[#0066FF]"
              />
            </div>
          </div>

          <div className="pt-2 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleOpenMailto}
              className="px-4 py-2.5 rounded-xl border border-white/15 bg-white/[0.03] hover:bg-white/[0.08] text-xs font-semibold text-white inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <ExternalLink className="w-3.5 h-3.5 text-[#38BDF8]" />
              <span>Open in Email App (BCC)</span>
            </button>

            <button
              type="submit"
              disabled={sending}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#0055FF] to-[#0099FF] text-white text-xs font-bold inline-flex items-center gap-2 hover:brightness-110 disabled:opacity-50 transition-all cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>
                {sending
                  ? 'Sending...'
                  : `Send Mail (${selectedRecipients.length})`}
              </span>
            </button>
          </div>
        </form>
      </div>

      {/* Sent Mail History */}
      {logs.length > 0 && (
        <div className="rounded-2xl border border-white/10 bg-[#0B0B0E] p-5 space-y-3">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <History className="w-4 h-4 text-[#38BDF8]" />
            <span>Recent Sent Mails</span>
          </h3>
          <div className="space-y-2">
            {logs.slice(0, 8).map((log) => (
              <div
                key={log.id}
                className="p-3 rounded-xl bg-white/[0.02] border border-white/[0.06] flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-white truncate">{log.subject}</p>
                  <p className="text-[11px] text-[#9CA3AF] truncate">
                    To {log.recipients.length} recipient(s): {log.recipients.slice(0, 3).join(', ')}
                    {log.recipients.length > 3 ? ` +${log.recipients.length - 3} more` : ''}
                  </p>
                </div>
                <span className="text-[10px] font-mono text-[#9CA3AF] shrink-0">
                  {new Date(log.sentAt).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
