import React from 'react';
import { AppWindow, ArrowUpRight, Cpu, Layers, Terminal } from 'lucide-react';

const SETTLR_URL = 'https://settlr-b2l.pages.dev/';

interface WorkspaceApp {
  id: string;
  name: string;
  tagline: string;
  category: string;
  status: 'Live' | 'Beta' | 'In Development';
  logoSrc?: string;
  icon?: React.ComponentType<{ className?: string }>;
  href?: string;
}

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
    id: 'sprint-kit',
    name: 'HackLab Sprint Kit',
    tagline: 'Starter templates, hackathon boilerplates, and rapid deployment workflows for student squads.',
    category: 'DEVELOPER TOOLS',
    status: 'Beta',
    icon: Terminal,
  },
  {
    id: 'ai-studio',
    name: 'HackLab AI Studio',
    tagline: 'Shared agent workflows, evaluation harnesses, and model sandboxes built by HackLab researchers.',
    category: 'AI & AGENTS',
    status: 'In Development',
    icon: Cpu,
  },
  {
    id: 'builder-sso',
    name: 'HackLab SSO',
    tagline: 'Single sign-on identity layer connecting your HackLab credential across every ecosystem app.',
    category: 'IDENTITY',
    status: 'Live',
    icon: Layers,
  },
];

const COMING_SOON_SLOTS = [1, 2, 3];

export const AppsTab: React.FC = () => {
  const settlr = WORKSPACE_APPS[0];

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

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Live Featured App: SETTLR */}
        <div className="rounded-2xl border border-white/10 bg-[#0B0B0E] p-6 flex flex-col justify-between gap-5 hover:border-[#0066FF]/40 transition-all">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="w-12 h-12 rounded-xl bg-white/[0.04] border border-white/10 flex items-center justify-center overflow-hidden">
                <img
                  src={settlr.logoSrc}
                  alt={settlr.name}
                  className="w-8 h-8 object-contain"
                />
              </div>
              <span className="text-[10px] font-mono px-2.5 py-1 rounded-full border bg-emerald-500/10 border-emerald-500/30 text-emerald-400">
                {settlr.status}
              </span>
            </div>

            <div>
              <span className="text-[10px] font-mono uppercase tracking-widest text-[#38BDF8]">
                {settlr.category}
              </span>
              <h2 className="text-lg font-bold text-white mt-1">{settlr.name}</h2>
              <p className="text-xs text-[#9CA3AF] mt-1.5 leading-relaxed">
                {settlr.tagline}
              </p>
            </div>
          </div>

          <div className="pt-3 border-t border-white/[0.06] flex items-center justify-between gap-3">
            <a
              href={settlr.href}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#0055FF] to-[#0099FF] text-white text-xs font-bold hover:brightness-110 transition-all"
            >
              <span>Open {settlr.name}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
            <span className="text-[10px] font-mono text-[#9CA3AF] truncate">
              settlr-b2l.pages.dev
            </span>
          </div>
        </div>

        {/* Blurred Coming Soon Slots */}
        {COMING_SOON_SLOTS.map((slot) => (
          <div
            key={slot}
            className="relative rounded-2xl border border-white/10 bg-[#0B0B0E] p-6 overflow-hidden select-none min-h-[210px] flex items-center justify-center"
          >
            {/* Blurred silhouette content */}
            <div className="w-full space-y-4 blur-md opacity-30 pointer-events-none" aria-hidden="true">
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 rounded-xl bg-white/10" />
                <div className="w-16 h-5 rounded-full bg-white/10" />
              </div>
              <div className="space-y-2">
                <div className="w-24 h-3 rounded bg-[#38BDF8]/40" />
                <div className="w-40 h-5 rounded bg-white/20" />
                <div className="w-full h-3 rounded bg-white/10" />
                <div className="w-4/5 h-3 rounded bg-white/10" />
              </div>
            </div>

            {/* Centered Coming Soon Badge */}
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/25 backdrop-blur-[2px]">
              <span className="px-4 py-1.5 rounded-full bg-white/[0.08] border border-white/15 text-xs font-mono uppercase tracking-[0.2em] text-white font-semibold">
                Coming Soon
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
