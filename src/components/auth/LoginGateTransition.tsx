import React, { useEffect, useState } from 'react';
import { BuddyMascotSvg } from '../common/HackLabBuddy';
import { HackLabMark } from '../common/Logo';

interface LoginGateTransitionProps {
  onComplete: () => void;
}

export const LoginGateTransition: React.FC<LoginGateTransitionProps> = ({ onComplete }) => {
  const [phase, setPhase] = useState<'flying' | 'unlocked' | 'opening'>('flying');

  useEffect(() => {
    const t1 = window.setTimeout(() => setPhase('unlocked'), 480);
    const t2 = window.setTimeout(() => setPhase('opening'), 920);
    const t3 = window.setTimeout(() => onComplete(), 1720);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [onComplete]);

  const isOpening = phase === 'opening';
  const isUnlocked = phase === 'unlocked' || isOpening;

  return (
    <div
      className="fixed inset-0 z-[100] pointer-events-none overflow-hidden flex"
      aria-hidden="true"
    >
      {/* Left Gate */}
      <div
        className={`relative w-1/2 h-full bg-[#050507] border-r border-[#0066FF]/40 shadow-[12px_0_40px_rgba(0,102,255,0.28)] transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isOpening ? '-translate-x-full' : 'translate-x-0'
        }`}
      >
        <div className="absolute inset-y-0 right-0 w-px bg-gradient-to-b from-transparent via-[#38BDF8] to-transparent opacity-80" />
        <div className="absolute right-6 top-1/2 -translate-y-1/2 hidden sm:flex items-center gap-2 opacity-30">
          <span className="font-mono text-xs tracking-[0.35em] text-zinc-400">HACK</span>
        </div>
      </div>

      {/* Right Gate */}
      <div
        className={`relative w-1/2 h-full bg-[#050507] border-l border-[#0066FF]/40 shadow-[-12px_0_40px_rgba(0,102,255,0.28)] transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isOpening ? 'translate-x-full' : 'translate-x-0'
        }`}
      >
        <div className="absolute inset-y-0 left-0 w-px bg-gradient-to-b from-transparent via-[#38BDF8] to-transparent opacity-80" />
        <div className="absolute left-6 top-1/2 -translate-y-1/2 hidden sm:flex items-center gap-2 opacity-30">
          <span className="font-mono text-xs tracking-[0.35em] text-zinc-400">LAB</span>
        </div>
      </div>

      {/* Center Lock Crest + Flying HackLab Buddy */}
      <div
        className={`absolute inset-0 flex flex-col items-center justify-center transition-all duration-500 ${
          isOpening ? 'opacity-0 scale-110' : 'opacity-100 scale-100'
        }`}
      >
        {/* Center Portal Crest */}
        <div
          className={`mb-5 w-16 h-16 rounded-2xl border flex items-center justify-center transition-all duration-300 ${
            isUnlocked
              ? 'bg-[#0066FF]/20 border-[#38BDF8] shadow-[0_0_40px_rgba(56,189,248,0.65)] scale-110'
              : 'bg-[#0B0D14] border-white/15 shadow-[0_0_24px_rgba(0,102,255,0.3)]'
          }`}
        >
          <HackLabMark className="w-9 h-9" />
        </div>

        {/* Status Pill */}
        <div className="mb-3 px-4 py-1.5 rounded-full bg-[#0B0D14]/95 border border-[#0066FF]/40 text-xs font-mono text-white shadow-lg">
          {isUnlocked ? (
            <span className="text-[#38BDF8] font-bold">Access Granted • Opening Gates...</span>
          ) : (
            <span>Unlocking HackLab Portal...</span>
          )}
        </div>

        {/* Flying Buddy Mascot */}
        <div
          className={`w-28 h-28 drop-shadow-[0_18px_32px_rgba(0,102,255,0.55)] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            phase === 'flying'
              ? 'translate-y-12 scale-90'
              : isUnlocked
                ? '-translate-y-1 scale-110'
                : 'translate-y-0'
          }`}
        >
          <BuddyMascotSvg dragging={isUnlocked} wink={isUnlocked} />
        </div>
      </div>
    </div>
  );
};
