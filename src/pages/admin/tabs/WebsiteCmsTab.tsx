import React, { useState } from 'react';
import { DataService } from '../../../services/dataService';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';
import { WebsiteContent } from '../../../types';
import {
  Globe,
  Save,
  RotateCcw,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Eye,
} from 'lucide-react';

export const WebsiteCmsTab: React.FC = () => {
  const { isPresident } = useAuth();
  const { success, error } = useToast();

  const [cms, setCms] = useState<WebsiteContent>(() => DataService.getCMS());
  const [activeSection, setActiveSection] = useState<'hero' | 'about' | 'stats' | 'contact' | 'banner'>('hero');

  const handleSave = () => {
    try {
      DataService.updateCMS('hero', cms.hero);
      DataService.updateCMS('about', cms.about);
      DataService.updateCMS('stats', cms.stats);
      DataService.updateCMS('contact', cms.contact);
      DataService.updateCMS('banner', cms.banner);

      success('Website CMS Published', 'All public pages and hero copy have been updated in real-time.');
    } catch {
      error('Error', 'Failed to publish CMS content.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-white">Website CMS Publisher</h2>
          <p className="text-xs text-[#9CA3AF] mt-0.5">
            Modify the public-facing website copy, hero messaging, stats, and contact channels without touching code.
          </p>
        </div>

        {isPresident && (
          <button
            onClick={handleSave}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#FFFFFF] to-[#D4D4D8] text-black font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-[#FFFFFF]/20 hover:brightness-105 active:scale-95 transition-all cursor-pointer"
          >
            <Save className="w-4 h-4 stroke-[2.5]" />
            <span>Publish to Live Website</span>
          </button>
        )}
      </div>

      {/* Section Tabs */}
      <div className="flex items-center gap-2 p-1.5 rounded-2xl bg-[#0B0B0E] border border-white/10 overflow-x-auto">
        {(['hero', 'about', 'stats', 'contact', 'banner'] as const).map((sec) => (
          <button
            key={sec}
            onClick={() => setActiveSection(sec)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all whitespace-nowrap cursor-pointer ${
              activeSection === sec
                ? 'bg-[#FFFFFF] text-black font-bold shadow-md shadow-[#FFFFFF]/20'
                : 'text-[#9CA3AF] hover:text-white'
            }`}
          >
            {sec === 'hero' && 'Hero Section'}
            {sec === 'about' && 'About & Mission'}
            {sec === 'stats' && 'Live Counters'}
            {sec === 'contact' && 'Contact & Socials'}
            {sec === 'banner' && 'Announcement Strip'}
          </button>
        ))}
      </div>

      {/* Editor Pane */}
      <div className="p-6 sm:p-8 rounded-3xl border border-white/10 bg-[#0B0B0E] space-y-6">
        {/* HERO SECTION */}
        {activeSection === 'hero' && (
          <div className="space-y-4">
            <h3 className="text-base font-bold text-white">Homepage Hero Configuration</h3>
            <p className="text-xs text-[#9CA3AF]">Controls the prominent headline, badge, and dual CTA buttons.</p>

            <div className="space-y-4 pt-2">
              <div>
                <label className="text-xs text-white/80 block mb-1">Top Badge Text</label>
                <input
                  type="text"
                  value={cms.hero.badge}
                  onChange={(e) => setCms({ ...cms, hero: { ...cms.hero, badge: e.target.value } })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none focus:border-[#FFFFFF]/50"
                />
              </div>

              <div>
                <label className="text-xs text-white/80 block mb-1">Main Headline</label>
                <input
                  type="text"
                  value={cms.hero.headline}
                  onChange={(e) => setCms({ ...cms, hero: { ...cms.hero, headline: e.target.value } })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white font-bold focus:outline-none focus:border-[#FFFFFF]/50"
                />
              </div>

              <div>
                <label className="text-xs text-white/80 block mb-1">Subheadline Description</label>
                <textarea
                  rows={3}
                  value={cms.hero.subheadline}
                  onChange={(e) => setCms({ ...cms, hero: { ...cms.hero, subheadline: e.target.value } })}
                  className="w-full p-3.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none focus:border-[#FFFFFF]/50 leading-relaxed"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-white/80 block mb-1">Primary Button Text</label>
                  <input
                    type="text"
                    value={cms.hero.ctaPrimary}
                    onChange={(e) => setCms({ ...cms, hero: { ...cms.hero, ctaPrimary: e.target.value } })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs text-white/80 block mb-1">Secondary Button Text</label>
                  <input
                    type="text"
                    value={cms.hero.ctaSecondary}
                    onChange={(e) => setCms({ ...cms, hero: { ...cms.hero, ctaSecondary: e.target.value } })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ABOUT & MISSION */}
        {activeSection === 'about' && (
          <div className="space-y-4">
            <h3 className="text-base font-bold text-white">About & Philosophy Statements</h3>
            <p className="text-xs text-[#9CA3AF]">Define HackLab's mission, vision, and core cultural principles.</p>

            <div className="space-y-4 pt-2">
              <div>
                <label className="text-xs text-white/80 block mb-1">About Headline</label>
                <input
                  type="text"
                  value={cms.about.headline}
                  onChange={(e) => setCms({ ...cms, about: { ...cms.about, headline: e.target.value } })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs text-white/80 block mb-1">Main Description</label>
                <textarea
                  rows={3}
                  value={cms.about.description}
                  onChange={(e) => setCms({ ...cms, about: { ...cms.about, description: e.target.value } })}
                  className="w-full p-3.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-white/80 block mb-1">Mission Statement</label>
                  <textarea
                    rows={4}
                    value={cms.about.mission}
                    onChange={(e) => setCms({ ...cms, about: { ...cms.about, mission: e.target.value } })}
                    className="w-full p-3.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs text-white/80 block mb-1">Vision Statement</label>
                  <textarea
                    rows={4}
                    value={cms.about.vision}
                    onChange={(e) => setCms({ ...cms, about: { ...cms.about, vision: e.target.value } })}
                    className="w-full p-3.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs text-white/80 block mb-1">Core Philosophy</label>
                <input
                  type="text"
                  value={cms.about.philosophy}
                  onChange={(e) => setCms({ ...cms, about: { ...cms.about, philosophy: e.target.value } })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none"
                />
              </div>
            </div>
          </div>
        )}

        {/* STATS */}
        {activeSection === 'stats' && (
          <div className="space-y-4">
            <h3 className="text-base font-bold text-white">Community Counters & Numbers</h3>
            <p className="text-xs text-[#9CA3AF]">Real statistics displayed on the homepage telemetry terminal.</p>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-2">
              <div>
                <label className="text-xs text-white/80 block mb-1">Active Builders</label>
                <input
                  type="number"
                  value={cms.stats.activeBuilders}
                  onChange={(e) => setCms({ ...cms, stats: { ...cms.stats, activeBuilders: Number(e.target.value) } })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs text-white/80 block mb-1">Hackathon Wins</label>
                <input
                  type="number"
                  value={cms.stats.hackathonWins}
                  onChange={(e) => setCms({ ...cms, stats: { ...cms.stats, hackathonWins: Number(e.target.value) } })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs text-white/80 block mb-1">Prizes Won Text</label>
                <input
                  type="text"
                  value={cms.stats.prizesWon}
                  onChange={(e) => setCms({ ...cms, stats: { ...cms.stats, prizesWon: e.target.value } })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs text-white/80 block mb-1">Open Source Repos</label>
                <input
                  type="number"
                  value={cms.stats.openSourceProjects}
                  onChange={(e) => setCms({ ...cms, stats: { ...cms.stats, openSourceProjects: Number(e.target.value) } })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none"
                />
              </div>
            </div>
          </div>
        )}

        {/* CONTACT & SOCIALS */}
        {activeSection === 'contact' && (
          <div className="space-y-4">
            <h3 className="text-base font-bold text-white">Headquarters & Social Handles</h3>
            <p className="text-xs text-[#9CA3AF]">Contact emails, addresses, and external links in navigation and footer.</p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              <div>
                <label className="text-xs text-white/80 block mb-1">Official Email</label>
                <input
                  type="email"
                  value={cms.contact.email}
                  onChange={(e) => setCms({ ...cms, contact: { ...cms.contact, email: e.target.value } })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs text-white/80 block mb-1">Partnerships Email</label>
                <input
                  type="email"
                  value={cms.contact.secondaryEmail}
                  onChange={(e) => setCms({ ...cms, contact: { ...cms.contact, secondaryEmail: e.target.value } })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none"
                />
              </div>

              <div className="col-span-2">
                <label className="text-xs text-white/80 block mb-1">HQ Address</label>
                <input
                  type="text"
                  value={cms.contact.address}
                  onChange={(e) => setCms({ ...cms, contact: { ...cms.contact, address: e.target.value } })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs text-white/80 block mb-1">GitHub Org URL</label>
                <input
                  type="url"
                  value={cms.contact.githubUrl}
                  onChange={(e) => setCms({ ...cms, contact: { ...cms.contact, githubUrl: e.target.value } })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs text-white/80 block mb-1">Twitter / X URL</label>
                <input
                  type="url"
                  value={cms.contact.twitterUrl}
                  onChange={(e) => setCms({ ...cms, contact: { ...cms.contact, twitterUrl: e.target.value } })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs text-white/80 block mb-1">LinkedIn URL</label>
                <input
                  type="url"
                  value={cms.contact.linkedinUrl}
                  onChange={(e) => setCms({ ...cms, contact: { ...cms.contact, linkedinUrl: e.target.value } })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs text-white/80 block mb-1">Instagram URL</label>
                <input
                  type="url"
                  value={cms.contact.instagramUrl || ''}
                  onChange={(e) => setCms({ ...cms, contact: { ...cms.contact, instagramUrl: e.target.value } })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs text-white/80 block mb-1">Telegram Community URL</label>
                <input
                  type="url"
                  value={cms.contact.telegramUrl}
                  onChange={(e) => setCms({ ...cms, contact: { ...cms.contact, telegramUrl: e.target.value } })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none"
                />
              </div>
            </div>
          </div>
        )}

        {/* BANNER STRIP */}
        {activeSection === 'banner' && (
          <div className="space-y-4">
            <h3 className="text-base font-bold text-white">Top Alert Announcement Bar</h3>
            <p className="text-xs text-[#9CA3AF]">Configures the glowing banner pinned to the very top of the public website.</p>

            <div className="space-y-4 pt-2">
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="banner-enabled"
                  checked={cms.banner.enabled}
                  onChange={(e) => setCms({ ...cms, banner: { ...cms.banner, enabled: e.target.checked } })}
                  className="w-4 h-4 accent-[#FFFFFF]"
                />
                <label htmlFor="banner-enabled" className="text-xs text-white font-medium cursor-pointer">
                  Display Alert Banner on Public Website
                </label>
              </div>

              <div>
                <label className="text-xs text-white/80 block mb-1">Banner Announcement Text</label>
                <input
                  type="text"
                  value={cms.banner.text}
                  onChange={(e) => setCms({ ...cms, banner: { ...cms.banner, text: e.target.value } })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-white/80 block mb-1">Action Link Text</label>
                  <input
                    type="text"
                    value={cms.banner.linkText}
                    onChange={(e) => setCms({ ...cms, banner: { ...cms.banner, linkText: e.target.value } })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs text-white/80 block mb-1">Action Link URL</label>
                  <input
                    type="text"
                    value={cms.banner.linkUrl}
                    onChange={(e) => setCms({ ...cms, banner: { ...cms.banner, linkUrl: e.target.value } })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="pt-6 border-t border-white/10 flex items-center justify-between">
          <span className="text-[11px] font-mono text-[#9CA3AF]">
            ✓ Live preview available immediately upon saving.
          </span>
          <button
            onClick={handleSave}
            className="px-6 py-2.5 rounded-xl bg-[#FFFFFF] text-black font-bold text-xs hover:brightness-105 transition-all shadow-md shadow-[#FFFFFF]/20"
          >
            Publish Changes
          </button>
        </div>
      </div>
    </div>
  );
};
