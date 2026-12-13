import React, { useEffect, useRef, useState } from 'react';
import MetroHero from '@/components/ui/scroll-locked-video-hero';
import { DataService } from '@/services/dataService';
import { HackLabBuddy } from '@/components/common/HackLabBuddy';
import { Target, Compass, Sparkles, ArrowRight, Infinity as InfinityIcon } from 'lucide-react';

interface HomePageProps {
  onNavigate: (page: string) => void;
  onHeroFinishedChange?: (finished: boolean) => void;
}

const MARQUEE_TOPICS = [
  'AI',
  'Open Source',
  'Design',
  'Systems',
  'Pitching',
  'Shipping',
  'Hackathons',
  'Startups',
  'Robotics',
  'Hardware',
];

export const HomePage: React.FC<HomePageProps> = ({ onNavigate, onHeroFinishedChange }) => {
  const cms = DataService.getCMS();
  const hackathons = DataService.getHackathons();

  const aboutRef = useRef<HTMLElement>(null);
  const statsRef = useRef<HTMLElement>(null);
  const ctaRef = useRef<HTMLElement>(null);
  const [scrollStage, setScrollStage] = useState<'hero' | 'about' | 'stats' | 'cta'>('hero');

  useEffect(() => {
    const updateStage = () => {
      const vh = window.innerHeight || 800;
      const ctaTop = ctaRef.current?.getBoundingClientRect().top ?? Infinity;
      const statsTop = statsRef.current?.getBoundingClientRect().top ?? Infinity;
      const aboutTop = aboutRef.current?.getBoundingClientRect().top ?? Infinity;

      if (ctaTop <= vh * 0.72) {
        setScrollStage('cta');
      } else if (statsTop <= vh * 0.65) {
        setScrollStage('stats');
      } else if (aboutTop <= vh * 0.72) {
        setScrollStage('about');
      } else {
        setScrollStage('hero');
      }
    };

    updateStage();
    window.addEventListener('scroll', updateStage, { passive: true });
    window.addEventListener('resize', updateStage, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateStage);
      window.removeEventListener('resize', updateStage);
    };
  }, []);

  const metrics: { value: React.ReactNode; label: string }[] = [
    { value: `${Math.max(18, Number(cms.stats.activeBuilders) || 0)}+`, label: 'Members' },
    { value: `${Math.max(9, hackathons.length)}+`, label: 'Hackathons Participated' },
    { value: `${Math.max(1, Number(cms.stats.hackathonWins) || 0)}+`, label: 'Hackathons Won' },
    { value: `${Math.max(5, Number(cms.stats.openSourceProjects) || 0)}+`, label: 'Projects Built' },
    { value: cms.stats.prizesWon, label: 'Prize Money Won' },
    {
      value: <InfinityIcon className="w-10 h-10 sm:w-11 sm:h-11 stroke-[2.4]" aria-label="Infinite" />,
      label: 'Innovation',
    },
  ];

  const pillars = [
    {
      title: 'Mission',
      icon: Target,
      description: cms.about.mission,
    },
    {
      title: 'Vision',
      icon: Compass,
      description: cms.about.vision,
    },
    {
      title: 'Values',
      icon: Sparkles,
      description:
        'Ship over talk. Craft over shortcuts. Teach what you learn. Credit generously. Stay ruthlessly curious.',
    },
  ];

  return (
    <div className="min-h-screen bg-[#050507] text-white">
      {/* 1. SCROLL-LOCKED VIDEO HERO SECTION */}
      <MetroHero
        videoSrc="/hero-metro.mp4"
        title="HACKLAB COMMUNITY"
        tagline="Building the Next Generation of Student Builders."
        scrollHint="SCROLL TO EXPLORE"
        signature={{ name: 'hacklab.community', url: '#join' }}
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

      {/* Post-hero content with clean obsidian background & logo-blue radial glow */}
      <div className="relative bg-[#050507]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[420px] bg-[radial-gradient(ellipse_60%_50%_at_50%_0%,rgba(0,102,255,0.12),transparent)]"
        />

        {/* 2. WHAT IS HACKLAB? */}
        <section ref={aboutRef} className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 sm:pt-32 pb-20">
          <div className="max-w-3xl space-y-4 mb-10 sm:mb-12">
            <span className="inline-block font-mono text-[11px] sm:text-xs font-semibold uppercase tracking-[0.22em] text-[#38BDF8]">
              ABOUT
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white">
              What is HackLab?
            </h2>
            <p className="text-sm sm:text-base text-zinc-400 leading-relaxed">
              {cms.about.description}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {pillars.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.title}
                  className="group rounded-2xl border border-white/[0.07] bg-[#090B10]/90 p-6 sm:p-7 hover:border-[#0066FF]/45 hover:bg-[#0D1018] transition-all duration-300 flex flex-col justify-between"
                >
                  <div>
                    <div className="w-11 h-11 rounded-full bg-[#0066FF]/12 border border-[#0066FF]/35 flex items-center justify-center text-[#38BDF8] mb-6 group-hover:scale-105 group-hover:bg-[#0066FF]/20 transition-all">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="text-lg font-bold text-white tracking-tight">
                      {pillar.title}
                    </h3>
                    <p className="mt-2.5 text-xs sm:text-sm text-zinc-400 leading-relaxed">
                      {pillar.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 3. LIVE STATS (THE LAB, IN NUMBERS) */}
        <section ref={statsRef} className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="space-y-3 mb-10 sm:mb-12">
            <span className="inline-block font-mono text-[11px] sm:text-xs font-semibold uppercase tracking-[0.22em] text-[#38BDF8]">
              LIVE STATS
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white">
              The lab, in numbers.
            </h2>
            <p className="text-sm sm:text-base text-zinc-400">
              Every metric updates as the community ships.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {metrics.map((item) => (
              <div
                key={item.label}
                className="group rounded-2xl border border-white/[0.07] bg-[#090B10]/90 p-6 sm:p-7 hover:border-[#0066FF]/45 hover:bg-[#0D1018] transition-all duration-300 shadow-[0_8px_30px_-15px_rgba(0,0,0,0.7)]"
              >
                <div className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight text-white tabular-nums group-hover:text-[#38BDF8] transition-colors">
                  {item.value}
                </div>
                <p className="mt-2 text-xs sm:text-sm text-zinc-400 font-medium">
                  {item.label}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 4. CONTINUOUS MARQUEE TICKER STRIP */}
        <section
          aria-label="HackLab Core Disciplines"
          className="relative border-y border-white/[0.07] bg-[#07080D]/90 py-5 sm:py-6 overflow-hidden select-none my-8"
        >
          <div className="pointer-events-none absolute inset-y-0 left-0 w-16 sm:w-32 bg-gradient-to-r from-[#050507] to-transparent z-10" />
          <div className="pointer-events-none absolute inset-y-0 right-0 w-16 sm:w-32 bg-gradient-to-l from-[#050507] to-transparent z-10" />

          <div className="animate-hacklab-marquee">
            {[0, 1].map((dup) => (
              <div key={dup} className="flex items-center shrink-0">
                {MARQUEE_TOPICS.map((topic) => (
                  <span
                    key={`${dup}-${topic}`}
                    className="inline-flex items-center text-lg sm:text-2xl font-medium tracking-tight text-zinc-400 hover:text-white transition-colors"
                  >
                    <span className="px-4 sm:px-6">{topic}</span>
                    <span className="text-[#0088FF] font-semibold">/</span>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </section>

        {/* 5. INVITE / APPLICATION CTA CARD */}
        <section ref={ctaRef} className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-24">
          <div className="relative rounded-3xl border border-white/[0.08] bg-[#090B10]/90 p-8 sm:p-14 text-center overflow-hidden">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_55%_60%_at_50%_0%,rgba(0,102,255,0.14),transparent)]"
            />
            <div className="relative z-10 max-w-2xl mx-auto space-y-5">
              <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#0066FF]/10 border border-[#0066FF]/30 text-[10px] sm:text-xs font-mono tracking-[0.2em] uppercase text-[#38BDF8]">
                APPLICATIONS ARE INVITE-ONLY
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
                Build with people who ship.
              </h2>
              <p className="text-sm sm:text-base text-zinc-400 leading-relaxed">
                Join focused squads working on AI agents, open-source infrastructure, robotics, and venture-grade hackathon builds.
              </p>
              <div className="pt-3 flex flex-col sm:flex-row items-center justify-center gap-3">
                <button
                  onClick={() => onNavigate('be-a-part')}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-[#0055FF] to-[#0099FF] text-white text-xs sm:text-sm font-semibold shadow-[0_0_25px_-4px_rgba(0,102,255,0.55)] hover:brightness-110 active:scale-[0.98] transition-all cursor-pointer"
                >
                  <span>Be a Part</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  onClick={() => onNavigate('projects')}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full border border-white/15 bg-white/[0.03] text-white text-xs sm:text-sm font-semibold hover:border-[#0088FF]/45 hover:bg-white/[0.06] transition-all cursor-pointer"
                >
                  <span>Explore Shipped Projects</span>
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>

      <HackLabBuddy
        scrollAssist={{
          visible: scrollStage !== 'hero',
          message:
            scrollStage === 'cta'
              ? 'Want to be a part? Fill the form!'
              : scrollStage === 'stats'
                ? 'These are how we are performing'
                : 'Yay you are here! Welcome to HackLab',
        }}
      />
    </div>
  );
};
