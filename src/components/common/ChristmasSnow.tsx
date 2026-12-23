import React, { useEffect, useRef, useState } from 'react';

const INTRO_KEY = 'hacklab_xmas_intro_v1';

interface Flake {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  opacity: number;
  wobble: number;
  wobbleSpeed: number;
}

interface BurstFlake {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
  life: number;
  maxLife: number;
}

export const ChristmasSnow: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const burstRef = useRef<BurstFlake[]>([]);
  const [phase, setPhase] = useState<'enter' | 'wish' | 'exit' | 'done'>(() => {
    try {
      return sessionStorage.getItem(INTRO_KEY) ? 'done' : 'enter';
    } catch {
      return 'enter';
    }
  });

  // Trigger intro timeline once per session
  useEffect(() => {
    if (phase === 'done') return;

    const spawnBurst = () => {
      const cx = window.innerWidth * 0.5;
      const cy = window.innerHeight * 0.44;
      const count = Math.min(120, Math.max(70, Math.floor(window.innerWidth / 12)));
      for (let i = 0; i < count; i++) {
        const angle = (Math.random() - 0.5) * Math.PI * 1.9;
        const speed = 2.2 + Math.random() * 8.5;
        burstRef.current.push({
          x: cx + (Math.random() - 0.5) * 40,
          y: cy + (Math.random() - 0.5) * 30,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 1.5,
          r: 1.5 + Math.random() * 4,
          alpha: 0.7 + Math.random() * 0.3,
          life: 0,
          maxLife: 70 + Math.random() * 85,
        });
      }
    };

    const t1 = window.setTimeout(() => {
      setPhase('wish');
      spawnBurst();
    }, 550);

    const t2 = window.setTimeout(() => {
      spawnBurst();
    }, 1500);

    const t3 = window.setTimeout(() => {
      setPhase('exit');
    }, 3300);

    const t4 = window.setTimeout(() => {
      setPhase('done');
      try {
        sessionStorage.setItem(INTRO_KEY, '1');
      } catch {
        // ignore storage errors
      }
    }, 4200);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.clearTimeout(t4);
    };
  }, [phase === 'done']);

  // Continuous 60fps ambient snowfall + burst particles
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const flakeCount = Math.min(95, Math.max(45, Math.floor(width / 16)));
    const flakes: Flake[] = Array.from({ length: flakeCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 0.9 + Math.random() * 2.8,
      vx: -0.35 + Math.random() * 0.7,
      vy: 0.55 + Math.random() * 1.45,
      opacity: 0.25 + Math.random() * 0.65,
      wobble: Math.random() * Math.PI * 2,
      wobbleSpeed: 0.008 + Math.random() * 0.018,
    }));

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // Ambient falling snow
      for (const f of flakes) {
        f.wobble += f.wobbleSpeed;
        f.x += f.vx + Math.sin(f.wobble) * 0.45;
        f.y += f.vy;

        if (f.y > height + 8) {
          f.y = -8;
          f.x = Math.random() * width;
        }
        if (f.x > width + 8) f.x = -8;
        if (f.x < -8) f.x = width + 8;

        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(240, 248, 255, ${f.opacity})`;
        ctx.fill();
      }

      // Snow-burst particles thrown by Buddy
      const bursts = burstRef.current;
      for (let i = bursts.length - 1; i >= 0; i--) {
        const b = bursts[i];
        b.life += 1;
        b.x += b.vx;
        b.y += b.vy;
        b.vy += 0.075; // gentle gravity
        b.vx *= 0.985;
        const progress = b.life / b.maxLife;
        const alpha = b.alpha * (1 - progress);

        if (b.life >= b.maxLife || alpha <= 0.01) {
          bursts.splice(i, 1);
          continue;
        }

        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(220, 242, 255, ${alpha})`;
        ctx.fill();
      }

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  const dismissIntro = () => {
    setPhase('done');
    try {
      sessionStorage.setItem(INTRO_KEY, '1');
    } catch {
      // ignore
    }
  };

  return (
    <>
      {/* Ambient Snowfall Canvas (never blocks clicks) */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[25]"
      />

      {/* One-time Santa Buddy Snow-Burst Intro */}
      {phase !== 'done' && (
        <div
          onClick={dismissIntro}
          className={`fixed inset-0 z-[60] pointer-events-auto flex items-center justify-center transition-opacity duration-700 ${
            phase === 'exit' ? 'opacity-0 pointer-events-none' : 'opacity-100'
          }`}
        >
          <div
            className="flex flex-col items-center gap-3 select-none"
            style={{
              transform:
                phase === 'enter'
                  ? 'translate(-45vw, -30vh) scale(0.55) rotate(-14deg)'
                  : phase === 'wish'
                  ? 'translate(0, 0) scale(1) rotate(0deg)'
                  : 'translate(42vw, 38vh) scale(0.45) rotate(16deg)',
              transition:
                phase === 'exit'
                  ? 'transform 0.85s cubic-bezier(0.55, 0.055, 0.675, 0.19)'
                  : 'transform 0.65s cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
            {/* Wish Pill */}
            <div
              className={`px-5 py-2.5 rounded-full border border-[#38BDF8]/40 bg-[#090B10]/90 backdrop-blur-xl shadow-[0_12px_40px_rgba(0,85,255,0.35)] text-center transition-all duration-500 ${
                phase === 'wish' ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-3 scale-90'
              }`}
            >
              <span className="text-sm sm:text-base font-extrabold bg-gradient-to-r from-white via-[#BAE6FD] to-[#38BDF8] bg-clip-text text-transparent tracking-tight">
                Merry Christmas!
              </span>
              <span className="ml-2 text-[11px] font-mono text-[#9CA3AF]">
                — HackLab Buddy
              </span>
            </div>

            {/* Santa HackLab Buddy SVG */}
            <svg
              viewBox="0 0 140 145"
              className="w-28 h-28 sm:w-36 sm:h-36 drop-shadow-[0_14px_32px_rgba(0,102,255,0.45)]"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              {/* Santa Hat */}
              <path
                d="M42 36C44 12 66 4 86 10C98 14 106 24 109 36L42 36Z"
                fill="#EF4444"
              />
              <circle cx="111" cy="36" r="8" fill="#FFFFFF" />
              <rect x="36" y="31" width="68" height="12" rx="6" fill="#FFFFFF" />

              {/* Head Shell */}
              <path
                d="M44 45C44 37 52 33 61 34C65 30 75 30 80 35C89 35 96 41 95 49C100 53 101 62 96 67C94 72 88 76 81 76H53C46 76 39 71 39 65C34 60 35 49 44 45Z"
                fill="#38BDF8"
              />

              {/* Visor */}
              <rect x="44" y="47" width="52" height="26" rx="11" fill="#05070B" />
              {/* Happy Eyes */}
              <path
                d="M54 60C56 55 62 55 64 60"
                stroke="#38BDF8"
                strokeWidth="3.2"
                strokeLinecap="round"
              />
              <path
                d="M76 60C78 55 84 55 86 60"
                stroke="#38BDF8"
                strokeWidth="3.2"
                strokeLinecap="round"
              />
              <path
                d="M65 65C67.5 67.5 72.5 67.5 75 65"
                stroke="#FFFFFF"
                strokeWidth="2.2"
                strokeLinecap="round"
              />

              {/* Waving Arms */}
              <rect
                x="32"
                y="80"
                width="13"
                height="26"
                rx="6.5"
                fill="#1E3A8A"
                stroke="#38BDF8"
                strokeWidth="1.5"
                transform="rotate(-32 38 82)"
              />
              <rect
                x="95"
                y="80"
                width="13"
                height="26"
                rx="6.5"
                fill="#1E3A8A"
                stroke="#38BDF8"
                strokeWidth="1.5"
                transform="rotate(32 101 82)"
              />

              {/* Torso */}
              <rect
                x="48"
                y="78"
                width="44"
                height="36"
                rx="13"
                fill="#0B0D14"
                stroke="#38BDF8"
                strokeWidth="2"
              />
              {/* HackLab H Logo */}
              <rect x="61" y="87" width="5" height="18" rx="1.5" fill="#FFFFFF" />
              <rect x="74" y="87" width="5" height="18" rx="1.5" fill="#0066FF" />
              <rect x="63" y="94" width="14" height="4.5" rx="1" fill="#FFFFFF" />

              {/* Feet */}
              <rect x="54" y="112" width="12" height="11" rx="5.5" fill="#1E3A8A" />
              <rect x="74" y="112" width="12" height="11" rx="5.5" fill="#1E3A8A" />
            </svg>
          </div>
        </div>
      )}
    </>
  );
};
