import React from 'react';
import { Wallet, Layers, Terminal, Cpu, ShieldCheck, ArrowUpRight } from 'lucide-react';

interface AppEntry {
  id: string;
  name: string;
  tagline: string;
  category: string;
  status: 'Live' | 'Beta' | 'In Development';
  icon: React.ComponentType<{ className?: string }>;
  logoSrc?: string;
  href?: string;
  external?: boolean;
}

const SETTLR_URL = import.meta.env.VITE_SETTLR_URL || 'https://settlr-b2l.pages.dev/';

const HACKLAB_APPS: AppEntry[] = [
  {
    id: 'settlr',
    name: 'SETTLR',
    tagline: 'Spend together. Settle smarter.',
    category: 'FINTECH • GROUP EXPENSES',
    status: 'Live',
    icon: Wallet,
    logoSrc: '/settlr-logo.svg',
    href: SETTLR_URL,
    external: true,
  },
  {
    id: 'command-center',
    name: 'HackLab Command Center',
    tagline: 'Internal operating system for member credentials, division sprints, tasks, and governance.',
    category: 'OPERATIONS',
    status: 'Live',
    icon: ShieldCheck,
    href: '/team',
  },
  {
    id: 'builder-id',
    name: 'Builder ID & Hack Points',
    tagline: 'Cryptographic member IDs with QR verification and contribution points tracking.',
    category: 'IDENTITY',
    status: 'Live',
    icon: Layers,
  },
  {
    id: 'sprint-cli',
    name: 'HackLab Sprint Kit',
    tagline: 'Starter templates, hackathon boilerplates, and rapid deployment workflows for student squads.',
    category: 'DEVELOPER TOOLS',
    status: 'Beta',
    icon: Terminal,
  },
  {
    id: 'ai-lab-studio',
    name: 'HackLab AI Studio',
    tagline: 'Shared agent workflows, evaluation harnesses, and model sandboxes built by HackLab researchers.',
    category: 'AI & AGENTS',
    status: 'In Development',
    icon: Cpu,
  },
];

export const AppsPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#050507] text-white py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-14">
        {/* Header */}
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#0066FF]/10 border border-[#0066FF]/30 text-[#38BDF8] text-xs font-mono tracking-widest uppercase">
            <span>HACKLAB APPS</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight">
            Tools &amp; Apps Built at HackLab.
          </h1>
          <p className="text-sm sm:text-base text-zinc-400 leading-relaxed">
            Connected ecosystem apps, internal platforms, and developer tools powered by HackLab SSO.
          </p>
        </div>

        {/* Apps Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {HACKLAB_APPS.slice(0, 1).map((app) => {
            const Icon = app.icon;
            return (
              <div
                key={app.id}
                className="group rounded-2xl border border-white/[0.08] bg-[#090B10]/90 p-6 sm:p-7 hover:border-[#0066FF]/45 hover:bg-[#0D1018] transition-all duration-300 flex flex-col justify-between gap-6"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <div className="w-11 h-11 rounded-xl bg-[#0066FF]/12 border border-[#0066FF]/35 flex items-center justify-center text-[#38BDF8] overflow-hidden">
                      {app.logoSrc ? (
                        <img src={app.logoSrc} alt={app.name} className="w-7 h-7 object-contain" />
                      ) : (
                        <Icon className="w-5 h-5" />
                      )}
                    </div>
                    <span className="text-[11px] font-mono px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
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
                </div>

                {app.href && (
                  <div className="pt-3 border-t border-white/[0.06]">
                    <a
                      href={app.href}
                      target={app.external ? '_blank' : undefined}
                      rel={app.external ? 'noreferrer' : undefined}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-to-r from-[#0055FF] to-[#0099FF] text-white text-xs font-semibold shadow-[0_0_20px_-4px_rgba(0,102,255,0.45)] hover:brightness-110 transition-all"
                    >
                      <span>{app.external ? `Launch ${app.name}` : 'Open App'}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  </div>
                )}
              </div>
            );
          })}

          {[1, 2, 3].map((slot) => (
            <div
              key={slot}
              className="relative rounded-2xl border border-white/[0.08] bg-[#090B10]/90 p-6 sm:p-7 overflow-hidden select-none min-h-[220px] flex items-center justify-center"
            >
              <div className="w-full space-y-4 blur-md opacity-30 pointer-events-none" aria-hidden="true">
                <div className="flex items-center justify-between">
                  <div className="w-11 h-11 rounded-xl bg-white/10" />
                  <div className="w-16 h-5 rounded-full bg-white/10" />
                </div>
                <div className="space-y-2">
                  <div className="w-24 h-3 rounded bg-[#38BDF8]/40" />
                  <div className="w-44 h-5 rounded bg-white/20" />
                  <div className="w-full h-3 rounded bg-white/10" />
                  <div className="w-4/5 h-3 rounded bg-white/10" />
                </div>
              </div>
              <div className="absolute inset-0 flex items-center justify-center bg-black/25 backdrop-blur-[2px]">
                <span className="px-4 py-1.5 rounded-full bg-white/[0.08] border border-white/15 text-xs font-mono uppercase tracking-[0.2em] text-white font-semibold">
                  Coming Soon
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
