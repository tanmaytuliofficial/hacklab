import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Compass, Sparkles, X } from 'lucide-react';

interface TourStep {
  tabId: string;
  title: string;
  description: string;
  badge: string;
}

const BASE_TOUR_STEPS: TourStep[] = [
  {
    tabId: 'overview',
    badge: '1 / 5 • Command Center',
    title: 'Welcome to HackLab OS',
    description:
      'Your central hub for builder stats, quick shortcuts, and everything happening across HackLab Community.',
  },
  {
    tabId: 'courses',
    badge: '2 / 5 • Learn & Earn',
    title: 'Courses & Lectures',
    description:
      'Watch curated YouTube lectures inside any course and earn +10 Karma Points for every lecture you complete.',
  },
  {
    tabId: 'id-card',
    badge: '3 / 5 • Digital Identity',
    title: 'Your Lanyard ID Card',
    description:
      'Tap your card to flip between your HackLab badge, social links, and scannable QR verification pass.',
  },
  {
    tabId: 'apps',
    badge: '4 / 5 • Ecosystem',
    title: 'HackLab Apps (SETTLR)',
    description:
      'Launch connected HackLab apps like SETTLR seamlessly with your unified HackLab identity.',
  },
  {
    tabId: 'projects',
    badge: '5 / 5 • Build Together',
    title: 'Projects & Announcements',
    description:
      'Explore active division builds, check community announcements, and stay aligned with your squad.',
  },
];

interface HackLabBuddyProps {
  onNavigateTab: (tabId: string) => void;
  isAdmin?: boolean;
}

export const HackLabBuddy: React.FC<HackLabBuddyProps> = ({ onNavigateTab, isAdmin = false }) => {
  const steps: TourStep[] = isAdmin
    ? [
        ...BASE_TOUR_STEPS.slice(0, 4),
        {
          tabId: 'members',
          badge: '5 / 6 • Admin',
          title: 'Members & Mail Service',
          description:
            'Enroll members, customize IDs/photos/socials, and send branded HackLab emails with templates.',
        },
        {
          ...BASE_TOUR_STEPS[4],
          badge: '6 / 6 • Build Together',
        },
      ]
    : BASE_TOUR_STEPS;

  const [pos, setPos] = useState<{ x: number; y: number }>(() => {
    if (typeof window === 'undefined') return { x: 24, y: 24 };
    return {
      x: Math.max(16, window.innerWidth - 96),
      y: Math.max(80, window.innerHeight - 120),
    };
  });

  const [dragging, setDragging] = useState(false);
  const [tilt, setTilt] = useState(0);
  const [tourOpen, setTourOpen] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [reaction, setReaction] = useState<string | null>(null);
  const [wink, setWink] = useState(false);
  const [dismissedBubble, setDismissedBubble] = useState(false);

  const dragMeta = useRef<{
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    moved: boolean;
  }>({ startX: 0, startY: 0, origX: 0, origY: 0, moved: false });

  useEffect(() => {
    const onResize = () => {
      setPos((prev) => ({
        x: Math.min(Math.max(12, prev.x), window.innerWidth - 84),
        y: Math.min(Math.max(72, prev.y), window.innerHeight - 96),
      }));
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setWink(true);
      setTimeout(() => setWink(false), 220);
    }, 4200);
    return () => clearInterval(interval);
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    dragMeta.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: pos.x,
      origY: pos.y,
      moved: false,
    };
    setDragging(true);
    setDismissedBubble(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    const dx = e.clientX - dragMeta.current.startX;
    const dy = e.clientY - dragMeta.current.startY;
    if (Math.hypot(dx, dy) > 5) {
      dragMeta.current.moved = true;
      setReaction('Wheee!');
    }
    const nextX = Math.min(Math.max(12, dragMeta.current.origX + dx), window.innerWidth - 84);
    const nextY = Math.min(Math.max(72, dragMeta.current.origY + dy), window.innerHeight - 96);
    setTilt(Math.max(-18, Math.min(18, (e.movementX || 0) * 1.4)));
    setPos({ x: nextX, y: nextY });
  };

  const handlePointerUp = () => {
    if (!dragging) return;
    setDragging(false);
    setTilt(0);
    if (dragMeta.current.moved) {
      setReaction('Boing!');
      setTimeout(() => setReaction(null), 900);
    } else {
      setReaction(null);
      setTourOpen((prev) => !prev);
    }
  };

  const currentStep = steps[stepIndex] || steps[0];
  const openLeft = typeof window !== 'undefined' ? pos.x > window.innerWidth / 2 : true;
  const openAbove = typeof window !== 'undefined' ? pos.y > window.innerHeight / 2 : true;

  return (
    <div
      style={{ left: pos.x, top: pos.y }}
      className="fixed z-50 select-none"
    >
      {/* Speech / Guided Tour Popover */}
      {tourOpen && (
        <div
          className={`keep-dark absolute w-72 sm:w-80 rounded-2xl border border-white/15 bg-[#0B0D14]/95 backdrop-blur-xl p-4 shadow-[0_24px_50px_-12px_rgba(0,0,0,0.9),0_0_24px_-6px_rgba(0,102,255,0.4)] text-white space-y-3 ${
            openLeft ? 'right-0' : 'left-0'
          } ${openAbove ? 'bottom-24' : 'top-24'}`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-[#38BDF8]">
              <Sparkles className="w-3 h-3" />
              <span>{currentStep.badge}</span>
            </span>
            <button
              type="button"
              onClick={() => setTourOpen(false)}
              className="p-1 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 cursor-pointer"
              aria-label="Close HackLab Buddy tour"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <div>
            <h3 className="text-sm font-bold text-white">{currentStep.title}</h3>
            <p className="text-xs text-zinc-300 mt-1 leading-relaxed">
              {currentStep.description}
            </p>
          </div>

          <div className="pt-2 border-t border-white/10 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={stepIndex === 0}
                onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
                className="p-1.5 rounded-lg bg-white/[0.06] hover:bg-white/15 disabled:opacity-35 text-white cursor-pointer"
                aria-label="Previous step"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setStepIndex((i) => (i + 1) % steps.length)}
                className="p-1.5 rounded-lg bg-white/[0.06] hover:bg-white/15 text-white cursor-pointer"
                aria-label="Next step"
              >
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                onNavigateTab(currentStep.tabId);
              }}
              className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#0055FF] to-[#0099FF] text-white text-[11px] font-bold inline-flex items-center gap-1 hover:brightness-110 cursor-pointer"
            >
              <Compass className="w-3 h-3" />
              <span>Take Me There</span>
            </button>
          </div>
        </div>
      )}

      {/* Subtle First-Load Hint Pill */}
      {!tourOpen && !dismissedBubble && !dragging && (
        <div
          onClick={() => {
            setDismissedBubble(true);
            setTourOpen(true);
          }}
          className={`keep-dark absolute bottom-20 ${
            openLeft ? 'right-0' : 'left-0'
          } whitespace-nowrap px-3 py-1.5 rounded-full bg-[#0B0D14]/95 border border-[#0066FF]/40 text-[11px] font-medium text-white shadow-lg cursor-pointer hover:border-[#38BDF8] transition-all flex items-center gap-1.5`}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-[#38BDF8] animate-pulse" />
          <span>Need a quick tour? Tap or drag me!</span>
        </div>
      )}

      {/* Playful Reaction Pill while dragging */}
      {reaction && (
        <div
          className={`keep-dark absolute -top-7 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full bg-[#0055FF] text-white text-[10px] font-mono font-bold shadow-md whitespace-nowrap`}
        >
          {reaction}
        </div>
      )}

      {/* Draggable Cute Cloud-Terminal Mascot */}
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        style={{
          transform: `rotate(${tilt}deg) scale(${dragging ? 1.08 : 1})`,
          transition: dragging ? 'none' : 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
        className={`w-[72px] h-[72px] touch-none ${
          dragging ? 'cursor-grabbing' : 'cursor-grab hover:scale-105'
        } drop-shadow-[0_12px_20px_rgba(0,102,255,0.4)]`}
        title="HackLab Buddy — Drag me around or click for a guided tour!"
      >
        <svg viewBox="0 0 120 120" className="w-full h-full overflow-visible">
          <defs>
            <linearGradient id="buddy-blue" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#60A5FA" />
              <stop offset="55%" stopColor="#3B82F6" />
              <stop offset="100%" stopColor="#1D4ED8" />
            </linearGradient>
            <linearGradient id="buddy-visor" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#16213E" />
              <stop offset="100%" stopColor="#0A0F1E" />
            </linearGradient>
          </defs>

          {/* Soft ground shadow */}
          <ellipse cx="60" cy="112" rx="22" ry="4.5" fill="rgba(0,0,0,0.38)" />

          {/* Legs */}
          <rect
            x="43"
            y="92"
            width="12"
            height="16"
            rx="6"
            fill="url(#buddy-blue)"
            transform={dragging ? 'rotate(-14 49 92)' : undefined}
          />
          <rect
            x="65"
            y="92"
            width="12"
            height="16"
            rx="6"
            fill="url(#buddy-blue)"
            transform={dragging ? 'rotate(14 71 92)' : undefined}
          />

          {/* Arms */}
          <rect
            x="18"
            y="69"
            width="20"
            height="11"
            rx="5.5"
            fill="url(#buddy-blue)"
            transform={dragging ? 'rotate(24 28 74)' : 'rotate(-14 28 74)'}
          />
          <rect
            x="82"
            y="69"
            width="20"
            height="11"
            rx="5.5"
            fill="url(#buddy-blue)"
            transform={dragging ? 'rotate(-24 92 74)' : 'rotate(14 92 74)'}
          />

          {/* Torso */}
          <rect x="36" y="64" width="48" height="34" rx="16" fill="url(#buddy-blue)" />
          {/* Chest >_ prompt */}
          <path
            d="M50 77 L56 81 L50 85"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <line
            x1="60"
            y1="85"
            x2="68"
            y2="85"
            stroke="#FFFFFF"
            strokeWidth="2.4"
            strokeLinecap="round"
          />

          {/* Fluffy Cloud Head */}
          <circle cx="44" cy="30" r="20" fill="url(#buddy-blue)" />
          <circle cx="67" cy="24" r="21" fill="url(#buddy-blue)" />
          <circle cx="84" cy="40" r="18" fill="url(#buddy-blue)" />
          <circle cx="34" cy="46" r="17" fill="url(#buddy-blue)" />
          <rect x="28" y="26" width="64" height="44" rx="20" fill="url(#buddy-blue)" />

          {/* Dark Terminal Visor */}
          <rect
            x="38"
            y="34"
            width="52"
            height="30"
            rx="9"
            fill="url(#buddy-visor)"
            stroke="#1E3A8A"
            strokeWidth="1.5"
          />

          {/* Glowing Cyan >_ Eyes */}
          <path
            d="M48 44 L56 49 L48 54"
            fill="none"
            stroke="#67E8F9"
            strokeWidth="3.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {wink ? (
            <path
              d="M66 53 Q72 48 78 53"
              fill="none"
              stroke="#67E8F9"
              strokeWidth="3.4"
              strokeLinecap="round"
            />
          ) : (
            <line
              x1="66"
              y1="54"
              x2="78"
              y2="54"
              stroke="#67E8F9"
              strokeWidth="3.4"
              strokeLinecap="round"
            />
          )}
        </svg>
      </div>
    </div>
  );
};
