import React from 'react';
import { Logo } from '../common/Logo';
import { DataService } from '../../services/dataService';
import { Github, Twitter, Linkedin } from '../common/Icons';
import { FluidType } from '../ui/fluid-type';
import {
  Send,
  Shield,
  Mail,
  MapPin,
  Phone,
} from 'lucide-react';

interface FooterProps {
  onNavigate: (page: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const cms = DataService.getCMS();

  return (
    <footer className="border-t border-white/[0.08] bg-[#08080A] text-white">
      {/* Top Banner section inside footer */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand info */}
          <div className="lg:col-span-2 space-y-4">
            <div onClick={() => onNavigate('home')} className="cursor-pointer">
              <Logo size="lg" showTagline />
            </div>
            <p className="text-sm text-[#9CA3AF] max-w-sm leading-relaxed">
              HackLab is an elite, independent student-led collective of engineers, hackers, researchers, and founders building category-defining technology and winning top-tier global hackathons.
            </p>

            <div className="pt-2 flex items-center gap-3">
              <a
                href={cms.contact.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-lg bg-white/[0.04] border border-white/10 flex items-center justify-center text-[#9CA3AF] hover:text-[#FFFFFF] hover:border-[#FFFFFF]/40 transition-colors"
              >
                <Github className="w-4 h-4" />
              </a>
              <a
                href={cms.contact.twitterUrl}
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-lg bg-white/[0.04] border border-white/10 flex items-center justify-center text-[#9CA3AF] hover:text-[#FFFFFF] hover:border-[#FFFFFF]/40 transition-colors"
              >
                <Twitter className="w-4 h-4" />
              </a>
              <a
                href={cms.contact.linkedinUrl}
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-lg bg-white/[0.04] border border-white/10 flex items-center justify-center text-[#9CA3AF] hover:text-[#FFFFFF] hover:border-[#FFFFFF]/40 transition-colors"
              >
                <Linkedin className="w-4 h-4" />
              </a>
              <a
                href={cms.contact.telegramUrl}
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-lg bg-white/[0.04] border border-white/10 flex items-center justify-center text-[#9CA3AF] hover:text-[#FFFFFF] hover:border-[#FFFFFF]/40 transition-colors"
              >
                <Send className="w-4 h-4" />
              </a>
            </div>

            {/* System Status Pill */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#FFFFFF]/5 border border-[#FFFFFF]/20 text-[11px] font-mono text-[#FFFFFF]">
              <span className="w-2 h-2 rounded-full bg-[#FFFFFF] animate-pulse" />
              <span>COMMAND CENTER STATUS: OPERATIONAL</span>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-3">
            <h4 className="text-xs font-mono font-bold uppercase tracking-widest text-white/50">
              Platform
            </h4>
            <ul className="space-y-2 text-sm text-[#9CA3AF]">
              <li>
                <button onClick={() => onNavigate('about')} className="hover:text-white transition-colors">
                  About HackLab
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('projects')} className="hover:text-white transition-colors">
                  Project Registry
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('achievements')} className="hover:text-white transition-colors">
                  Hackathon Wins
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('events')} className="hover:text-white transition-colors">
                  Events & Sprints
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('team')} className="hover:text-white transition-colors">
                  Our Team & Leads
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('gallery')} className="hover:text-white transition-colors">
                  Event Gallery
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('join')} className="hover:text-[#FFFFFF] font-medium transition-colors">
                  Apply for Membership
                </button>
              </li>
            </ul>
          </div>

          {/* Contact / HQ */}
          <div className="space-y-3">
            <h4 className="text-xs font-mono font-bold uppercase tracking-widest text-white/50">
              Headquarters
            </h4>
            <div className="space-y-2.5 text-xs text-[#9CA3AF]">
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-[#FFFFFF] shrink-0 mt-0.5" />
                <span>{cms.contact.address}</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#FFFFFF] shrink-0" />
                <a href={`mailto:${cms.contact.email}`} className="hover:text-white">
                  {cms.contact.email}
                </a>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#FFFFFF] shrink-0" />
                <span>{cms.contact.phone}</span>
              </div>
            </div>

            <div className="pt-2">
              <button
                onClick={() => onNavigate('command-center')}
                className="w-full py-2 px-3 rounded-lg bg-white/[0.04] border border-white/10 hover:border-[#FFFFFF]/30 hover:bg-[#FFFFFF]/5 text-xs font-medium text-white flex items-center justify-between transition-all"
              >
                <span className="flex items-center gap-2">
                  <Shield className="w-3.5 h-3.5 text-[#FFFFFF]" />
                  <span>Admin & Member Login</span>
                </span>
                <span className="text-white/40 font-mono text-[10px]">AUTH_GATE</span>
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-white/[0.06] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#9CA3AF]">
          <div>
            © {new Date().getFullYear()} HackLab Community. All rights reserved.
          </div>
          <div className="flex items-center gap-6">
            <span className="font-mono text-[11px] text-white/40">
              SYSTEM: HACKLAB_OS v2.4.0
            </span>
            <button
              onClick={() => onNavigate('command-center')}
              className="text-[#FFFFFF] hover:underline cursor-pointer"
            >
              Command Center Portal
            </button>
          </div>
        </div>

        {/* Interactive Liquid-Glass Brand Wordmark */}
        <div className="mt-10 pt-6 border-t border-white/[0.06]">
          <div
            className="h-28 sm:h-44 md:h-56 lg:h-64 w-full overflow-hidden select-none"
            style={{ fontFamily: "'Host Grotesk', 'Plus Jakarta Sans', sans-serif" }}
          >
            <FluidType
              lines={['HACKLAB']}
              colors={['#0044ff', '#00a6ff', '#1e3a8a', '#38bdf8']}
              spill={0.14}
              linger={1.1}
              swirl={1}
              aberration={50}
              outline="rgba(255,255,255,0.22)"
              className="font-extrabold tracking-[-0.04em]"
            />
          </div>
        </div>
      </div>
    </footer>
  );
};
