import React, { useState } from 'react';
import { Logo } from '../common/Logo';
import { useAuth } from '../../context/AuthContext';
import { DataService } from '../../services/dataService';
import {
  Menu,
  X,
  Shield,
  User,
  ArrowRight,
  ExternalLink,
  ChevronRight,
  Sparkles,
} from 'lucide-react';

interface NavbarProps {
  currentPage: string;
  onNavigate: (page: string) => void;
  visible?: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({ currentPage, onNavigate, visible = true }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { currentUser, isAuthenticated } = useAuth();
  const cms = DataService.getCMS();

  const navLinks = [
    { id: 'home', label: 'Home' },
    { id: 'about', label: 'About' },
    { id: 'projects', label: 'Projects' },
    { id: 'achievements', label: 'Achievements' },
    { id: 'events', label: 'Events' },
    { id: 'team', label: 'Team' },
    { id: 'gallery', label: 'Gallery' },
    { id: 'contact', label: 'Contact' },
  ];

  const handleNav = (pageId: string) => {
    onNavigate(pageId);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 w-full transition-all duration-700 ease-in-out transform ${
        visible
          ? 'translate-y-0 opacity-100 pointer-events-auto'
          : '-translate-y-full opacity-0 pointer-events-none'
      }`}
    >
      {/* Top Announcement Banner (CMS Configured) */}
      {cms.banner?.enabled && (
        <div className="bg-gradient-to-r from-white/[0.04] via-white/[0.08] to-white/[0.04] border-b border-white/10 py-1.5 px-4 text-center text-xs text-zinc-300 flex items-center justify-center gap-2 backdrop-blur-md">
          <Sparkles className="w-3.5 h-3.5 shrink-0 text-white" />
          <span className="font-medium text-white/90">{cms.banner.text}</span>
          <button
            onClick={() => handleNav('join')}
            className="underline underline-offset-2 font-semibold text-white hover:text-zinc-300 transition-colors cursor-pointer ml-1"
          >
            {cms.banner.linkText || 'Apply Now →'}
          </button>
        </div>
      )}

      {/* Main Navigation Bar */}
      <nav className="border-b border-white/[0.07] bg-[#050507]/90 backdrop-blur-xl transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          {/* Logo */}
          <div onClick={() => handleNav('home')}>
            <Logo size="md" />
          </div>

          {/* Desktop Nav Links */}
          <div className="hidden lg:flex items-center gap-1 xl:gap-2">
            {navLinks.map((link) => {
              const isActive = currentPage === link.id;
              return (
                <button
                  key={link.id}
                  onClick={() => handleNav(link.id)}
                  className={`px-3 py-1.5 text-xs xl:text-sm font-medium rounded-lg transition-all cursor-pointer ${
                    isActive
                      ? 'text-white bg-white/10 font-semibold'
                      : 'text-zinc-400 hover:text-white hover:bg-white/[0.04]'
                  }`}
                >
                  {link.label}
                </button>
              );
            })}
          </div>

          {/* Action CTAs */}
          <div className="hidden md:flex items-center gap-3">
            <button
              onClick={() => handleNav('join')}
              className={`text-xs font-semibold px-3.5 py-2 rounded-lg border transition-all cursor-pointer ${
                currentPage === 'join'
                  ? 'border-white text-white bg-white/10'
                  : 'border-white/15 text-white/90 hover:border-white/30 hover:bg-white/[0.04]'
              }`}
            >
              Join HackLab
            </button>

            <button
              onClick={() => handleNav('command-center')}
              className="flex items-center gap-2 text-xs font-semibold px-4 py-2 rounded-lg bg-white text-black shadow-[0_0_20px_-3px_rgba(255,255,255,0.25)] hover:bg-zinc-200 active:scale-[0.98] transition-all cursor-pointer"
            >
              <Shield className="w-3.5 h-3.5 text-black stroke-[2.5]" />
              <span>{isAuthenticated ? 'Command Center' : 'Member Login'}</span>
              <ArrowRight className="w-3.5 h-3.5 text-black stroke-[2.5]" />
            </button>
          </div>

          {/* Mobile Menu Button */}
          <div className="flex md:hidden items-center gap-2">
            <button
              onClick={() => handleNav('command-center')}
              className="p-2 rounded-lg bg-white/10 text-white border border-white/20"
              title="Command Center"
            >
              <Shield className="w-4 h-4" />
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-white/5 border border-white/10"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-b border-white/10 bg-[#09090c]/98 backdrop-blur-2xl px-4 py-5 space-y-2 animate-in slide-in-from-top-2">
            <div className="grid grid-cols-2 gap-2 pb-3 border-b border-white/10">
              {navLinks.map((link) => (
                <button
                  key={link.id}
                  onClick={() => handleNav(link.id)}
                  className={`text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    currentPage === link.id
                      ? 'text-white bg-white/10 font-semibold'
                      : 'text-zinc-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {link.label}
                </button>
              ))}
            </div>

            <div className="pt-2 flex flex-col gap-2.5">
              <button
                onClick={() => handleNav('join')}
                className="w-full py-2.5 rounded-lg border border-white/20 text-white text-sm font-semibold text-center hover:bg-white/5"
              >
                Join HackLab Community
              </button>
              <button
                onClick={() => handleNav('command-center')}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg bg-white text-black text-sm font-bold text-center shadow-lg shadow-white/10 hover:bg-zinc-200"
              >
                <Shield className="w-4 h-4" />
                <span>{isAuthenticated ? 'Go to Command Center' : 'Member Portal Login'}</span>
              </button>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
};
