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

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {WORKSPACE_APPS.map((app) => {
          const Icon = app.icon;
          return (
            <div
              key={app.id}
              className="rounded-2xl border border-white/10 bg-[#0B0B0E] p-6 flex flex-col justify-between gap-5 hover:border-[#0066FF]/40 transition-all"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="w-12 h-12 rounded-xl bg-white/[0.04] border border-white/10 flex items-center justify-center overflow-hidden">
                    {app.logoSrc ? (
                      <img
                        src={app.logoSrc}
                        alt={app.name}
                        className="w-8 h-8 object-contain"
                      />
                    ) : Icon ? (
                      <Icon className="w-5 h-5 text-[#38BDF8]" />
                    ) : null}
                  </div>
                  <span
                    className={`text-[10px] font-mono px-2.5 py-1 rounded-full border ${
                      app.status === 'Live'
                        ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                        : 'bg-white/[0.04] border-white/10 text-[#9CA3AF]'
                    }`}
                  >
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

              {app.href ? (
                <div className="pt-3 border-t border-white/[0.06] flex items-center justify-between gap-3">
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
                </div>
              ) : (
                <div className="pt-3 border-t border-white/[0.06]">
                  <span className="text-[11px] font-mono text-[#9CA3AF]">
                    {app.status === 'Live' ? 'Active across all apps' : 'Coming soon'}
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
