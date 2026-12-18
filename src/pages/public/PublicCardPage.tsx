import React, { useEffect, useState } from 'react';
import { UserProfile } from '../../types';
import { DataService } from '../../services/dataService';
import { MemberIdCard } from '../../components/member/MemberIdCard';
import { HackLabMark } from '../../components/common/Logo';
import { ArrowLeft, Check, Copy } from 'lucide-react';

interface PublicCardPageProps {
  memberId: string;
  onBackToHome: () => void;
}

export const PublicCardPage: React.FC<PublicCardPageProps> = ({ memberId, onBackToHome }) => {
  const [member, setMember] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);

    DataService.getUserByMemberId(memberId)
      .then((found) => {
        if (active) {
          setMember(found);
          setLoading(false);
        }
      })
      .catch(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [memberId]);

  const handleCopyLink = () => {
    const publicOrigin = import.meta.env.VITE_PUBLIC_PORTAL_URL || 'https://hacklab.scalyth.tech';
    const url = `${publicOrigin.replace(/\/+$/, '')}/card/${encodeURIComponent(memberId)}`;
    navigator.clipboard.writeText(url).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div className="min-h-screen bg-[#050507] text-white flex flex-col selection:bg-[#0066FF]/35 selection:text-white">
      {/* Minimal Header */}
      <header className="px-6 py-4 flex items-center justify-between border-b border-white/[0.06]">
        <button
          type="button"
          onClick={onBackToHome}
          className="inline-flex items-center gap-2.5 text-sm font-medium text-zinc-300 hover:text-white transition-colors cursor-pointer"
        >
          <HackLabMark className="w-5 h-5" />
          <span className="font-mono text-xs font-bold tracking-[0.22em] text-zinc-200">
            HACKLAB
          </span>
        </button>

        <button
          type="button"
          onClick={onBackToHome}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.05] hover:bg-white/10 border border-white/10 text-xs font-medium text-zinc-300 hover:text-white transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Home</span>
        </button>
      </header>

      {/* Centered Hanging Lanyard Card */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 py-8">
        {loading ? (
          <div className="text-xs font-mono text-zinc-400">Loading HackLab ID Card...</div>
        ) : member ? (
          <div className="w-full max-w-sm flex flex-col items-center space-y-5">
            <MemberIdCard member={member} />

            <button
              type="button"
              onClick={handleCopyLink}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-xs font-mono text-zinc-300 hover:text-white transition-colors cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-400">Card Link Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Card Link</span>
                </>
              )}
            </button>
          </div>
        ) : (
          <div className="max-w-sm w-full rounded-2xl bg-[#0B0D14] border border-white/15 p-8 text-center space-y-4">
            <p className="font-mono text-xs text-[#38BDF8] uppercase tracking-wider">
              {memberId}
            </p>
            <h1 className="text-lg font-bold text-white">Member ID Not Found</h1>
            <p className="text-xs text-zinc-400">
              No active HackLab credential matches this ID.
            </p>
            <button
              type="button"
              onClick={onBackToHome}
              className="px-4 py-2 rounded-lg bg-[#0055FF] hover:bg-[#0066FF] text-xs font-semibold text-white transition-colors cursor-pointer"
            >
              Go to HackLab
            </button>
          </div>
        )}
      </main>
    </div>
  );
};
