import React from 'react';
import { useAuth } from '../../../context/AuthContext';
import { MemberIdCard } from '../../../components/member/MemberIdCard';

export const MemberIdCardTab: React.FC = () => {
  const { currentUser } = useAuth();

  if (!currentUser) return null;

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="text-center">
        <h2 className="text-2xl font-extrabold text-white">Digital ID Card</h2>
        <p className="text-xs text-[#9CA3AF] mt-0.5">
          Your verified HackLab builder credential and QR verification badge.
        </p>
      </div>

      <div className="flex justify-center pt-2 pb-6">
        <MemberIdCard member={currentUser} />
      </div>
    </div>
  );
};
