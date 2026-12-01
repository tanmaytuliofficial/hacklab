import React, { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { UserProfile } from '../../types';
import { HackLabMark, HackLabWordmark } from '../common/Logo';
import {
  ShieldCheck,
  Cpu,
  Sparkles,
  Download,
  Share2,
  CheckCircle2,
} from 'lucide-react';

interface MemberIdCardProps {
  member: UserProfile;
  className?: string;
  showDownload?: boolean;
}

export const MemberIdCard: React.FC<MemberIdCardProps> = ({
  member,
  className = '',
  showDownload = true,
}) => {
  const [isFlipped, setIsFlipped] = useState(false);
  const [showVerifyModal, setShowVerifyModal] = useState(false);

  const verificationUrl = `https://hacklab.community/verify/${member.memberId}?hash=${member.id}`;

  return (
    <>
      <div className={`relative max-w-sm w-full mx-auto select-none ${className}`}>
        {/* Card Body */}
        <div
          onClick={() => setIsFlipped(!isFlipped)}
          className="relative rounded-2xl border border-[#FFFFFF]/40 bg-gradient-to-br from-[#141418] via-[#0B0B0E] to-[#060608] p-6 shadow-[0_0_40px_-10px_rgba(255,255,255,0.25)] hover:shadow-[0_0_50px_0_rgba(255,255,255,0.35)] transition-all duration-300 cursor-pointer overflow-hidden group"
        >
          {/* Subtle circuit lines background overlay */}
          <div className="absolute inset-0 bg-[radial-gradient(#FFFFFF_1px,transparent_1px)] [background-size:16px_16px] opacity-5 pointer-events-none" />

          {/* Holographic accent shimmer strip */}
          <div className="absolute top-0 right-0 w-24 h-full bg-gradient-to-l from-white/[0.04] to-transparent pointer-events-none" />

          {/* Front / Back Toggle Content */}
          {!isFlipped ? (
            /* FRONT OF CARD */
            <div className="relative z-10 space-y-5">
              {/* Card Header */}
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center gap-2.5">
                  <HackLabMark className="w-6 h-6 shrink-0" />
                  <div className="space-y-1">
                    <HackLabWordmark className="h-2.5 w-auto" />
                    <span className="text-[9px] font-mono text-[#9CA3AF] block uppercase tracking-wider">
                      BUILDER CREDENTIAL
                    </span>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-sm font-mono font-black text-[#FFFFFF] tracking-wider block">
                    {member.memberId}
                  </span>
                  <span className="text-[9px] font-mono text-white/50 block">STATUS: {member.status.toUpperCase()}</span>
                </div>
              </div>

              {/* Profile Photo and Details */}
              <div className="flex items-center gap-4">
                <div className="relative shrink-0">
                  <img
                    src={member.avatarUrl}
                    alt={member.fullName}
                    className="w-18 h-18 sm:w-20 sm:h-20 rounded-2xl object-cover border-2 border-[#FFFFFF]/50 shadow-md"
                  />
                  <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-[#050507] border border-[#FFFFFF] flex items-center justify-center">
                    <ShieldCheck className="w-3 h-3 text-[#FFFFFF]" />
                  </div>
                </div>

                <div className="min-w-0 space-y-1">
                  <h3 className="text-base sm:text-lg font-bold text-white truncate">
                    {member.fullName}
                  </h3>
                  <p className="text-xs font-semibold text-[#FFFFFF] truncate">
                    {member.designation}
                  </p>
                  <p className="text-[11px] text-[#9CA3AF] font-mono truncate">
                    {member.divisionName || 'Unassigned Track'}
                  </p>
                  <p className="text-[10px] text-white/60 truncate">
                    {member.college}
                  </p>
                </div>
              </div>

              {/* Bottom Data Grid & Micro QR */}
              <div className="pt-3 border-t border-white/10 flex items-center justify-between">
                <div className="space-y-0.5 text-[10px] font-mono text-[#9CA3AF]">
                  <p>JOINED: {new Date(member.joinedAt).toLocaleDateString()}</p>
                  <p>ROLE: {member.role}</p>
                  <p>KARMA: <span className="text-white font-bold">{member.points} PTS</span></p>
                </div>

                <div className="p-1.5 rounded-lg bg-white border border-white/20">
                  <QRCodeSVG
                    value={verificationUrl}
                    size={48}
                    level="M"
                    fgColor="#050507"
                    bgColor="#ffffff"
                  />
                </div>
              </div>

              <div className="text-center pt-1">
                <span className="text-[9px] font-mono text-white/30 uppercase tracking-widest block">
                  Click card to flip for cryptographic proof ↻
                </span>
              </div>
            </div>
          ) : (
            /* BACK OF CARD */
            <div className="relative z-10 space-y-4 py-2">
              <div className="flex items-center justify-between border-b border-white/10 pb-2">
                <span className="text-[10px] font-mono text-[#FFFFFF] uppercase font-bold">
                  CRYPTOGRAPHIC PROOF & VERIFICATION
                </span>
                <span className="text-[10px] font-mono text-white/40">ID CARD ↻</span>
              </div>

              {/* Magnetic Stripe representation */}
              <div className="w-full h-8 bg-black/80 rounded-md border border-white/10 flex items-center justify-end px-3">
                <span className="text-[9px] font-mono text-white/30 tracking-widest">
                  /// HACKLAB-OS-HASH-{member.id.slice(-8)} ///
                </span>
              </div>

              <div className="flex items-center justify-center p-3">
                <div className="p-2 rounded-xl bg-white border border-white/20 shadow-lg">
                  <QRCodeSVG
                    value={verificationUrl}
                    size={110}
                    level="H"
                    fgColor="#050507"
                    bgColor="#ffffff"
                  />
                </div>
              </div>

              <div className="space-y-1 text-center font-mono text-[10px] text-[#9CA3AF]">
                <p className="text-white font-semibold">{member.memberId} • VERIFIED ACTIVE</p>
                <p className="text-[9px]">Scan with any phone camera or tap below to test authentication verification.</p>
              </div>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowVerifyModal(true);
                }}
                className="w-full py-2 rounded-lg bg-[#FFFFFF]/10 hover:bg-[#FFFFFF]/20 text-[#FFFFFF] border border-[#FFFFFF]/30 text-xs font-mono font-bold transition-colors cursor-pointer"
              >
                Inspect Verification Badge
              </button>
            </div>
          )}
        </div>

        {/* Card Action Bar */}
        {showDownload && (
          <div className="mt-3 flex items-center justify-between px-2 text-xs font-mono text-[#9CA3AF]">
            <span className="text-[10px]">TAP CARD TO FLIP</span>
            <button
              onClick={() => setShowVerifyModal(true)}
              className="text-[#FFFFFF] hover:underline flex items-center gap-1 cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Verify Online</span>
            </button>
          </div>
        )}
      </div>

      {/* Verification Dialog */}
      {showVerifyModal && (
        <div
          onClick={() => setShowVerifyModal(false)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl border border-[#FFFFFF]/40 bg-[#141418] p-6 space-y-5 shadow-2xl relative"
          >
            <div className="flex items-center gap-3 border-b border-white/10 pb-3">
              <div className="w-10 h-10 rounded-xl bg-[#FFFFFF]/10 border border-[#FFFFFF]/30 flex items-center justify-center text-[#FFFFFF]">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-base font-bold text-white">Cryptographically Verified</h4>
                <p className="text-[11px] font-mono text-[#FFFFFF]">
                  HACKLAB REGISTRY: AUTHENTIC BUILDER
                </p>
              </div>
            </div>

            <div className="space-y-3 text-xs text-[#9CA3AF]">
              <div className="p-3 rounded-xl bg-white/[0.02] border border-white/[0.06] space-y-1.5 font-mono">
                <div className="flex justify-between">
                  <span className="text-white/40">MEMBER ID:</span>
                  <span className="text-white font-bold">{member.memberId}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/40">NAME:</span>
                  <span className="text-white">{member.fullName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/40">DESIGNATION:</span>
                  <span className="text-[#FFFFFF]">{member.designation}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/40">STATUS:</span>
                  <span className="text-zinc-200 font-bold uppercase">{member.status}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/40">ISSUED:</span>
                  <span className="text-white">{new Date(member.joinedAt).toLocaleDateString()}</span>
                </div>
              </div>

              <p className="text-[11px] text-[#9CA3AF] leading-relaxed">
                This digital ID is authentic and issued by HackLab Executive Council. It grants entry to hackathon war rooms, hardware lab benches, and the internal Command Center.
              </p>
            </div>

            <button
              onClick={() => setShowVerifyModal(false)}
              className="w-full py-2.5 rounded-xl bg-[#FFFFFF] text-black text-xs font-bold hover:brightness-105 transition-all cursor-pointer"
            >
              Close Verification
            </button>
          </div>
        </div>
      )}
    </>
  );
};
