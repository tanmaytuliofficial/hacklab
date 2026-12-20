import React, { useEffect, useRef, useState } from 'react';
import { Download, Share2, X, Loader2 } from 'lucide-react';
import { Achievement } from '../../types';

interface AchievementFlexModalProps {
  achievement: Achievement;
  onClose: () => void;
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length === maxLines - 1) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

export const AchievementFlexModal: React.FC<AchievementFlexModalProps> = ({
  achievement,
  onClose,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [rendering, setRendering] = useState(true);
  const [dataUrl, setDataUrl] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    const renderCard = async () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const W = 1080;
      const H = 1350;
      canvas.width = W;
      canvas.height = H;

      setRendering(true);

      try {
        // 1. Draw the official HackLab risograph poster background
        const bg = await loadImage('/hacklab-flex-template.jpg');
        const bgScale = Math.max(W / bg.width, H / bg.height);
        const bw = bg.width * bgScale;
        const bh = bg.height * bgScale;
        ctx.drawImage(bg, (W - bw) / 2, (H - bh) / 2, bw, bh);

        // Subtle warm paper vignette so overlaid editorial card pops with contrast
        const vig = ctx.createLinearGradient(0, 0, 0, H);
        vig.addColorStop(0, 'rgba(12, 20, 40, 0.08)');
        vig.addColorStop(0.45, 'rgba(12, 20, 40, 0.14)');
        vig.addColorStop(1, 'rgba(10, 14, 26, 0.62)');
        ctx.fillStyle = vig;
        ctx.fillRect(0, 0, W, H);

        // 2. Editorial Frosted Paper Card anchored cleanly in the lower 58%
        // so the bold blue "HACK / LAB" poster remains clearly visible at top.
        const cardX = 64;
        const cardW = W - 128;
        const hasPhoto = Boolean(achievement.photoUrl);
        const cardH = hasPhoto ? 780 : 520;
        const cardY = H - cardH - 64;

        // Soft ambient shadow
        ctx.save();
        ctx.shadowColor = 'rgba(0, 0, 0, 0.35)';
        ctx.shadowBlur = 48;
        ctx.shadowOffsetY = 20;
        drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 36);
        ctx.fillStyle = 'rgba(248, 246, 240, 0.94)';
        ctx.fill();
        ctx.restore();

        // Crisp cobalt hairline border
        drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 36);
        ctx.lineWidth = 3;
        ctx.strokeStyle = 'rgba(15, 76, 168, 0.32)';
        ctx.stroke();

        // 3. Optional Achievement Photo inside card
        let cursorY = cardY + 46;
        const innerX = cardX + 48;
        const innerW = cardW - 96;

        if (hasPhoto && achievement.photoUrl) {
          try {
            const photo = await loadImage(achievement.photoUrl);
            const pH = 340;
            ctx.save();
            drawRoundedRect(ctx, innerX, cursorY, innerW, pH, 24);
            ctx.clip();
            const pScale = Math.max(innerW / photo.width, pH / photo.height);
            const pw = photo.width * pScale;
            const ph = photo.height * pScale;
            ctx.drawImage(
              photo,
              innerX + (innerW - pw) / 2,
              cursorY + (pH - ph) / 2,
              pw,
              ph
            );
            ctx.restore();

            drawRoundedRect(ctx, innerX, cursorY, innerW, pH, 24);
            ctx.lineWidth = 2;
            ctx.strokeStyle = 'rgba(15, 76, 168, 0.18)';
            ctx.stroke();

            cursorY += pH + 34;
          } catch {
            // Skip photo if blocked by CORS
          }
        }

        // 4. Tag Pill (Category / Date)
        const tagText = `${(achievement.category || 'ACHIEVEMENT').toUpperCase()}${
          achievement.date ? `  •  ${achievement.date.toUpperCase()}` : ''
        }`;
        ctx.font = '700 22px "Inter", system-ui, sans-serif';
        const tagW = Math.min(innerW, ctx.measureText(tagText).width + 44);
        drawRoundedRect(ctx, innerX, cursorY, tagW, 46, 23);
        ctx.fillStyle = '#0F4CA8';
        ctx.fill();

        ctx.fillStyle = '#FFFFFF';
        ctx.textBaseline = 'middle';
        ctx.fillText(tagText, innerX + 22, cursorY + 24);
        cursorY += 72;

        // 5. Achievement Title
        ctx.fillStyle = '#0D1321';
        ctx.font = '900 50px "Inter", system-ui, sans-serif';
        ctx.textBaseline = 'top';
        const titleLines = wrapText(ctx, achievement.title, innerW, 2);
        for (const line of titleLines) {
          ctx.fillText(line, innerX, cursorY);
          cursorY += 58;
        }
        cursorY += 12;

        // 6. Optional Description / Organizer
        const desc = achievement.description || '';
        if (desc) {
          ctx.fillStyle = '#374151';
          ctx.font = '500 26px "Inter", system-ui, sans-serif';
          const descLines = wrapText(ctx, desc, innerW, 3);
          for (const line of descLines) {
            ctx.fillText(line, innerX, cursorY);
            cursorY += 36;
          }
        }

        // 7. Editorial Footer Divider & Brand Stamp
        const footerY = cardY + cardH - 72;
        ctx.strokeStyle = 'rgba(15, 76, 168, 0.22)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(innerX, footerY - 18);
        ctx.lineTo(innerX + innerW, footerY - 18);
        ctx.stroke();

        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#0F4CA8';
        ctx.font = '800 24px "Inter", system-ui, sans-serif';
        ctx.fillText('HACKLAB COMMUNITY', innerX, footerY + 12);

        ctx.fillStyle = '#D94326';
        ctx.font = '700 21px "Inter", system-ui, sans-serif';
        const rightText = 'ON A MISSION  •  hacklab.scalyth.tech';
        const rw = ctx.measureText(rightText).width;
        ctx.fillText(rightText, innerX + innerW - rw, footerY + 12);

        if (!active) return;
        setDataUrl(canvas.toDataURL('image/png'));
      } finally {
        if (active) setRendering(false);
      }
    };

    void renderCard();
    return () => {
      active = false;
    };
  }, [achievement]);

  const handleDownload = () => {
    if (!dataUrl) return;
    const link = document.createElement('a');
    const slug = achievement.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    link.download = `hacklab-${slug || 'achievement'}.png`;
    link.href = dataUrl;
    link.click();
  };

  const handleShare = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (navigator.share) {
      canvas.toBlob(async (blob) => {
        if (!blob) return;
        const file = new File([blob], 'hacklab-achievement.png', {
          type: 'image/png',
        });
        try {
          await navigator.share({
            title: `${achievement.title} — HackLab Community`,
            text: `${achievement.title} • Built by HackLab Community (On a Mission) — https://hacklab.scalyth.tech`,
            files: [file],
          });
        } catch {
          // User cancelled share
        }
      }, 'image/png');
    } else {
      handleDownload();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-3xl border border-white/15 bg-[#090B10] p-5 sm:p-6 space-y-4 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-extrabold text-white">
              Share Achievement Card
            </h3>
            <p className="text-[11px] text-[#9CA3AF]">
              Official HackLab 4:5 poster ready for LinkedIn &amp; Instagram Stories.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-[#9CA3AF] hover:text-white hover:bg-white/10 transition-colors"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="relative rounded-2xl overflow-hidden border border-white/10 bg-[#050507] aspect-[4/5] max-h-[62vh] mx-auto flex items-center justify-center">
          <canvas
            ref={canvasRef}
            className={`w-full h-full object-contain ${rendering ? 'opacity-0' : 'opacity-100'} transition-opacity`}
          />
          {rendering && (
            <div className="absolute inset-0 flex items-center justify-center gap-2 text-xs text-[#9CA3AF]">
              <Loader2 className="w-4 h-4 animate-spin text-[#38BDF8]" />
              <span>Rendering poster...</span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={handleDownload}
            disabled={!dataUrl || rendering}
            className="flex-1 h-11 rounded-xl bg-white text-black font-bold text-xs inline-flex items-center justify-center gap-2 hover:brightness-95 transition-all disabled:opacity-50 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Download PNG (1080×1350)
          </button>
          <button
            onClick={handleShare}
            disabled={!dataUrl || rendering}
            className="flex-1 h-11 rounded-xl bg-[#0055FF] hover:bg-[#0066FF] text-white font-bold text-xs inline-flex items-center justify-center gap-2 transition-all disabled:opacity-50 cursor-pointer"
          >
            <Share2 className="w-4 h-4" />
            Share
          </button>
        </div>
      </div>
    </div>
  );
};
