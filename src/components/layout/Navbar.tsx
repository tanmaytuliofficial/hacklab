import React, { useState } from 'react';
import { Logo } from '../common/Logo';
import { useTheme } from '../../context/ThemeContext';
import { Menu, Moon, Sun, X } from 'lucide-react';

interface NavbarProps {
  currentPage: string;
  onNavigate: (page: string) => void;
  visible?: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({ currentPage, onNavigate, visible = true }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { isDark, toggleTheme } = useTheme();

  const navLinks = [
    { id: 'home', label: 'Home' },
    { id: 'about', label: 'About' },
    { id: 'apps', label: 'Apps' },
    { id: 'projects', label: 'Projects' },
    { id: 'achievements', label: 'Achievements' },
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
      className={`fixed top-0 left-0 right-0 z-50 w-full px-3 sm:px-6 pt-3.5 transition-all duration-700 ease-in-out transform ${
        visible
          ? 'translate-y-0 opacity-100 pointer-events-auto'
          : '-translate-y-full opacity-0 pointer-events-none'
      }`}
    >
      {/* Floating Pill Navigation Bar aligned with HackLab Logo */}
      <nav className="max-w-6xl w-full mx-auto rounded-2xl md:rounded-full border border-white/[0.09] bg-[#08090E]/85 backdrop-blur-xl shadow-[0_12px_40px_-10px_rgba(0,0,0,0.85),0_0_24px_-10px_rgba(0,102,255,0.22)] transition-all">
        <div className="px-5 sm:px-7 h-16 flex items-center justify-between gap-4">
          {/* Brand Logo */}
          <div onClick={() => handleNav('home')} className="shrink-0">
            <Logo size="md" />
          </div>

          {/* Desktop Nav Links + Team Login */}
          <div className="hidden md:flex items-center gap-0.5 lg:gap-1.5">
            {navLinks.map((link) => {
              const isActive = currentPage === link.id;
              return (
                <button
                  key={link.id}
                  onClick={() => handleNav(link.id)}
                  className={`px-2.5 lg:px-3.5 py-2 text-xs lg:text-sm font-medium rounded-full transition-all cursor-pointer whitespace-nowrap ${
                    isActive
                      ? 'text-white bg-[#0066FF]/15 border border-[#0066FF]/35 font-semibold'
                      : 'text-zinc-300 hover:text-white hover:bg-white/[0.06]'
                  }`}
                >
                  {link.label}
                </button>
              );
            })}

            <button
              onClick={toggleTheme}
              className="ml-1 p-2 rounded-full border border-white/10 bg-white/[0.04] text-zinc-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              title={isDark ? 'Light Mode' : 'Dark Mode'}
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              onClick={() => handleNav('command-center')}
              className="ml-1.5 px-4 py-2 rounded-full bg-gradient-to-r from-[#0055FF] to-[#0099FF] text-white text-xs lg:text-sm font-semibold shadow-[0_0_20px_-4px_rgba(0,102,255,0.55)] hover:brightness-110 active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap"
            >
              Team Login
            </button>
          </div>

          {/* Mobile Theme + Menu Buttons */}
          <div className="flex md:hidden items-center gap-2">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-full text-zinc-400 hover:text-white hover:bg-white/5 border border-white/10"
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-full text-zinc-400 hover:text-white hover:bg-white/5 border border-white/10"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-white/10 bg-[#08090E]/95 backdrop-blur-2xl rounded-b-2xl px-4 py-4 space-y-3 animate-in slide-in-from-top-2">
            <div className="grid grid-cols-2 gap-2">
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
            <button
              onClick={() => handleNav('command-center')}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#0055FF] to-[#0099FF] text-white text-sm font-semibold shadow-[0_0_20px_-4px_rgba(0,102,255,0.45)] hover:brightness-110 transition-all cursor-pointer"
            >
              Team Login
            </button>
          </div>
        )}
      </nav>
    </header>
  );
};
