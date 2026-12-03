import React from 'react';
import MetroHero from '@/components/ui/scroll-locked-video-hero';
import { FluidType } from '@/components/ui/fluid-type';

interface HomePageProps {
  onNavigate: (page: string) => void;
  onHeroFinishedChange?: (finished: boolean) => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onNavigate: _onNavigate, onHeroFinishedChange }) => {
  return (
    <div className="min-h-screen bg-[#050507] text-white">
      {/* 1. SCROLL-LOCKED VIDEO HERO SECTION */}
      <MetroHero
        videoSrc="/hero-metro.mp4"
        title="HACKLAB COMMUNITY"
        tagline="Building the Next Generation of Student Builders."
        scrollHint="SCROLL TO EXPLORE"
        signature={{ name: "hacklab.community", url: "#join" }}
        onComplete={(completed) => {
          onHeroFinishedChange?.(completed);
        }}
        onProgress={(progress) => {
          if (progress >= 0.95) {
            onHeroFinishedChange?.(true);
          } else if (progress < 0.80 && window.scrollY <= 10) {
            onHeroFinishedChange?.(false);
          }
        }}
      />

      {/* 2. BRAND STATEMENT & LIQUID GLASS WORDMARK */}
      <section className="min-h-[85vh] bg-[#050507] border-t border-white/[0.04] flex flex-col items-center justify-center px-4 sm:px-6 lg:px-8 py-20 sm:py-28">
        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 sm:gap-x-7 text-xl sm:text-3xl md:text-4xl font-semibold tracking-tight text-white/90 text-center">
          <span>Learn</span>
          <span className="text-white/25 select-none">•</span>
          <span>Collaborate</span>
          <span className="text-white/25 select-none">•</span>
          <span>Accelerate</span>
        </div>

        <p className="mt-4 sm:mt-5 text-xs sm:text-sm uppercase tracking-[0.35em] text-zinc-400 font-medium">
          with
        </p>

        <div
          className="mt-2 sm:mt-4 h-32 sm:h-48 md:h-64 lg:h-72 w-full max-w-6xl overflow-hidden select-none"
          style={{ fontFamily: "'Host Grotesk', 'Plus Jakarta Sans', sans-serif" }}
        >
          <FluidType
            lines={['HACKLAB']}
            colors={['#0044ff', '#00a6ff', '#1e3a8a', '#38bdf8']}
            spill={0.16}
            linger={1.1}
            swirl={1}
            aberration={50}
            outline="rgba(255,255,255,0.22)"
            className="font-extrabold tracking-[-0.04em]"
          />
        </div>
      </section>
    </div>
  );
};
