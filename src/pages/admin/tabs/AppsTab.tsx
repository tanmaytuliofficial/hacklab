import React from 'react';
import { AppWindow, ArrowUpRight, Link2, Store, Megaphone, Bot } from 'lucide-react';
import { BuddyMascotSvg } from '../../../components/common/HackLabBuddy';

const SETTLR_URL = 'https://settlr-b2l.pages.dev/';
const HACKRADAR_URL = import.meta.env.VITE_HACKRADAR_URL || 'https://hackradar.pages.dev/';
const LINKS_URL = import.meta.env.VITE_LINKS_URL || '';
const BUILDVAULT_URL = import.meta.env.VITE_BUILDVAULT_URL || '';
const ADS_URL = import.meta.env.VITE_ADS_URL || '';

interface WorkspaceApp {
  id: string;
  name: string;
  tagline: string;
  category: string;
  status: 'Live' | 'Beta' | 'Coming Soon';
  logoSrc?: string;
  customLogo?: React.ReactNode;
  icon?: React.ComponentType<{ className?: string }>;
  href?: string;
}

const STATUS_STYLES: Record<WorkspaceApp['status'], string> = {
  Live: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400',
  Beta: 'bg-[#0066FF]/15 border-[#38BDF8]/35 text-[#38BDF8]',
  'Coming Soon': 'bg-white/[0.06] border-white/15 text-[#9CA3AF]',
};

const WORKSPACE_APPS: WorkspaceApp[] = [
  {
    id: 'settlr',
    name: 'SETTLR',
    tagline: 'Spend together. Settle smarter. Group expense tracking & instant settlements for HackLab squads and trips.',
    category: 'FINTECH • GROUP EXPENSES',
    status: 'Live',
    logoSrc: '/settlr-logo.svg',
    href: SETTLR_URL,
  },
  {
    id: 'hackradar',
    name: 'HACKRADAR',
    tagline: 'Find your next big opportunity. Live hackathon, competition & tech event radar refreshed every hour with AI compare.',
    category: 'DISCOVERY • HACKATHONS & EVENTS',
    status: 'Live',
    logoSrc: '/hackradar-logo.svg',
    href: HACKRADAR_URL,
  },
  {
    id: 'links-qr',
    name: 'HACKLAB LINKS & QR',
    tagline: 'Build branded /h/slug LinkHubs, instant /s/code short links with click stats, and custom HackLab QR codes.',
    category: 'UTILITY • LINKS & QR STUDIO',
    status: LINKS_URL ? 'Live' : 'Beta',
    icon: Link2,
    href: LINKS_URL || undefined,
  },
  {
    id: 'buildvault',
    name: 'BUILDVAULT',
    tagline: 'Where builders sell, and companies buy. List HackLab innovations and products for companies to purchase.',
    category: 'MARKETPLACE • BUILDER PRODUCTS',
    status: BUILDVAULT_URL ? 'Live' : 'Coming Soon',
    icon: Store,
    href: BUILDVAULT_URL || undefined,
  },
  {
    id: 'hacklab-ads',
    name: 'HACKLAB ADS',
    tagline: 'Run sponsored placements across HackRadar, Settlr, Link & QR, and Buddy to reach student builders.',
    category: 'MONETIZATION • SPONSOR NETWORK',
    status: ADS_URL ? 'Live' : 'Coming Soon',
    icon: Megaphone,
    href: ADS_URL || undefined,
  },
  {
    id: 'hacklab-buddy',
    name: 'HACKLAB BUDDY',
    tagline: 'Website mascot, PC-JARVIS voice assistant, and ESP32-S3 physical desk companion.',
    category: 'AI & IOT • MASCOT & JARVIS',
    status: 'Beta',
    icon: Bot,
    customLogo: <BuddyMascotSvg className="w-9 h-9" />,
  },
];

export const AppsTab: React.FC = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2.5">
          <AppWindow className="w-6 h-6 text-[#38BDF8]" />
          <span>HackLab Apps</span>
        </h1>
        <p className="text-xs text-[#9CA3AF] mt-1">
          Launch connected HackLab ecosystem apps using your centralized HackLab account.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {WORKSPACE_APPS.map((app) => {
          const Icon = app.icon;
          const isLocked = app.id !== 'settlr';
          return (
            <div
              key={app.id}
              className="relative rounded-2xl border border-white/10 bg-[#0B0B0E] p-6 flex flex-col justify-between gap-5 hover:border-[#0066FF]/40 transition-all overflow-hidden"
            >
              <div className={isLocked ? 'blur-md opacity-30 pointer-events-none select-none space-y-4' : 'space-y-4'}>
                <div className="flex items-center justify-between gap-3">
                  <div className="w-12 h-12 rounded-xl bg-white/[0.04] border border-white/10 flex items-center justify-center text-[#38BDF8] overflow-hidden">
                    {app.customLogo ? (
                      app.customLogo
                    ) : app.logoSrc ? (
                      <img src={app.logoSrc} alt={app.name} className="w-8 h-8 object-contain" />
                    ) : Icon ? (
                      <Icon className="w-5 h-5" />
                    ) : null}
                  </div>
                  <span className={`text-[10px] font-mono px-2.5 py-1 rounded-full border ${STATUS_STYLES[app.status]}`}>
                    {app.status}
                  </span>
                </div>

                <div>
                  <span className="text-[10px] font-mono uppercase tracking-widest text-[#38BDF8]">
                    {app.category}
                  </span>
                  <h2 className="text-lg font-bold text-white mt-1">{app.name}</h2>
                  <p className="text-xs text-[#9CA3AF] mt-1.5 leading-relaxed">
                    {app.tagline}
                  </p>
                </div>
              </div>

              <div className={`pt-3 border-t border-white/[0.06] flex items-center justify-between gap-3 ${isLocked ? 'blur-md opacity-30 pointer-events-none select-none' : ''}`}>
                {app.href && !isLocked ? (
                  <>
                    <a
                      href={app.href}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#0055FF] to-[#0099FF] text-white text-xs font-bold hover:brightness-110 transition-all"
                    >
                      <span>Open {app.name}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                    <span className="text-[10px] font-mono text-[#9CA3AF] truncate">
                      {app.href.replace(/^https?:\/\//, '').replace(/\/$/, '')}
                    </span>
                  </>
                ) : (
                  <span className="text-[11px] font-mono text-[#9CA3AF]">
                    {app.status === 'Coming Soon' ? 'Launching soon' : 'Connected via HackLab SSO'}
                  </span>
                )}
              </div>

              {isLocked && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/25 backdrop-blur-[2px]">
                  <span className="px-4 py-1.5 rounded-full bg-white/[0.08] border border-white/15 text-xs font-mono uppercase tracking-[0.2em] text-white font-semibold">
                    Coming Soon
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
