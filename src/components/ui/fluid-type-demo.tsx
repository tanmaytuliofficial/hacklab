"use client";

import type { ReactNode } from "react";
import { FluidType } from "@/components/ui/fluid-type";

const settings = {
  aberration: 50,
  spill: 0.16,
  linger: 1,
  swirl: 1,
};

function Rise({
  children,
  delay = 0,
  className = "",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <div
      className={className}
      style={{
        animation: `hl-rise 1.1s cubic-bezier(0.22, 1, 0.36, 1) ${delay}s both`,
      }}
    >
      <style>{`@keyframes hl-rise { from { opacity: 0; transform: translateY(28px); } } @media (prefers-reduced-motion: reduce) { @keyframes hl-rise { from { opacity: 0; } } }`}</style>
      {children}
    </div>
  );
}

function FluidTypeDemoContent(props: Partial<typeof settings> = {}) {
  const v = { ...settings, ...props };
  return (
    <main
      className="relative h-svh overflow-hidden bg-black text-white"
      style={{ fontFamily: "'Host Grotesk', 'Plus Jakarta Sans', sans-serif" }}
    >
      <FluidType
        lines={["HACKLAB"]}
        colors={["#0044ff", "#00a6ff", "#1e3a8a", "#38bdf8"]}
        aberration={Number(v.aberration)}
        spill={Number(v.spill)}
        linger={Number(v.linger)}
        swirl={Number(v.swirl)}
        className="font-bold tracking-[-0.04em]"
      />
      <div className="pointer-events-none absolute inset-x-0 bottom-[7svh] text-center">
        <Rise delay={0.4}>
          <p className="text-[15px] text-white/60">Move through the letters.</p>
        </Rise>
      </div>
    </main>
  );
}

export default function FluidTypeDemo(props: Partial<typeof settings> = {}) {
  return (
    <div className="min-h-svh w-full" style={{ background: "#000000" }}>
      <FluidTypeDemoContent {...props} />
    </div>
  );
}
