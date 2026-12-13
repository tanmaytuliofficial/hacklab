import React from 'react';
import { Logo } from '../common/Logo';
import { DataService } from '../../services/dataService';
import { Github, Twitter, Linkedin, Instagram } from '../common/Icons';
import { Send } from 'lucide-react';

interface FooterProps {
  onNavigate: (page: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const cms = DataService.getCMS();

  return (
    <footer className="border-t border-white/[0.08] bg-[#08080A] text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-10">
          {/* Brand info */}
          <div className="space-y-4">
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
                className="w-9 h-9 rounded-lg bg-white/[0.04] border border-white/10 flex items-center justify-center text-[#9CA3AF] hover:text-[#38BDF8] hover:border-[#0066FF]/45 transition-colors"
              >
                <Github className="w-4 h-4" />
              </a>
              <a
                href={cms.contact.twitterUrl}
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-lg bg-white/[0.04] border border-white/10 flex items-center justify-center text-[#9CA3AF] hover:text-[#38BDF8] hover:border-[#0066FF]/45 transition-colors"
              >
                <Twitter className="w-4 h-4" />
              </a>
              <a
                href={cms.contact.linkedinUrl}
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-lg bg-white/[0.04] border border-white/10 flex items-center justify-center text-[#9CA3AF] hover:text-[#38BDF8] hover:border-[#0066FF]/45 transition-colors"
              >
                <Linkedin className="w-4 h-4" />
              </a>
              <a
                href={cms.contact.instagramUrl || 'https://www.instagram.com/teamhacklab/'}
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-lg bg-white/[0.04] border border-white/10 flex items-center justify-center text-[#9CA3AF] hover:text-[#38BDF8] hover:border-[#0066FF]/45 transition-colors"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href={cms.contact.telegramUrl}
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-lg bg-white/[0.04] border border-white/10 flex items-center justify-center text-[#9CA3AF] hover:text-[#38BDF8] hover:border-[#0066FF]/45 transition-colors"
              >
                <Send className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Quick Links shifted to right */}
          <div className="space-y-3 md:text-right">
            <h4 className="text-xs font-mono font-bold uppercase tracking-widest text-white/50">
              Platform
            </h4>
            <ul className="space-y-2 text-sm text-[#9CA3AF]">
              <li>
                <button onClick={() => onNavigate('about')} className="hover:text-white transition-colors cursor-pointer">
                  About HackLab
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('projects')} className="hover:text-white transition-colors cursor-pointer">
                  Project Registry
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('achievements')} className="hover:text-white transition-colors cursor-pointer">
                  Hackathon Wins
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('team')} className="hover:text-white transition-colors cursor-pointer">
                  Our Team & Leads
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('gallery')} className="hover:text-white transition-colors cursor-pointer">
                  Event Gallery
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('contact')} className="hover:text-white transition-colors cursor-pointer">
                  Contact Us
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('join')} className="hover:text-[#FFFFFF] font-medium transition-colors cursor-pointer">
                  Apply for Membership
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-white/[0.06] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#9CA3AF]">
          <div>
            © {new Date().getFullYear()} HackLab Community. All rights reserved.
          </div>
        </div>
      </div>
    </footer>
  );
};
