import React from 'react';
import {
  Wallet,
  ArrowUpRight,
  Radio,
  Link2,
  Store,
  Megaphone,
  Bot,
} from 'lucide-react';
import { BuddyMascotSvg } from '../../components/common/HackLabBuddy';

interface AppEntry {
  id: string;
  name: string;
  tagline: string;
  category: string;
  status: 'Live' | 'Beta' | 'Coming Soon';
  icon: React.ComponentType<{ className?: string }>;
  logoSrc?: string;
  customLogo?: React.ReactNode;
  href?: string;
  external?: boolean;
  highlights?: string[];
}

const SETTLR_URL = import.meta.env.VITE_SETTLR_URL || 'https://settlr-b2l.pages.dev/';
const HACKRADAR_URL = import.meta.env.VITE_HACKRADAR_URL || 'https://hackradar.pages.dev/';
const LINKS_URL = import.meta.env.VITE_LINKS_URL || '';
const BUILDVAULT_URL = import.meta.env.VITE_BUILDVAULT_URL || '';
const ADS_URL = import.meta.env.VITE_ADS_URL || '';

const STATUS_STYLES: Record<AppEntry['status'], string> = {
  Live: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400',
  Beta: 'bg-[#0066FF]/15 border-[#38BDF8]/35 text-[#38BDF8]',
  'Coming Soon': 'bg-white/[0.06] border-white/15 text-zinc-300',
};

const HACKLAB_APPS: AppEntry[] = [
  {
    id: 'settlr',
    name: 'SETTLR',
    tagline:
      'Spend together. Settle smarter. Group expense management for hackathon teams, college clubs, trips and events — split INR bills to the exact paise.',
    category: 'FINTECH • GROUP EXPENSES',
    status: 'Live',
    icon: Wallet,
    logoSrc: '/settlr-logo.svg',
    href: SETTLR_URL,
    external: true,
    highlights: ['Exact Splits', 'Settle Up', 'Live Groups'],
  },
  {
    id: 'hackradar',
    name: 'HACKRADAR',
    tagline:
      'Find your next big opportunity. Scans Devpost, Unstop, Devfolio, HackerEarth, Codeforces, and MLH every hour with AI side-by-side comparison.',
    category: 'DISCOVERY • HACKATHONS & EVENTS',
    status: 'Live',
    icon: Radio,
    logoSrc: '/hackradar-logo.svg',
    href: HACKRADAR_URL,
    external: true,
    highlights: ['Hourly Scans', 'Radar Alerts', 'AI Compare'],
  },
  {
    id: 'links-qr',
    name: 'HACKLAB LINKS & QR',
    tagline:
      'Share smarter. Build branded /h/slug LinkHubs, create instant /s/code short links with click stats, and export custom HackLab QR codes in PNG or SVG.',
    category: 'UTILITY • LINKS & QR STUDIO',
    status: LINKS_URL ? 'Live' : 'Beta',
    icon: Link2,
    href: LINKS_URL || undefined,
    external: Boolean(LINKS_URL),
    highlights: ['LinkHubs', 'Short Links', 'QR Studio'],
  },
  {
    id: 'buildvault',
    name: 'BUILDVAULT',
    tagline:
      'Where builders sell, and companies buy. List HackLab innovations and software products for companies to discover, evaluate, and purchase.',
    category: 'MARKETPLACE • BUILDER PRODUCTS',
    status: BUILDVAULT_URL ? 'Live' : 'Coming Soon',
    icon: Store,
    href: BUILDVAULT_URL || undefined,
    external: Boolean(BUILDVAULT_URL),
    highlights: ['List Products', 'Company Discovery', 'Direct Sales'],
  },
  {
    id: 'hacklab-ads',
    name: 'HACKLAB ADS',
    tagline:
      'One place to reach student builders. Brands run sponsored placements across HackRadar, Settlr, Link & QR, and Buddy.',
    category: 'MONETIZATION • SPONSOR NETWORK',
    status: ADS_URL ? 'Live' : 'Coming Soon',
    icon: Megaphone,
    href: ADS_URL || undefined,
    external: Boolean(ADS_URL),
    highlights: ['HackRadar Feed', 'Settlr Trips', 'Buddy Kiosks'],
  },
  {
    id: 'hacklab-buddy',
    name: 'HACKLAB BUDDY',
    tagline:
      'The friendly face of the HackLab universe. Website guide, PC-JARVIS voice assistant, and ESP32-S3 physical desk robot with waving arms & NFC.',
    category: 'AI & IOT • MASCOT & JARVIS',
    status: 'Beta',
    icon: Bot,
    customLogo: <BuddyMascotSvg className="w-9 h-9" />,
    highlights: ['Website Mascot', 'PC-JARVIS', 'ESP32-S3 Desk Bot'],
  },
];

export const AppsPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#050507] text-white py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-14">
        {/* Header */}
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#0066FF]/10 border border-[#0066FF]/30 text-[#38BDF8] text-xs font-mono tracking-widest uppercase">
            <span>THE HACKLAB UNIVERSE</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight">
            Apps Built at HackLab.
          </h1>
          <p className="text-sm sm:text-base text-zinc-400 leading-relaxed">
            One HackLab account across every app — discover hackathons, split trip expenses, share branded links &amp; QRs, sell products, and build with HackLab Buddy.
          </p>
        </div>

        {/* Apps Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {HACKLAB_APPS.map((app) => {
            const Icon = app.icon;
            const isLocked = app.id !== 'settlr';
            return (
              <div
                key={app.id}
                className="relative group rounded-2xl border border-white/[0.08] bg-[#090B10]/90 p-6 sm:p-7 hover:border-[#0066FF]/45 hover:bg-[#0D1018] transition-all duration-300 flex flex-col justify-between gap-6 overflow-hidden"
              >
                <div className={isLocked ? 'blur-md opacity-30 pointer-events-none select-none space-y-4' : 'space-y-4'}>
                  <div className="flex items-center justify-between gap-3">
                    <div className="w-12 h-12 rounded-xl bg-[#0066FF]/12 border border-[#0066FF]/35 flex items-center justify-center text-[#38BDF8] overflow-hidden">
                      {app.customLogo ? (
                        app.customLogo
                      ) : app.logoSrc ? (
                        <img src={app.logoSrc} alt={app.name} className="w-7 h-7 object-contain" />
                      ) : (
                        <Icon className="w-5 h-5" />
                      )}
                    </div>
                    <span
                      className={`text-[11px] font-mono px-2.5 py-1 rounded-full border ${STATUS_STYLES[app.status]}`}
                    >
                      {app.status}
                    </span>
                  </div>

                  <div>
                    <span className="text-[10px] font-mono uppercase tracking-widest text-[#38BDF8]">
                      {app.category}
                    </span>
                    <h2 className="text-xl font-bold text-white tracking-tight mt-1">
                      {app.name}
                    </h2>
                    <p className="mt-2 text-xs sm:text-sm text-zinc-400 leading-relaxed">
                      {app.tagline}
                    </p>
                  </div>

                  {app.highlights && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {app.highlights.map((tag) => (
                        <span
                          key={tag}
                          className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/[0.04] border border-white/[0.07] text-zinc-300"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className={`pt-3 border-t border-white/[0.06] flex items-center justify-between ${isLocked ? 'blur-md opacity-30 pointer-events-none select-none' : ''}`}>
                  {app.href && !isLocked ? (
                    <a
                      href={app.href}
                      target={app.external ? '_blank' : undefined}
                      rel={app.external ? 'noreferrer' : undefined}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-to-r from-[#0055FF] to-[#0099FF] text-white text-xs font-semibold shadow-[0_0_20px_-4px_rgba(0,102,255,0.45)] hover:brightness-110 transition-all"
                    >
                      <span>{app.external ? `Launch ${app.name}` : 'Open App'}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  ) : (
                    <span className="text-[11px] font-mono text-zinc-500">
                      {app.status === 'Coming Soon' ? 'Launching soon in HackLab Universe' : 'Connected via HackLab SSO'}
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
    </div>
  );
};
