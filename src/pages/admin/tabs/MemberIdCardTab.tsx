import React from 'react';
import { useAuth } from '../../../context/AuthContext';
import { MemberIdCard } from '../../../components/member/MemberIdCard';
import { ShieldCheck } from 'lucide-react';

export const MemberIdCardTab: React.FC = () => {
  const { currentUser } = useAuth();

  if (!currentUser) return null;

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      <div>
        <h2 className="text-2xl font-extrabold text-white">Digital ID Card</h2>
        <p className="text-xs text-[#9CA3AF] mt-0.5">
          Your verified HackLab builder credential and QR verification badge.
        </p>
      </div>

      <div className="max-w-md space-y-4">
        <div className="p-4 rounded-3xl border border-white/10 bg-[#0B0B0E]">
          <MemberIdCard member={currentUser} />
        </div>

        <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/[0.06] text-xs space-y-2 text-[#9CA3AF]">
          <div className="flex items-center gap-2 text-[#FFFFFF] font-mono font-bold">
            <ShieldCheck className="w-4 h-4" />
            <span>CRYPTOGRAPHIC VERIFICATION ACTIVE</span>
          </div>
          <p className="leading-relaxed">
            Credential ID <strong>{currentUser.memberId}</strong>
            {currentUser.username ? (
              <>
                {' '}
                (Username: <strong className="text-white">{currentUser.username}</strong>)
              </>
            ) : null}{' '}
            is registered on the HackLab ledger. Flip the card above to inspect or scan your QR verification code.
          </p>
        </div>
      </div>
    </div>
  );
};
