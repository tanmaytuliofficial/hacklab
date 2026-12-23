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
    tabId: 'courses',
    badge: '1 / 4 • LEVEL UP',
    title: 'Courses & Lectures',
    description:
      'Binge actual build lectures, skip the fluff, and stack +10 Hack Points per drop.',
  },
  {
    tabId: 'id-card',
    badge: '2 / 4 • FLEX PASS',
    title: 'Your Digital ID Card',
    description:
      'Tap to flip. All your socials, verified builder ID, and a QR code people actually want to scan.',
  },
  {
    tabId: 'apps',
    badge: '3 / 4 • ECOSYSTEM',
    title: 'HackLab Apps (SETTLR)',
    description:
      'One HackLab login, zero extra passwords. Launch SETTLR and upcoming drops straight from here.',
  },
  {
    tabId: 'projects',
    badge: '4 / 4 • SHIP MODE',
    title: 'Projects & Announcements',
    description:
      "See what the squad is shipping, catch announcements early, and don't be the last to know.",
  },
];

const DRAG_REACTIONS = [
  'Hands off the merch!',
  'Okay, we flying.',
  'Zero chill!',
  'Watch the hair!',
];

const IDLE_JOKES = [
  'Still pushing to main? Brave.',
  'Works on my machine ¯\\_(ツ)_/¯',
  'Drink water. Touch grass. Then ship.',
  '99 bugs in the code... take one down...',
  'CSS is just dark magic with semicolons.',
  'Deploying on Friday? Bold move.',
  'Ctrl+S is free, use it.',
  'Have you tried turning it off and on?',
];

interface HackLabBuddyProps {
  onNavigateTab?: (tabId: string) => void;
  isAdmin?: boolean;
  loginAssist?: {
    stepKey: string;
    tip: string;
    targetX?: number;
    targetY?: number;
  };
  scrollAssist?: {
    visible: boolean;
    message: string;
  };
}

export const HackLabBuddy: React.FC<HackLabBuddyProps> = ({
  onNavigateTab,
  isAdmin = false,
  loginAssist,
  scrollAssist,
}) => {
  const steps: TourStep[] = isAdmin
    ? [
        ...BASE_TOUR_STEPS.slice(0, 3),
        {
          tabId: 'members',
          badge: '4 / 5 • GOD MODE',
          title: 'Members & Mail Ops',
          description:
            'Run the roster, edit IDs & photos, and blast branded HackLab emails in two clicks.',
        },
        {
          ...BASE_TOUR_STEPS[3],
          badge: '5 / 5 • SHIP MODE',
        },
      ]
    : BASE_TOUR_STEPS;

  const hostRef = useRef<HTMLDivElement>(null);
  const buddyRef = useRef<HTMLDivElement>(null);
  const posRef = useRef<{ x: number; y: number }>({
    x: typeof window !== 'undefined' ? Math.max(16, window.innerWidth - 124) : 24,
    y: typeof window !== 'undefined' ? Math.max(80, window.innerHeight - 140) : 24,
  });

  const [pos, setPos] = useState<{ x: number; y: number }>(() => posRef.current);
  const [dragging, setDragging] = useState(false);
  const [pullingCord, setPullingCord] = useState(false);

  const triggerSnowPull = () => {
    setPullingCord(true);
    window.dispatchEvent(new CustomEvent('hacklab:snow-burst'));
    window.setTimeout(() => setPullingCord(false), 950);
  };

  // Santa Buddy autonomously hops over and presses the snow button (first time after 15s, then every 2 min)
  useEffect(() => {
    const firstId = window.setTimeout(() => {
      triggerSnowPull();
    }, 15_000);
    const id = window.setInterval(() => {
      triggerSnowPull();
    }, 120_000);
    return () => {
      window.clearTimeout(firstId);
      window.clearInterval(id);
    };
  }, []);
  const [tourOpen, setTourOpen] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [reaction, setReaction] = useState<string | null>(null);
  const [jokeBubble, setJokeBubble] = useState<string | null>(null);
  const [wink, setWink] = useState(false);
  const [mood, setMood] = useState<BuddyMood>('default');
  const [hovered, setHovered] = useState(false);
  const [dismissedBubble, setDismissedBubble] = useState(false);
  const [typedText, setTypedText] = useState('');

  const dragMeta = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    lastX: number;
    lastY: number;
    vx: number;
    vy: number;
    moved: boolean;
    rafId: number;
  }>({
    active: false,
    startX: 0,
    startY: 0,
    origX: 0,
    origY: 0,
    lastX: 0,
    lastY: 0,
    vx: 0,
    vy: 0,
    moved: false,
    rafId: 0,
  });

  const applyTransform = (x: number, y: number, tiltDeg = 0, scale = 1) => {
    posRef.current = { x, y };
    if (hostRef.current) {
      hostRef.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    }
    if (buddyRef.current) {
      buddyRef.current.style.transform = `rotate(${tiltDeg}deg) scale(${scale})`;
    }
  };

  useEffect(() => {
    applyTransform(posRef.current.x, posRef.current.y, 0, 1);
    const onResize = () => {
      const cx = Math.min(Math.max(12, posRef.current.x), window.innerWidth - 110);
      const cy = Math.min(Math.max(72, posRef.current.y), window.innerHeight - 120);
      applyTransform(cx, cy, 0, 1);
      setPos({ x: cx, y: cy });
    };
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      cancelAnimationFrame(dragMeta.current.rafId);
    };
  }, []);

  useEffect(() => {
    if (!loginAssist || dragMeta.current.active) return;
    if (typeof loginAssist.targetX === 'number' && typeof loginAssist.targetY === 'number') {
      const tx = Math.min(Math.max(12, loginAssist.targetX), window.innerWidth - 110);
      const ty = Math.min(Math.max(16, loginAssist.targetY), window.innerHeight - 110);
      if (hostRef.current) {
        hostRef.current.style.transition = 'transform 650ms cubic-bezier(0.22, 1, 0.36, 1)';
      }
      applyTransform(tx, ty, 0, 1);
      setPos({ x: tx, y: ty });
      const clearT = window.setTimeout(() => {
        if (hostRef.current) hostRef.current.style.transition = 'none';
      }, 680);
      return () => window.clearTimeout(clearT);
    }
  }, [loginAssist?.stepKey, loginAssist?.targetX, loginAssist?.targetY]);

  useEffect(() => {
    const moods: BuddyMood[] = ['default', 'happy', 'cool', 'love', 'default', 'happy'];
    let mIdx = 0;
    const moodInterval = setInterval(() => {
      if (dragMeta.current.active) return;
      mIdx = (mIdx + 1) % moods.length;
      setMood(moods[mIdx]);
    }, 4800);

    const winkInterval = setInterval(() => {
      setWink(true);
      setTimeout(() => setWink(false), 240);
    }, 3900);

    return () => {
      clearInterval(moodInterval);
      clearInterval(winkInterval);
    };
  }, []);

  // Typewriter effect for scrollAssist messages
  useEffect(() => {
    if (!scrollAssist || !scrollAssist.visible || !scrollAssist.message) {
      setTypedText('');
      return;
    }
    const target = scrollAssist.message;
    setTypedText('');
    let idx = 0;
    const timer = window.setInterval(() => {
      idx += 1;
      setTypedText(target.slice(0, idx));
      if (idx >= target.length) {
        window.clearInterval(timer);
      }
    }, 28);
    return () => window.clearInterval(timer);
  }, [scrollAssist?.visible, scrollAssist?.message]);

  // Periodic funny / savage developer quips when idle (dashboard only)
  useEffect(() => {
    if (loginAssist || scrollAssist) return;
    let jokeIdx = Math.floor(Math.random() * IDLE_JOKES.length);
    const interval = setInterval(() => {
      if (dragMeta.current.active || tourOpen) return;
      setDismissedBubble(true);
      setJokeBubble(IDLE_JOKES[jokeIdx % IDLE_JOKES.length]);
      jokeIdx += 1;
      setTimeout(() => setJokeBubble(null), 4500);
    }, 16000);
    return () => clearInterval(interval);
  }, [tourOpen, Boolean(loginAssist), Boolean(scrollAssist)]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    cancelAnimationFrame(dragMeta.current.rafId);
    if (hostRef.current) hostRef.current.style.transition = 'none';
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    dragMeta.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      origX: posRef.current.x,
      origY: posRef.current.y,
      lastX: e.clientX,
      lastY: e.clientY,
      vx: 0,
      vy: 0,
      moved: false,
      rafId: 0,
    };
    setDragging(true);
    setDismissedBubble(true);
    setJokeBubble(null);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const m = dragMeta.current;
    if (!m.active) return;
    const dx = e.clientX - m.startX;
    const dy = e.clientY - m.startY;
    if (!m.moved && Math.hypot(dx, dy) > 4) {
      m.moved = true;
      setReaction(DRAG_REACTIONS[Math.floor(Math.random() * DRAG_REACTIONS.length)]);
    }
    const stepX = e.clientX - m.lastX;
    const stepY = e.clientY - m.lastY;
    m.vx = m.vx * 0.4 + stepX * 0.6;
    m.vy = m.vy * 0.4 + stepY * 0.6;
    m.lastX = e.clientX;
    m.lastY = e.clientY;

    const nextX = Math.min(Math.max(12, m.origX + dx), window.innerWidth - 110);
    const nextY = Math.min(Math.max(72, m.origY + dy), window.innerHeight - 120);
    const tiltDeg = Math.max(-22, Math.min(22, stepX * 1.6));
    applyTransform(nextX, nextY, tiltDeg, 1.07);
  };

  const handlePointerUp = () => {
    const m = dragMeta.current;
    if (!m.active) return;
    m.active = false;
    setDragging(false);

    if (!m.moved) {
      applyTransform(posRef.current.x, posRef.current.y, 0, 1);
      setReaction(null);
      setPos({ ...posRef.current });
      if (onNavigateTab) {
        setTourOpen((prev) => !prev);
      } else {
        setWink(true);
        setTimeout(() => setWink(false), 320);
      }
      return;
    }

    // Smooth zero-friction glide inertia after release
    let vx = m.vx;
    let vy = m.vy;
    const stepInertia = () => {
      vx *= 0.92;
      vy *= 0.92;
      let nx = posRef.current.x + vx;
      let ny = posRef.current.y + vy;
      const maxX = window.innerWidth - 110;
      const maxY = window.innerHeight - 120;

      if (nx <= 12) {
        nx = 12;
        vx = -vx * 0.55;
      } else if (nx >= maxX) {
        nx = maxX;
        vx = -vx * 0.55;
      }
      if (ny <= 72) {
        ny = 72;
        vy = -vy * 0.55;
      } else if (ny >= maxY) {
        ny = maxY;
        vy = -vy * 0.55;
      }

      const tiltDeg = Math.max(-16, Math.min(16, vx * 1.2));
      applyTransform(nx, ny, tiltDeg, 1);

      if (Math.hypot(vx, vy) > 0.45) {
        m.rafId = requestAnimationFrame(stepInertia);
      } else {
        applyTransform(nx, ny, 0, 1);
        setPos({ x: nx, y: ny });
        setReaction('Smooth landing.');
        setTimeout(() => setReaction(null), 800);
      }
    };

    m.rafId = requestAnimationFrame(stepInertia);
  };

  const currentStep = steps[stepIndex] || steps[0];
  const openLeft = typeof window !== 'undefined' ? pos.x > window.innerWidth / 2 : true;
  const openAbove = typeof window !== 'undefined' ? pos.y > window.innerHeight / 2 : true;

  const isVisible = scrollAssist ? scrollAssist.visible : true;

  return (
    <div
      ref={hostRef}
      style={{ left: 0, top: 0, willChange: 'transform' }}
      className="fixed z-50 select-none"
    >
      <div
        className={`relative transition-all duration-300 ${
          isVisible ? 'opacity-100 scale-100 pointer-events-auto' : 'opacity-0 scale-75 pointer-events-none'
        }`}
      >
      {/* Speech / Guided Tour Popover */}
      {tourOpen && (
        <div
          className={`keep-dark absolute w-72 sm:w-80 rounded-2xl border border-white/15 bg-[#0B0D14]/95 backdrop-blur-xl p-4 shadow-[0_24px_50px_-12px_rgba(0,0,0,0.9),0_0_24px_-6px_rgba(0,102,255,0.4)] text-white space-y-3 ${
            openLeft ? 'right-0' : 'left-0'
          } ${openAbove ? 'bottom-28' : 'top-28'}`}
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
                onNavigateTab?.(currentStep.tabId);
              }}
              className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#0055FF] to-[#0099FF] text-white text-[11px] font-bold inline-flex items-center gap-1 hover:brightness-110 cursor-pointer"
            >
              <Compass className="w-3 h-3" />
              <span>Take Me There</span>
            </button>
          </div>
        </div>
      )}

      {/* Login Assist Speech Bubble */}
      {loginAssist && !tourOpen && !dragging && (
        <div
          className={`keep-dark absolute bottom-24 ${
            openLeft ? 'right-0' : 'left-0'
          } min-w-[230px] w-max max-w-[270px] px-4 py-2.5 rounded-2xl bg-[#0B0D14]/95 border border-[#0066FF]/45 text-xs font-medium text-white shadow-[0_14px_30px_rgba(0,0,0,0.75)] leading-relaxed animate-in fade-in duration-200`}
        >
          <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#38BDF8] mr-1.5 align-middle animate-pulse" />
          <span>{loginAssist.tip}</span>
        </div>
      )}

      {/* Scroll Assist Typewriter Bubble */}
      {scrollAssist && scrollAssist.visible && !tourOpen && !dragging && (
        <div
          className={`keep-dark absolute bottom-24 ${
            openLeft ? 'right-0' : 'left-0'
          } min-w-[220px] w-max max-w-[280px] px-4 py-2.5 rounded-2xl bg-[#0B0D14]/95 border border-[#0066FF]/45 text-xs font-medium text-white shadow-[0_14px_30px_rgba(0,0,0,0.75)] leading-relaxed animate-in fade-in duration-200`}
        >
          <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#38BDF8] mr-2 align-middle animate-pulse" />
          <span>{typedText}</span>
          {typedText.length < scrollAssist.message.length && (
            <span className="inline-block w-[2px] h-3.5 bg-[#38BDF8] ml-0.5 align-middle animate-pulse" />
          )}
        </div>
      )}

      {/* Subtle First-Load Hint Pill */}
      {!loginAssist && !scrollAssist && !tourOpen && !dismissedBubble && !dragging && !jokeBubble && (
        <div
          onClick={() => {
            setDismissedBubble(true);
            setTourOpen(true);
          }}
          className={`keep-dark absolute bottom-26 ${
            openLeft ? 'right-0' : 'left-0'
          } whitespace-nowrap px-3 py-1.5 rounded-full bg-[#0B0D14]/95 border border-[#0066FF]/40 text-[11px] font-medium text-white shadow-lg cursor-pointer hover:border-[#38BDF8] transition-all flex items-center gap-1.5`}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-[#38BDF8] animate-pulse" />
          <span>Lost? Tap me. Bored? Throw me.</span>
        </div>
      )}

      {/* Periodic Idle Joke Bubble */}
      {!loginAssist && !tourOpen && !dragging && jokeBubble && !reaction && (
        <div
          onClick={() => {
            setJokeBubble(null);
            setTourOpen(true);
          }}
          className={`keep-dark absolute bottom-26 ${
            openLeft ? 'right-0' : 'left-0'
          } whitespace-nowrap px-3.5 py-1.5 rounded-2xl bg-[#0B0D14]/95 border border-[#38BDF8]/40 text-[11px] font-medium text-white shadow-lg cursor-pointer animate-in fade-in duration-200`}
        >
          {jokeBubble}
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

      {/* Draggable Santa HackLab Buddy + Autonomous Snow Button (only Buddy presses it!) */}
      <div className="relative flex items-end gap-1.5">
        {/* Mini Tactile Snow Button (pointer-events-none: public cannot click it, only Buddy presses it) */}
        <div
          aria-hidden="true"
          className="relative mb-2 flex flex-col items-center pointer-events-none select-none"
        >
          {/* Shockwave ring when Buddy presses */}
          {pullingCord && (
            <span className="absolute -inset-2 rounded-full border-2 border-[#38BDF8] animate-ping opacity-80" />
          )}
          {/* Button cap */}
          <span
            className="block w-5 h-2.5 rounded-t-full border border-[#BAE6FD]/80 bg-gradient-to-b from-[#38BDF8] to-[#0055FF] shadow-[0_0_12px_rgba(56,189,248,0.65)] transition-transform duration-200"
            style={{
              transform: pullingCord ? 'translateY(4px) scaleX(1.08)' : 'translateY(0)',
            }}
          />
          {/* Button base */}
          <span className="block w-7 h-2 rounded-md bg-[#0B1220] border border-white/20 shadow-md" />
        </div>

        <div
          ref={buddyRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          style={{
            transition: dragging ? 'none' : 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1)',
            transform: pullingCord
              ? 'translate(-12px, 8px) rotate(-14deg) scale(1.06)'
              : dragging
              ? 'scale(1.06) rotate(-6deg)'
              : undefined,
          }}
          className={`w-[104px] h-[112px] touch-none flex items-end justify-center ${
            dragging ? 'cursor-grabbing' : 'cursor-grab hover:scale-105'
          } drop-shadow-[0_14px_26px_rgba(0,102,255,0.45)]`}
          title="Santa HackLab Buddy — Drag me around!"
        >
          <img
            src="/santa-buddy.png"
            alt="Santa HackLab Buddy"
            draggable={false}
            className="w-full h-full object-contain pointer-events-none select-none"
          />
        </div>
      </div>
      </div>
    </div>
  );
};

export type BuddyMood = 'default' | 'happy' | 'cool' | 'love' | 'dizzy';

export const BuddyMascotSvg: React.FC<{
  dragging?: boolean;
  wink?: boolean;
  mood?: BuddyMood;
  wave?: boolean;
  className?: string;
}> = ({
  dragging = false,
  wink = false,
  mood = 'default',
  wave = false,
  className = 'w-full h-full overflow-visible',
}) => {
  const activeMood: BuddyMood = dragging ? 'dizzy' : mood;

  return (
    <svg viewBox="0 0 120 120" className={className}>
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
        transform={
          dragging
            ? 'rotate(-24 92 74)'
            : wave
              ? 'rotate(-36 86 74)'
              : 'rotate(14 92 74)'
        }
      />

      {/* Torso */}
      <rect x="36" y="64" width="48" height="34" rx="16" fill="url(#buddy-blue)" />
      {/* Chest HackLab H Mark */}
      <rect x="52.5" y="72.5" width="4.2" height="16" rx="0.8" fill="#FFFFFF" />
      <rect x="63.3" y="72.5" width="4.2" height="16" rx="0.8" fill="#FFFFFF" />
      <path
        d="M56.7 72.5 H58.8 V78.3 C58.8 79.8 59.5 80.5 61 80.5 H63.3 C65.2 80.5 66.8 81.4 67.5 83.1 H59.5 C57.8 83.1 56.7 82.1 56.7 80.4 Z"
        fill="#67E8F9"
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

      {/* Dynamic Terminal Faces */}
      {activeMood === 'dizzy' && (
        <g stroke="#67E8F9" strokeWidth="3" strokeLinecap="round" fill="none">
          <path d="M47 45 L55 53 M55 45 L47 53" />
          <path d="M68 45 L76 53 M76 45 L68 53" />
        </g>
      )}

      {activeMood === 'happy' && (
        <g stroke="#67E8F9" strokeWidth="3.2" strokeLinecap="round" fill="none">
          <path d="M46 50 Q51 43 56 50" />
          <path d="M67 50 Q72 43 77 50" />
          <path d="M57 56 Q62 60 67 56" strokeWidth="2.4" />
        </g>
      )}

      {activeMood === 'cool' && (
        <g>
          <rect x="44" y="43" width="16" height="9" rx="2.5" fill="#67E8F9" />
          <rect x="64" y="43" width="16" height="9" rx="2.5" fill="#67E8F9" />
          <line x1="60" y1="46.5" x2="64" y2="46.5" stroke="#67E8F9" strokeWidth="2.5" />
          <path d="M58 56 Q62 59 67 56" fill="none" stroke="#67E8F9" strokeWidth="2.2" strokeLinecap="round" />
        </g>
      )}

      {activeMood === 'love' && (
        <g fill="#67E8F9">
          <path d="M51 54 C46 50 45 46 47.5 44.5 C49.3 43.4 50.6 44.5 51 45.6 C51.4 44.5 52.7 43.4 54.5 44.5 C57 46 56 50 51 54 Z" />
          <path d="M72 54 C67 50 66 46 68.5 44.5 C70.3 43.4 71.6 44.5 72 45.6 C72.4 44.5 73.7 43.4 75.5 44.5 C78 46 77 50 72 54 Z" />
        </g>
      )}

      {activeMood === 'default' && (
        <g>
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
        </g>
      )}
    </svg>
  );
};
