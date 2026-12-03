import React, { useState } from 'react';
import { Logo } from '../common/Logo';
import { useAuth } from '../../context/AuthContext';
import {
  Menu,
  X,
  Shield,
  ArrowRight,
} from 'lucide-react';

interface NavbarProps {
  currentPage: string;
  onNavigate: (page: string) => void;
  visible?: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({ currentPage, onNavigate, visible = true }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { isAuthenticated } = useAuth();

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
      className={`fixed top-0 left-0 right-0 z-50 w-full px-3 sm:px-6 pt-3 transition-all duration-700 ease-in-out transform ${
        visible
          ? 'translate-y-0 opacity-100 pointer-events-auto'
          : '-translate-y-full opacity-0 pointer-events-none'
      }`}
    >
      {/* Floating Pill Navigation Bar aligned with HackLab Logo */}
      <nav className="max-w-7xl mx-auto rounded-2xl lg:rounded-full border border-white/[0.09] bg-[#08090E]/85 backdrop-blur-xl shadow-[0_12px_40px_-10px_rgba(0,0,0,0.85),0_0_24px_-10px_rgba(0,102,255,0.22)] transition-all">
        <div className="px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          {/* Brand Logo */}
          <div onClick={() => handleNav('home')} className="shrink-0">
            <Logo size="md" />
          </div>

          {/* Desktop Nav Links */}
          <div className="hidden lg:flex items-center gap-1">
            {navLinks.map((link) => {
              const isActive = currentPage === link.id;
              return (
                <button
                  key={link.id}
                  onClick={() => handleNav(link.id)}
                  className={`px-3 py-1.5 text-xs xl:text-sm font-medium rounded-full transition-all cursor-pointer ${
                    isActive
                      ? 'text-white bg-[#0066FF]/15 border border-[#0066FF]/35 font-semibold'
                      : 'text-zinc-400 hover:text-white hover:bg-white/[0.05]'
                  }`}
                >
                  {link.label}
                </button>
              );
            })}
          </div>

          {/* Action CTAs */}
          <div className="hidden md:flex items-center gap-2.5 shrink-0">
            <button
              onClick={() => handleNav('join')}
              className={`text-xs font-semibold px-3.5 py-1.5 rounded-full border transition-all cursor-pointer ${
                currentPage === 'join'
                  ? 'border-[#0088FF] text-white bg-[#0066FF]/15'
                  : 'border-white/15 text-white/90 hover:border-[#0088FF]/45 hover:bg-white/[0.04]'
              }`}
            >
              Join HackLab
            </button>

            <button
              onClick={() => handleNav('command-center')}
              className="flex items-center gap-1.5 text-xs font-semibold px-4 py-1.5 rounded-full bg-gradient-to-r from-[#0055FF] to-[#0099FF] text-white shadow-[0_0_20px_-4px_rgba(0,102,255,0.55)] hover:brightness-110 active:scale-[0.98] transition-all cursor-pointer"
            >
              <Shield className="w-3.5 h-3.5 text-white stroke-[2.2]" />
              <span>{isAuthenticated ? 'Command Center' : 'Member Login'}</span>
              <ArrowRight className="w-3.5 h-3.5 text-white stroke-[2.2]" />
            </button>
          </div>

          {/* Mobile Menu Button */}
          <div className="flex md:hidden items-center gap-2">
            <button
              onClick={() => handleNav('command-center')}
              className="p-2 rounded-full bg-[#0066FF]/15 text-[#38BDF8] border border-[#0066FF]/30"
              title="Command Center"
            >
              <Shield className="w-4 h-4" />
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-full text-zinc-400 hover:text-white hover:bg-white/5 border border-white/10"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-white/10 bg-[#08090E]/95 backdrop-blur-2xl rounded-b-2xl px-4 py-5 space-y-2 animate-in slide-in-from-top-2">
            <div className="grid grid-cols-2 gap-2 pb-3 border-b border-white/10">
              {navLinks.map((link) => (
                <button
                  key={link.id}
                  onClick={() => handleNav(link.id)}
                  className={`text-left px-3 py-2 rounded-xl text-sm font-medium transition-colors ${
                    currentPage === link.id
                      ? 'text-white bg-[#0066FF]/15 border border-[#0066FF]/30 font-semibold'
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
                className="w-full py-2.5 rounded-xl border border-white/20 text-white text-sm font-semibold text-center hover:bg-white/5"
              >
                Join HackLab Community
              </button>
              <button
                onClick={() => handleNav('command-center')}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-gradient-to-r from-[#0055FF] to-[#0099FF] text-white text-sm font-bold text-center shadow-lg shadow-[#0066FF]/25"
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
