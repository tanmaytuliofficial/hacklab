import React from 'react';
import MetroHero from '@/components/ui/scroll-locked-video-hero';

interface HomePageProps {
  onNavigate: (page: string) => void;
  onHeroFinishedChange?: (finished: boolean) => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onNavigate, onHeroFinishedChange }) => {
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

      {/* 2. BLANK BLACK BACKGROUND SECTION (Reserved for next sections) */}
      <section className="min-h-screen bg-[#050507] border-t border-white/[0.04] flex items-center justify-center p-8">
        <div className="text-center space-y-3 opacity-30 hover:opacity-80 transition-opacity">
          <p className="font-mono text-xs text-white uppercase tracking-widest">
            /// HACKLAB WORKSPACE AREA ///
          </p>
          <p className="text-xs text-zinc-400">
            (Section reserved with black background as requested)
          </p>
        </div>
      </section>
    </div>
  );
};
