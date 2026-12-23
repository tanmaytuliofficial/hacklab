import React, { useEffect, useRef, useState } from 'react';

const INTRO_KEY = 'hacklab_xmas_about_intro_v2';

interface ChristmasSnowProps {
  /** Whether ambient snowfall should be active (false while on Hero video). */
  active?: boolean;
  /** True when user enters the "What is HackLab" section on Home. */
  triggerIntro?: boolean;
}

interface RealFlake {
  x: number;
  y: number;
  size: number;
  vx: number;
  vy: number;
  opacity: number;
  wobble: number;
  wobbleSpeed: number;
  rot: number;
  rotSpeed: number;
  kind: 'crystal' | 'bokeh';
}

interface BurstFlake {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  rot: number;
  rotSpeed: number;
  life: number;
  maxLife: number;
}

function drawCrystal(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  rot: number,
  alpha: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.strokeStyle = `rgba(235, 246, 255, ${alpha})`;
  ctx.lineWidth = Math.max(0.7, r * 0.14);
  ctx.lineCap = 'round';

  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -r);
    ctx.stroke();

    // Small crystalline side branches
    const branchAt = r * 0.58;
    const branchLen = r * 0.34;
    ctx.beginPath();
    ctx.moveTo(0, -branchAt);
    ctx.lineTo(-branchLen * 0.72, -branchAt - branchLen * 0.65);
    ctx.moveTo(0, -branchAt);
    ctx.lineTo(branchLen * 0.72, -branchAt - branchLen * 0.65);
    ctx.stroke();

    ctx.rotate(Math.PI / 3);
  }
  ctx.restore();
}

function drawBokehFlake(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  alpha: number
) {
  const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
  grad.addColorStop(0, `rgba(255, 255, 255, ${alpha})`);
  grad.addColorStop(0.35, `rgba(225, 242, 255, ${alpha * 0.65})`);
  grad.addColorStop(1, 'rgba(200, 232, 255, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

export const ChristmasSnow: React.FC<ChristmasSnowProps> = ({
  active = true,
  triggerIntro = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const burstRef = useRef<BurstFlake[]>([]);
  const activeRef = useRef(active);
  activeRef.current = active;

  const [introPlayed, setIntroPlayed] = useState<boolean>(() => {
    try {
      return Boolean(sessionStorage.getItem(INTRO_KEY));
    } catch {
      return false;
    }
  });
  const [phase, setPhase] = useState<'idle' | 'enter' | 'wish' | 'exit'>('idle');
  const startedRef = useRef(false);

  // Fire Santa Buddy intro when user scrolls into "What is HackLab" section
  useEffect(() => {
    if (!triggerIntro || introPlayed || startedRef.current) return;
    startedRef.current = true;

    setPhase('enter');

    const spawnBurst = (count: number) => {
      const cx = window.innerWidth * 0.5;
      const cy = window.innerHeight * 0.45;
      for (let i = 0; i < count; i++) {
        const angle = (Math.random() - 0.5) * Math.PI * 2;
        const speed = 2.4 + Math.random() * 9;
        burstRef.current.push({
          x: cx + (Math.random() - 0.5) * 60,
          y: cy + (Math.random() - 0.5) * 40,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 1.8,
          size: 4 + Math.random() * 9,
          alpha: 0.78 + Math.random() * 0.22,
          rot: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 0.08,
          life: 0,
          maxLife: 75 + Math.random() * 80,
        });
      }
    };

    const t1 = window.setTimeout(() => {
      setPhase('wish');
      spawnBurst(65);
    }, 150);

    const t2 = window.setTimeout(() => {
      spawnBurst(55);
    }, 1550);

    const t3 = window.setTimeout(() => {
      setPhase('exit');
    }, 3600);

    const t4 = window.setTimeout(() => {
      setPhase('idle');
      setIntroPlayed(true);
      try {
        sessionStorage.setItem(INTRO_KEY, '1');
      } catch {
        // ignore
      }
    }, 4500);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.clearTimeout(t4);
    };
  }, [triggerIntro, introPlayed]);

  // Real crystalline & soft bokeh snowfall canvas (60fps, never blocks clicks)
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

    const flakeCount = Math.min(68, Math.max(32, Math.floor(width / 22)));
    const flakes: RealFlake[] = Array.from({ length: flakeCount }, (_, idx) => {
      const isCrystal = idx % 3 === 0;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        size: isCrystal ? 3.5 + Math.random() * 5.5 : 3.5 + Math.random() * 7.5,
        vx: -0.4 + Math.random() * 0.8,
        vy: 0.45 + Math.random() * 1.15,
        opacity: isCrystal ? 0.35 + Math.random() * 0.45 : 0.25 + Math.random() * 0.45,
        wobble: Math.random() * Math.PI * 2,
        wobbleSpeed: 0.008 + Math.random() * 0.016,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.018,
        kind: isCrystal ? 'crystal' : 'bokeh',
      };
    });

    const spawnTopBlizzard = () => {
      const count = Math.min(110, Math.max(60, Math.floor(window.innerWidth / 14)));
      for (let i = 0; i < count; i++) {
        burstRef.current.push({
          x: Math.random() * window.innerWidth,
          y: -15 - Math.random() * 140,
          vx: (Math.random() - 0.5) * 3.2,
          vy: 2.2 + Math.random() * 4.5,
          size: 4 + Math.random() * 8.5,
          alpha: 0.78 + Math.random() * 0.22,
          rot: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 0.06,
          life: 0,
          maxLife: 130 + Math.random() * 120,
        });
      }
    };

    const onSnowBurst = () => {
      spawnTopBlizzard();
    };
    window.addEventListener('hacklab:snow-burst', onSnowBurst);

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      if (activeRef.current) {
        for (const f of flakes) {
          f.wobble += f.wobbleSpeed;
          f.rot += f.rotSpeed;
          f.x += f.vx + Math.sin(f.wobble) * 0.6;
          f.y += f.vy;

          if (f.y > height + 16) {
            f.y = -16;
            f.x = Math.random() * width;
          }
          if (f.x > width + 16) f.x = -16;
          if (f.x < -16) f.x = width + 16;

          if (f.kind === 'crystal') {
            drawCrystal(ctx, f.x, f.y, f.size, f.rot, f.opacity);
          } else {
            drawBokehFlake(ctx, f.x, f.y, f.size, f.opacity);
          }
        }
      }

      // Burst snowflakes thrown by Santa Buddy
      const bursts = burstRef.current;
      for (let i = bursts.length - 1; i >= 0; i--) {
        const b = bursts[i];
        b.life += 1;
        b.x += b.vx;
        b.y += b.vy;
        b.vy += 0.065;
        b.vx *= 0.985;
        b.rot += b.rotSpeed;
        const alpha = b.alpha * (1 - b.life / b.maxLife);

        if (b.life >= b.maxLife || alpha <= 0.01) {
          bursts.splice(i, 1);
          continue;
        }

        drawCrystal(ctx, b.x, b.y, b.size, b.rot, alpha);
      }

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('hacklab:snow-burst', onSnowBurst);
    };
  }, []);

  const dismissIntro = () => {
    setPhase('idle');
    setIntroPlayed(true);
    try {
      sessionStorage.setItem(INTRO_KEY, '1');
    } catch {
      // ignore
    }
  };

  return (
    <>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 z-[25] transition-opacity duration-700 ${
          active ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {phase !== 'idle' && (
        <div
          onClick={dismissIntro}
          className={`fixed inset-0 z-[55] flex items-center justify-center transition-opacity duration-700 ${
            phase === 'exit' ? 'opacity-0 pointer-events-none' : 'opacity-100 pointer-events-auto'
          }`}
        >
          <div
            className="flex flex-col items-center gap-3 select-none"
            style={{
              transform:
                phase === 'enter'
                  ? 'translate(-45vw, -22vh) scale(0.55) rotate(-12deg)'
                  : phase === 'wish'
                  ? 'translate(0, 0) scale(1) rotate(0deg)'
                  : 'translate(42vw, 38vh) scale(0.45) rotate(14deg)',
              transition:
                phase === 'exit'
                  ? 'transform 0.85s cubic-bezier(0.55, 0.055, 0.675, 0.19)'
                  : 'transform 0.65s cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
            <div
              className={`px-5 py-2.5 rounded-full border border-[#38BDF8]/45 bg-[#090B10]/92 backdrop-blur-xl shadow-[0_12px_40px_rgba(0,85,255,0.4)] text-center transition-all duration-500 ${
                phase === 'wish' ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-3 scale-90'
              }`}
            >
              <span className="text-base sm:text-lg font-extrabold bg-gradient-to-r from-white via-[#BAE6FD] to-[#38BDF8] bg-clip-text text-transparent tracking-tight">
                Merry Christmas!
              </span>
              <span className="ml-2 text-[11px] font-mono text-[#9CA3AF]">
                — HackLab Buddy
              </span>
            </div>

            <img
              src="/santa-buddy.png"
              alt="Santa HackLab Buddy"
              className="w-40 h-40 sm:w-52 sm:h-52 object-contain drop-shadow-[0_18px_40px_rgba(0,102,255,0.45)]"
            />
          </div>
        </div>
      )}
    </>
  );
};
